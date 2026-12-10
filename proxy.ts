import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { LEGACY_EN_PATH, routing } from './i18n/routing';
import { SITE_GATE_COOKIE, siteGateToken } from '@/src/shared/config/siteGate';

const intlMiddleware = createMiddleware(routing);

// Страницы, которым нужен выбор языка (прежний matcher next-intl); /download — файлы документации
const INTL_PATH = /^\/(?!api|download|trpc|_next|_vercel|.*\..*).*/;
// Версии документации — страницы с точкой в адресе (/documents/aos/0.2), а не файлы
const DOCS_VERSION_PATH = /^\/(?:[a-z]{2}\/)?documents\/[a-z]+\/\d+(?:\.\d+)+$/;
// Заголовок, которым next-intl помечает внутренний rewrite на страницу локали
const INTL_LOCALE_HEADER = 'x-next-intl-locale';
// Адреса с префиксом русской локали: /ru/documents → /documents (301)
const DEFAULT_LOCALE_PREFIX = new RegExp(`^/${routing.defaultLocale}(?=/|$)`);

const GATE_TEXT = {
  ru: {
    title: 'Доступ по паролю',
    lead: 'Сайт «Код открытия» пока закрыт. Введите пароль, чтобы продолжить.',
    label: 'Пароль',
    submit: 'Войти',
    error: 'Неверный пароль',
  },
  en: {
    title: 'Password required',
    lead: 'The Kod Otkrytiya website is not public yet. Enter the password to continue.',
    label: 'Password',
    submit: 'Enter',
    error: 'Wrong password',
  },
} as const;

function escapeAttr(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Самостоятельная страница без React: форма должна работать до того, как откроется сам сайт
function gatePage(request: NextRequest): NextResponse {
  const { pathname, searchParams } = request.nextUrl;
  const locale = pathname.startsWith('/en') ? 'en' : 'ru';
  const t = GATE_TEXT[locale];
  const hasError = searchParams.get('gate') === 'error';

  const nextParams = new URLSearchParams(searchParams);
  nextParams.delete('gate');
  const query = nextParams.toString();
  const next = query ? `${pathname}?${query}` : pathname;

  const html = `<!doctype html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${t.title}</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>
  :root { color-scheme: light dark; --bg: #F7F7F7; --card: #FFFFFF; --text: #131313; --muted: #5C5C5C; --line: #DADADA; --accent: #FFAC02; --error: #C62828; }
  @media (prefers-color-scheme: dark) { :root { --bg: #131313; --card: #1C1C1C; --text: #F2F2F2; --muted: #A0A0A0; --line: #333333; --error: #FF6B6B; } }
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px; background: var(--bg); color: var(--text); font: 16px/1.5 Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  form { width: 100%; max-width: 380px; padding: 32px; background: var(--card); border: 1px solid var(--line); border-radius: 16px; }
  h1 { margin: 0 0 8px; font-size: 24px; line-height: 1.2; }
  p { margin: 0 0 24px; color: var(--muted); font-size: 15px; }
  label { display: block; margin-bottom: 6px; font-size: 14px; font-weight: 600; }
  input { width: 100%; padding: 12px 14px; font: inherit; color: inherit; background: transparent; border: 1px solid var(--line); border-radius: 10px; outline: none; }
  input:focus { border-color: var(--accent); }
  input[aria-invalid="true"] { border-color: var(--error); }
  .error { margin: 8px 0 0; color: var(--error); font-size: 14px; }
  button { width: 100%; margin-top: 20px; padding: 12px; font: inherit; font-weight: 600; color: #131313; background: var(--accent); border: 0; border-radius: 10px; cursor: pointer; }
  button:hover { filter: brightness(1.05); }
</style>
</head>
<body>
<form method="post" action="/api/unlock">
  <h1>${t.title}</h1>
  <p>${t.lead}</p>
  <label for="password">${t.label}</label>
  <input id="password" name="password" type="password" autocomplete="current-password" required autofocus${hasError ? ' aria-invalid="true" aria-describedby="gate-error"' : ''}>
  ${hasError ? `<p class="error" id="gate-error" role="alert">${t.error}</p>` : ''}
  <input type="hidden" name="next" value="${escapeAttr(next)}">
  <button type="submit">${t.submit}</button>
</form>
</body>
</html>`;

  return new NextResponse(html, {
    status: 401,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (request.cookies.get(SITE_GATE_COOKIE)?.value !== (await siteGateToken())) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
    }
    return gatePage(request);
  }

  // Next вызывает proxy повторно и для внутреннего rewrite next-intl (/documents → /ru/documents):
  // такой запрос уже помечен локалью — пропускаем, иначе /ru/… снова переадресуется на /documents
  if (request.headers.has(INTL_LOCALE_HEADER)) return NextResponse.next();

  // Английская версия — пока прежний статический лендинг cd-it.ru/en (public/en/index.html).
  // Его ресурсы подключены относительными путями (en/css/…), поэтому адрес — без слэша на конце
  if (pathname === LEGACY_EN_PATH) {
    return NextResponse.rewrite(new URL(`${LEGACY_EN_PATH}/index.html`, request.url));
  }
  // Страниц новой английской версии пока нет: /en/… (кроме файлов лендинга) ведёт на лендинг
  if (pathname.startsWith(`${LEGACY_EN_PATH}/`) && !pathname.includes('.')) {
    return NextResponse.redirect(new URL(LEGACY_EN_PATH, request.url), 301);
  }

  if (!INTL_PATH.test(pathname) && !DOCS_VERSION_PATH.test(pathname)) return NextResponse.next();

  const response = intlMiddleware(request);
  // /ru/… next-intl сам переадресует на адрес без префикса, но временно (307) — делаем постоянной.
  const location = response.headers.get('location');
  if (location && DEFAULT_LOCALE_PREFIX.test(pathname) && response.status >= 300 && response.status < 400) {
    return NextResponse.redirect(new URL(location, request.url), 301);
  }
  return response;
}

// Закрыто всё, кроме ассетов сборки, приёма пароля и иконки для страницы входа.
// Пути с точкой тоже проверяем: через /ru.rsc иначе отдаётся содержимое страницы.
export const config = {
  matcher: '/((?!_next/static|_next/image|api/unlock|favicon\\.ico|favicon\\.svg).*)'
};
