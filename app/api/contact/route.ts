import { NextRequest, NextResponse } from 'next/server';
import nodemailer, { type Transporter } from 'nodemailer';

interface ContactFormData {
  name: string;
  email: string;
  company?: string;
  message: string;
  topics?: unknown;
  locale?: string;
  captchaToken?: string;
  consent?: unknown;
  consentVersion?: unknown;
}

// Версия документа согласия — только формат «1.0», чтобы в письмо не попал произвольный текст
const CONSENT_VERSION_PATTERN = /^\d{1,3}\.\d{1,3}$/;

// Темы обращения из формы — только из белого списка
const TOPIC_LABELS: Record<string, string> = {
  construction: 'Стройконтроль',
  acceptance: 'Приёмки и передача',
  deals: 'Сделки',
  tenders: 'Тендеры',
  mobile: 'Мобильное приложение',
  ai: 'AI-агент',
  full: 'Полный цикл',
};

function parseTopics(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is string => typeof item === 'string' && item in TOPIC_LABELS)
    .slice(0, Object.keys(TOPIC_LABELS).length)
    .map((item) => TOPIC_LABELS[item]);
}

// Отправка через SMTP российского почтового сервиса (по умолчанию Mail.ru):
// заявки не покидают РФ — нет трансграничной передачи ПДн (ст. 12 152-ФЗ)
const SMTP_HOST = process.env.SMTP_HOST || 'smtp.mail.ru';
const SMTP_PORT = Number(process.env.SMTP_PORT) || 465;
const SMTP_TIMEOUT_MS = 15000;

let transporter: Transporter | null = null;

function getTransporter(user: string, pass: string): Transporter {
  transporter ??= nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    // 465 — неявный TLS, 587 — STARTTLS
    secure: SMTP_PORT === 465,
    requireTLS: SMTP_PORT !== 465,
    auth: { user, pass },
    connectionTimeout: SMTP_TIMEOUT_MS,
    greetingTimeout: SMTP_TIMEOUT_MS,
    socketTimeout: SMTP_TIMEOUT_MS,
  });
  return transporter;
}

// В заголовок письма — без переводов строк, чтобы ввод пользователя не ломал заголовки
function toHeaderText(str: string): string {
  return str.replace(/[\r\n]+/g, ' ').trim();
}

const TELEGRAM_TIMEOUT_MS = 5000;

interface TelegramNotice {
  requestId: string;
  topics: string[];
  locale: string;
}

// Уведомление в Telegram о новой заявке. Telegram — иностранный сервис, поэтому
// в сообщении только номер заявки и темы, без ПДн: сама заявка лежит в почте.
// Без TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID уведомления отключены
async function notifyTelegram({ requestId, topics, locale }: TelegramNotice): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;

  const text = [
    `🔔 Новая заявка с сайта · ${requestId}`,
    topics.length ? `Что нужно: ${topics.join(', ')}` : '',
    `Язык сайта: ${locale.toUpperCase()}`,
    'Детали — в почте, ищите по номеру заявки.',
  ].filter(Boolean).join('\n');

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
      signal: AbortSignal.timeout(TELEGRAM_TIMEOUT_MS),
    });
    if (!response.ok) {
      console.error('Telegram notify HTTP error:', response.status);
    }
  } catch (error) {
    console.error('Telegram notify request failed:', error);
  }
}

const SMARTCAPTCHA_VALIDATE_URL = 'https://smartcaptcha.cloud.yandex.ru/validate';

// Проверка токена Yandex SmartCaptcha. Fail-open при недоступности сервиса —
// официальная рекомендация Yandex, чтобы сбой капчи не блокировал форму
async function validateCaptcha(token: string | undefined, ip: string): Promise<boolean> {
  const secret = process.env.SMARTCAPTCHA_SERVER_KEY;

  if (!secret) {
    console.warn('SMARTCAPTCHA_SERVER_KEY is not set — skipping captcha validation');
    return true;
  }

  if (!token || token.length > 4096) {
    return false;
  }

  try {
    const response = await fetch(SMARTCAPTCHA_VALIDATE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret, token, ...(ip !== 'unknown' ? { ip } : {}) }),
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      console.error('SmartCaptcha validate HTTP error:', response.status);
      return true;
    }

    const data: { status: string; message?: string } = await response.json();
    return data.status === 'ok';
  } catch (error) {
    console.error('SmartCaptcha validate request failed:', error);
    return true;
  }
}

// In-memory rate limiting (persists while server process is running)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const MAX_REQUESTS = 5;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now > entry.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return false;
  }

  entry.count++;
  return entry.count > MAX_REQUESTS;
}

// Cleanup stale entries periodically
function cleanupRateLimit() {
  const now = Date.now();
  rateLimitMap.forEach((entry, ip) => {
    if (now > entry.resetTime) {
      rateLimitMap.delete(ip);
    }
  });
}

// Sanitize HTML to prevent XSS in email templates
function sanitizeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
      || request.headers.get('x-real-ip')
      || 'unknown';

    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }

    // Cleanup stale rate limit entries
    if (rateLimitMap.size > 1000) {
      cleanupRateLimit();
    }

    // Origin validation
    const origin = request.headers.get('origin');
    const allowedOrigins = [
      process.env.NEXT_PUBLIC_BASE_URL,
      'https://gopdp.ru',
      'https://www.gopdp.ru',
      // dev-сервер открывают через SSH-туннель: и по localhost, и по 127.0.0.1
      ...(process.env.NODE_ENV === 'development' ? ['http://localhost:3003', 'http://127.0.0.1:3003'] : []),
    ].filter(Boolean);

    if (origin && !allowedOrigins.some(allowed => origin === allowed)) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }

    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    if (!smtpUser || !smtpPass) {
      console.error('SMTP_USER / SMTP_PASS are not configured');
      return NextResponse.json(
        { error: 'Email service is not configured' },
        { status: 500 }
      );
    }

    const body: ContactFormData = await request.json();
    const { name, email, company, message, captchaToken } = body;
    const topics = parseTopics(body.topics);
    const locale = body.locale === 'en' ? 'en' : 'ru';

    // Validate required fields
    if (typeof name !== 'string' || typeof email !== 'string' || typeof message !== 'string'
      || !name.trim() || !email.trim() || !message.trim()) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Согласие на обработку ПДн обязательно: без него заявку не принимаем (ст. 9 152-ФЗ)
    if (body.consent !== true) {
      return NextResponse.json(
        { error: 'Consent to personal data processing is required' },
        { status: 400 }
      );
    }
    const consentVersion = typeof body.consentVersion === 'string' && CONSENT_VERSION_PATTERN.test(body.consentVersion)
      ? body.consentVersion
      : 'unknown';
    // Фиксация факта согласия: время, версия документа и IP хранятся в письме как доказательство
    const consentAt = new Date().toISOString();
    const consentRecord = `дано ${consentAt} (UTC), редакция согласия ${consentVersion}, IP ${ip}`;

    // Captcha validation
    const captchaOk = await validateCaptcha(captchaToken, ip);
    if (!captchaOk) {
      return NextResponse.json(
        { error: 'Captcha validation failed' },
        { status: 403 }
      );
    }

    // Validate field lengths
    if (name.length > 200 || email.length > 254 || (company && company.length > 200) || message.length > 5000) {
      return NextResponse.json(
        { error: 'Field length exceeded' },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      );
    }

    // Sanitize inputs for HTML email
    const safeName = sanitizeHtml(name);
    const safeEmail = sanitizeHtml(email);
    const safeCompany = company ? sanitizeHtml(company) : '';
    const safeMessage = sanitizeHtml(message);

    // Короткий номер заявки: показывается посетителю и стоит в теме письма — по нему легко найти обращение
    const requestId = `PDP-${crypto.randomUUID().replace(/-/g, '').slice(0, 6).toUpperCase()}`;

    // Без CONTACT_EMAIL — в собственный ящик отправителя: заявки с ПДн не уходят на посторонний адрес
    const toEmail = process.env.CONTACT_EMAIL || smtpUser;
    const subjectName = toHeaderText(name);
    const subjectCompany = company ? toHeaderText(company) : '';

    // Mail.ru и Яндекс принимают письма только от адреса авторизованного ящика
    const info = await getTransporter(smtpUser, smtpPass).sendMail({
      from: { name: 'Заявка с сайта PDP', address: smtpUser },
      to: toEmail,
      replyTo: { name: subjectName, address: email.trim() },
      subject: `[${requestId}] Новая заявка от ${subjectName}${subjectCompany ? ` (${subjectCompany})` : ''}${topics.length ? ` — ${topics.join(', ')}` : ''}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #1a1a1a; border-bottom: 3px solid #000000; padding-bottom: 10px;">
            Новая заявка с сайта PDP · ${requestId}
          </h2>

          <div style="background: #f8fafc; border-radius: 8px; padding: 20px; margin: 20px 0;">
            <p style="margin: 0 0 12px 0;">
              <strong style="color: #64748b;">Имя:</strong><br/>
              <span style="color: #1a1a1a; font-size: 16px;">${safeName}</span>
            </p>

            <p style="margin: 0 0 12px 0;">
              <strong style="color: #64748b;">Email:</strong><br/>
              <a href="mailto:${safeEmail}" style="color: #000000; font-size: 16px;">${safeEmail}</a>
            </p>

            ${topics.length ? `
            <p style="margin: 0 0 12px 0;">
              <strong style="color: #64748b;">Что нужно:</strong><br/>
              <span style="color: #1a1a1a; font-size: 16px;">${topics.map(sanitizeHtml).join(', ')}</span>
            </p>
            ` : ''}

            ${safeCompany ? `
            <p style="margin: 0 0 12px 0;">
              <strong style="color: #64748b;">Компания:</strong><br/>
              <span style="color: #1a1a1a; font-size: 16px;">${safeCompany}</span>
            </p>
            ` : ''}

            <p style="margin: 0;">
              <strong style="color: #64748b;">Сообщение:</strong><br/>
              <span style="color: #1a1a1a; font-size: 16px; white-space: pre-wrap;">${safeMessage}</span>
            </p>
          </div>

          <p style="color: #64748b; font-size: 12px; margin: 0 0 8px 0;">
            <strong>Согласие на обработку ПДн:</strong> ${sanitizeHtml(consentRecord)}
          </p>

          <p style="color: #94a3b8; font-size: 12px; margin-top: 20px;">
            Это письмо отправлено автоматически с сайта gopdp.ru · язык сайта: ${locale.toUpperCase()}
          </p>
        </div>
      `,
      text: `
Новая заявка с сайта PDP · ${requestId}

Имя: ${name}
Email: ${email}
${company ? `Компания: ${company}` : ''}
${topics.length ? `Что нужно: ${topics.join(', ')}` : ''}
Язык сайта: ${locale.toUpperCase()}
Сообщение:
${message}

Согласие на обработку ПДн: ${consentRecord}

---
Это письмо отправлено автоматически с сайта gopdp.ru
      `.trim(),
    });

    const rejectedCount = info.rejected?.length ?? 0;
    if (rejectedCount > 0) {
      console.error('SMTP rejected recipients:', rejectedCount);
      return NextResponse.json(
        { error: 'Failed to send email' },
        { status: 500 }
      );
    }

    // Не блокирует ответ: сбой Telegram не должен ломать уже доставленную заявку
    void notifyTelegram({ requestId, topics, locale });

    return NextResponse.json(
      { success: true, requestId },
      { status: 200 }
    );
  } catch (error) {
    console.error('Contact form error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
