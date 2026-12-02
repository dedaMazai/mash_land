"use client";

import { useState, useRef, useEffect, useId, FormEvent, useCallback, KeyboardEvent } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import { InvisibleSmartCaptcha } from '@yandex/smart-captcha';
import { Link } from '@/i18n/navigation';
import { Container } from '@/src/shared/ui/Container';
import { TreeScatter, type ScatterTree } from '@/src/shared/ui/TreeScatter';
import { Heading, Text } from '@/src/shared/ui/Typography';
import { Section } from '@/src/shared/ui/Section';
import { Toast } from '@/src/shared/ui/Toast';
import { Marquee } from '@/src/shared/ui/Marquee';
import { TextReveal } from '@/src/shared/ui/TextReveal';
import { CONTACTS, HAS_TELEGRAM, IS_STATIC_EXPORT, PD_CONSENT_VERSION } from '@/src/shared/config';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import { EASE_EDITORIAL } from '@/src/shared/lib/motion';
import cls from './Contact.module.scss';


/** Редкие деревья фоном — продолжение леса со схемы */
const CONTACT_TREES: readonly ScatterTree[] = [
  { side: 'left', x: 40, y: '82%', kind: 'spruce', size: 1 },
  { side: 'left', x: 62, y: '87%', kind: 'round', size: 0.75 },
];
interface FormData {
  name: string;
  email: string;
  company: string;
  message: string;
}

type FieldName = keyof FormData | 'privacy';
type FormErrors = Partial<Record<FieldName, string>>;

/** Темы обращения — чипы над формой. Совпадают со slug услуг + отдельное AI-направление */
export const CONTACT_TOPICS = ['aos', 'coreon', 'gis', 'rosa', 'parking', 'erp'] as const;
export type ContactTopic = (typeof CONTACT_TOPICS)[number];

function isContactTopic(value: string): value is ContactTopic {
  return CONTACT_TOPICS.includes(value as ContactTopic);
}

const EMPTY_FORM: FormData = { name: '', email: '', company: '', message: '' };

interface FormStatus {
  submitted: boolean;
  success: boolean;
  loading: boolean;
  /** Этап отправки для кнопки: проверка капчей → отправка письма */
  stage?: 'verify' | 'send';
  error?: string;
}

type ContactMethod = 'email' | 'telegram';


// Без ключа капча отключается (dev-режим) — сервер при этом тоже пропускает проверку
const CAPTCHA_SITEKEY = process.env.NEXT_PUBLIC_SMARTCAPTCHA_CLIENT_KEY;

// Сколько ждать загрузки скрипта капчи при отправке (с учётом повторной загрузки)
const CAPTCHA_API_WAIT_MS = 8000;
const CAPTCHA_API_POLL_MS = 200;
// Капча загружена, но не ответила (ни успеха, ни ошибки, ни окна с заданием) — не держим кнопку вечно
const CAPTCHA_RESPONSE_TIMEOUT_MS = 20000;
// Тот же адрес, что использует @yandex/smart-captcha: по onload библиотека сама подхватит API
const SMARTCAPTCHA_SCRIPT_URL = 'https://smartcaptcha.cloud.yandex.ru/captcha.js?render=onload&onload=__onSmartCaptchaReady';
const SMARTCAPTCHA_RETRY_SCRIPT_ID = 'smartcaptcha-retry';

const hasCaptchaApi = () => 'smartCaptcha' in window;

/**
 * Библиотека грузит скрипт капчи один раз за сессию и после сбоя не повторяет —
 * пробуем загрузить его заново сами
 */
function reloadCaptchaScript() {
  document.getElementById(SMARTCAPTCHA_RETRY_SCRIPT_ID)?.remove();
  const script = document.createElement('script');
  script.id = SMARTCAPTCHA_RETRY_SCRIPT_ID;
  script.src = SMARTCAPTCHA_SCRIPT_URL;
  script.async = true;
  script.crossOrigin = 'anonymous';
  document.head.appendChild(script);
}

/** Ждём глобальный API SmartCaptcha: false — скрипт заблокирован или не загрузился */
function waitForCaptchaApi(): Promise<boolean> {
  if (hasCaptchaApi()) return Promise.resolve(true);
  reloadCaptchaScript();

  return new Promise((resolve) => {
    const startedAt = Date.now();
    const check = () => {
      if (hasCaptchaApi()) return resolve(true);
      if (Date.now() - startedAt >= CAPTCHA_API_WAIT_MS) return resolve(false);
      window.setTimeout(check, CAPTCHA_API_POLL_MS);
    };
    check();
  });
}

interface SuccessInfo {
  /** Номер заявки из ответа сервера — тот же стоит в теме письма */
  requestId?: string;
  /** Дата и время отправки по Москве, уже отформатированные */
  sentAt: string;
  topics: ContactTopic[];
}

interface SuccessStateProps extends SuccessInfo {
  onReset: () => void;
  t: ReturnType<typeof useTranslations>;
}

const SUCCESS_STEPS = ['successStep1', 'successStep2', 'successStep3'] as const;
// Повторов в бегущей строке достаточно, чтобы заполнить ширину блока формы
const SUCCESS_MARQUEE_REPEAT = 4;

function formatSentAt(locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone: 'Europe/Moscow',
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date());
}

/**
 * Экран успеха — лаймовый «плакат» поверх всего блока формы:
 * шторка снизу вверх, построчный reveal заголовка, шаги «что дальше», бегущая строка с номером
 */
function SuccessState({ requestId, sentAt, topics, onReset, t }: SuccessStateProps) {
  const reducedMotion = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);

  // Фокус на панель: скринридер зачитает результат, Tab пойдёт по её действиям
  useEffect(() => {
    panelRef.current?.focus({ preventScroll: true });
  }, []);

  const curtain = reducedMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { clipPath: 'inset(100% 0% 0% 0%)' },
        animate: { clipPath: 'inset(0% 0% 0% 0%)' },
        exit: { clipPath: 'inset(0% 0% 100% 0%)' },
      };

  const appear = (delay: number) => ({
    initial: { opacity: 0, y: reducedMotion ? 0 : 12 },
    animate: { opacity: 1, y: 0 },
    transition: { delay, duration: 0.5, ease: EASE_EDITORIAL },
  });

  const meta = [requestId && t('form.successLabel', { id: requestId }), `${sentAt} ${t('form.successTimezone')}`]
    .filter(Boolean)
    .join(' · ');

  return (
    <motion.div
      ref={panelRef}
      className={cls.successPanel}
      role="status"
      tabIndex={-1}
      {...curtain}
      transition={{ duration: 0.6, ease: EASE_EDITORIAL }}
    >
      <div className={cls.successBody}>
        <motion.p className={cls.successMeta} {...appear(0.3)}>
          {meta}
        </motion.p>

        <TextReveal
          as="h3"
          mode="mount"
          delay={0.4}
          className={cls.successTitle}
          lines={[t('form.successTitle1'), t('form.successTitle2')]}
        />

        <ol className={cls.successSteps}>
          {SUCCESS_STEPS.map((step, index) => (
            <motion.li key={step} className={cls.successStep} {...appear(0.75 + index * 0.1)}>
              <motion.span
                className={cls.successStepLine}
                aria-hidden="true"
                initial={{ scaleX: reducedMotion ? 1 : 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.7 + index * 0.1, duration: 0.6, ease: EASE_EDITORIAL }}
              />
              <span className={cls.successStepIndex} aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              {t(`form.${step}`)}
            </motion.li>
          ))}
        </ol>

        {topics.length > 0 && (
          <motion.ul className={cls.successTopics} {...appear(1.05)}>
            {topics.map((topic) => (
              <li key={topic} className={cls.successTopic}>
                {t(`form.topics.${topic}`)}
              </li>
            ))}
          </motion.ul>
        )}

        <motion.div className={cls.successActions} {...appear(1.15)}>
          {HAS_TELEGRAM ? (
            <a
              href={CONTACTS.telegramManager}
              target="_blank"
              rel="noopener noreferrer"
              className={cls.successTelegram}
            >
              <TelegramIcon />
              {t('form.successUrgent')}
            </a>
          ) : (
            <a href={CONTACTS.phoneHref} className={cls.successTelegram}>
              <PhoneIcon />
              {t('form.successUrgentPhone')}
            </a>
          )}
          <button type="button" className={cls.successReset} onClick={onReset}>
            {t('form.sendAnother')}
          </button>
        </motion.div>
      </div>

      <div className={cls.successMarquee} aria-hidden="true">
        <Marquee speed={18}>
          {Array.from({ length: SUCCESS_MARQUEE_REPEAT }, (_, i) => (
            <span key={i} className={cls.successMarqueeItem}>
              {t('form.successMarquee')} ✦ {requestId ?? sentAt} ✦
            </span>
          ))}
        </Marquee>
      </div>
    </motion.div>
  );
}

// Telegram CTA component
function TelegramCTA({ t }: { t: ReturnType<typeof useTranslations> }) {
  return (
    <motion.div
      className={cls.telegramCta}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div className={cls.telegramIcon}>
        <TelegramIcon />
      </div>
      
      <Heading level={3} size="lg" className={cls.telegramTitle}>
        {t('form.telegramTitle')}
      </Heading>
      
      <Text size="base" color="secondary" className={cls.telegramDescription}>
        {t('form.telegramDescription')}
      </Text>
      
      <motion.a
        href={CONTACTS.telegramManager}
        target="_blank"
        rel="noopener noreferrer"
        className={cls.telegramButton}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <TelegramIcon />
        {t('form.telegramButton')}
      </motion.a>
    </motion.div>
  );
}

interface ContactProps {
  /** Темы, выбранные по умолчанию (например, ['ai'] на AI-странице) */
  defaultTopics?: readonly ContactTopic[];
}

export interface ContactPanelProps extends ContactProps {
  /** Текст сообщения, подставленный заранее (заявка на документ со страницы документации) */
  defaultMessage?: string;
  /** Предвыбор темы из `?service=` — только у секции на главной */
  readTopicFromUrl?: boolean;
  /** Колонки «въезжают» при прокрутке; в модальном окне не нужно — окно анимируется само */
  revealOnScroll?: boolean;
}

/** Читает ?service=web из адреса и убирает его, чтобы не мешал при шаринге ссылки */
function consumeTopicFromUrl(): ContactTopic | null {
  const url = new URL(window.location.href);
  const value = url.searchParams.get('service');
  if (!value || !isContactTopic(value)) return null;
  url.searchParams.delete('service');
  window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
  return value;
}

const FIELD_ORDER: readonly FieldName[] = ['name', 'email', 'message', 'privacy'];

/**
 * Contact — секция «Контакты» на главной: заголовок, контакты слева и форма справа
 */
export function Contact({ defaultTopics = [] }: ContactProps) {
  return (
    <Section id="contact" className={cls.contact} padding="lg">
      <TreeScatter trees={CONTACT_TREES} />
      <Container maxWidth="xxxl">
        <ContactPanel defaultTopics={defaultTopics} readTopicFromUrl />
      </Container>
    </Section>
  );
}

/**
 * ContactPanel — содержимое блока заявки (контакты + форма), общее для секции на главной
 * и модального окна: выбор темы, валидация с подсказками, невидимая капча, Telegram как альтернатива
 */
export function ContactPanel({ defaultTopics = [], defaultMessage, readTopicFromUrl = false, revealOnScroll = true }: ContactPanelProps) {
  const t = useTranslations('contact');
  // id полей уникальны: форма может стоять и в секции, и в модальном окне
  const uid = useId();
  const fid = (name: string) => `${uid}-${name}`;
  const tA11y = useTranslations('a11y');
  const locale = useLocale();
  // В статическом зеркале нет /api/contact — заявки только через Telegram
  const [contactMethod, setContactMethod] = useState<ContactMethod>(IS_STATIC_EXPORT && HAS_TELEGRAM ? 'telegram' : 'email');
  const [formData, setFormData] = useState<FormData>(() => ({ ...EMPTY_FORM, message: defaultMessage ?? '' }));
  const [topics, setTopics] = useState<ContactTopic[]>(() => [...defaultTopics]);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);

  const [formStatus, setFormStatus] = useState<FormStatus>({
    submitted: false,
    success: false,
    loading: false
  });

  const [successInfo, setSuccessInfo] = useState<SuccessInfo | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [captchaVisible, setCaptchaVisible] = useState(false);
  // Токен одноразовый: смена key размонтирует виджет и сбрасывает капчу перед новой попыткой
  const [captchaKey, setCaptchaKey] = useState(0);
  // onChallengeHidden срабатывает и после успешного решения — ref отличает отмену от отправки
  const isSendingRef = useRef(false);
  // Ошибки капчи показываем только во время отправки: скрипт грузится сразу при открытии страницы,
  // и сбой загрузки (блокировщик, сеть) не должен пугать посетителя, который ничего не отправлял
  const awaitingCaptchaRef = useRef(false);
  // Виджет сломался до отправки — при следующей попытке пересоздаём его
  const captchaBrokenRef = useRef(false);
  const captchaTimeoutRef = useRef<number | null>(null);

  const clearCaptchaTimeout = useCallback(() => {
    if (captchaTimeoutRef.current !== null) {
      window.clearTimeout(captchaTimeoutRef.current);
      captchaTimeoutRef.current = null;
    }
  }, []);

  useEffect(() => clearCaptchaTimeout, [clearCaptchaTimeout]);
  const formRef = useRef<HTMLFormElement>(null);
  const emailTabRef = useRef<HTMLButtonElement>(null);
  const telegramTabRef = useRef<HTMLButtonElement>(null);

  // Предвыбор темы из ссылки вида /?service=web#contact (CTA со страниц услуг)
  useEffect(() => {
    if (!readTopicFromUrl) return undefined;
    const applyFromUrl = () => {
      const topic = consumeTopicFromUrl();
      if (!topic) return;
      setTopics((prev) => (prev.includes(topic) ? prev : [...prev, topic]));
      if (!IS_STATIC_EXPORT) setContactMethod('email');
    };
    applyFromUrl();
    window.addEventListener('popstate', applyFromUrl);
    return () => window.removeEventListener('popstate', applyFromUrl);
  }, [readTopicFromUrl]);

  const toggleTopic = (topic: ContactTopic) => {
    setTopics((prev) => (prev.includes(topic) ? prev.filter((item) => item !== topic) : [...prev, topic]));
  };

  const validateForm = (): FormErrors => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = t('form.required');
    }

    if (!formData.email.trim()) {
      newErrors.email = t('form.required');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = t('form.invalidEmail');
    }

    if (!formData.message.trim()) {
      newErrors.message = t('form.required');
    }

    if (!privacyAccepted) {
      newErrors.privacy = t('form.privacyRequired');
    }

    return newErrors;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name as FieldName]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handlePrivacyChange = (checked: boolean) => {
    setPrivacyAccepted(checked);
    if (checked && errors.privacy) {
      setErrors(prev => ({ ...prev, privacy: undefined }));
    }
  };

  const errorMessageFor = (status: number): string => {
    if (status === 429) return t('form.errorRateLimit');
    if (status === 403) return t('form.captchaError');
    if (status === 400) return t('form.errorValidation');
    return t('form.error');
  };

  const sendForm = async (captchaToken?: string) => {
    clearCaptchaTimeout();
    awaitingCaptchaRef.current = false;
    isSendingRef.current = true;
    setCaptchaVisible(false);
    setFormStatus({ submitted: false, success: false, loading: true, stage: 'send' });

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          company: formData.company.trim() || undefined,
          message: formData.message.trim(),
          topics,
          locale,
          captchaToken,
          // Факт и версия согласия — сервер фиксирует их в письме как доказательство (ч. 3 ст. 9 152-ФЗ)
          consent: privacyAccepted,
          consentVersion: PD_CONSENT_VERSION.version,
        }),
      });

      if (!response.ok) {
        setFormStatus({
          submitted: true,
          success: false,
          loading: false,
          error: errorMessageFor(response.status),
        });
        return;
      }

      const data: { requestId?: unknown } = await response.json().catch(() => ({}));
      setSuccessInfo({
        requestId: typeof data.requestId === 'string' ? data.requestId : undefined,
        sentAt: formatSentAt(locale),
        topics,
      });
      setFormStatus({ submitted: true, success: true, loading: false });
      setFormData(EMPTY_FORM);
      setTopics([...defaultTopics]);
      setPrivacyAccepted(false);
    } catch {
      setFormStatus({
        submitted: true,
        success: false,
        loading: false,
        error: t('form.errorNetwork'),
      });
    } finally {
      isSendingRef.current = false;
      setCaptchaKey(prev => prev + 1);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (formStatus.loading) return;

    const newErrors = validateForm();
    setErrors(newErrors);

    const firstInvalid = FIELD_ORDER.find((field) => newErrors[field]);
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    if (!CAPTCHA_SITEKEY) {
      void sendForm();
      return;
    }

    // Invisible-капча: сначала проверка, отправка — в onSuccess
    setFormStatus(prev => ({ ...prev, loading: true, stage: 'verify' }));
    awaitingCaptchaRef.current = true;

    // Скрипт капчи библиотека грузит один раз: если он не загрузился, виджет не появится
    // и кнопка зависла бы в загрузке — сообщаем сразу и предлагаем Telegram
    if (!(await waitForCaptchaApi())) {
      awaitingCaptchaRef.current = false;
      setFormStatus({
        submitted: true,
        success: false,
        loading: false,
        error: t('form.captchaUnavailable'),
      });
      return;
    }

    if (captchaBrokenRef.current) {
      captchaBrokenRef.current = false;
      setCaptchaKey(prev => prev + 1);
    }
    setCaptchaVisible(true);

    captchaTimeoutRef.current = window.setTimeout(() => {
      captchaTimeoutRef.current = null;
      if (!awaitingCaptchaRef.current) return;
      awaitingCaptchaRef.current = false;
      captchaBrokenRef.current = true;
      setCaptchaVisible(false);
      setFormStatus({
        submitted: true,
        success: false,
        loading: false,
        error: t('form.captchaUnavailable'),
      });
    }, CAPTCHA_RESPONSE_TIMEOUT_MS);
  };

  // Окно с заданием открыто — человек решает капчу, таймаут ожидания больше не нужен
  const handleChallengeVisible = useCallback(() => {
    clearCaptchaTimeout();
  }, [clearCaptchaTimeout]);

  const handleChallengeHidden = useCallback(() => {
    if (isSendingRef.current) return;
    clearCaptchaTimeout();
    awaitingCaptchaRef.current = false;
    // Пользователь закрыл окно проверки — возвращаем кнопку в исходное состояние
    setCaptchaVisible(false);
    setFormStatus(prev => ({ ...prev, loading: false }));
  }, [clearCaptchaTimeout]);

  const handleCaptchaError = useCallback(() => {
    if (!awaitingCaptchaRef.current) {
      // Сбой в фоне, пока никто не отправлял форму — молча чиним при следующей попытке
      captchaBrokenRef.current = true;
      return;
    }
    clearCaptchaTimeout();
    awaitingCaptchaRef.current = false;
    setCaptchaVisible(false);
    setCaptchaKey(prev => prev + 1);
    setFormStatus({
      submitted: true,
      success: false,
      loading: false,
      error: t('form.captchaError'),
    });
  }, [t, clearCaptchaTimeout]);

  const switchMethod = (method: ContactMethod) => {
    setContactMethod(method);
    // Уход с вкладки во время проверки капчи не должен оставлять кнопку «в загрузке»
    if (!isSendingRef.current && captchaVisible) {
      clearCaptchaTimeout();
      awaitingCaptchaRef.current = false;
      setCaptchaVisible(false);
      setFormStatus(prev => ({ ...prev, loading: false }));
    }
    if (formStatus.success) {
      setFormStatus({ submitted: false, success: false, loading: false });
    }
  };

  // Стрелки влево/вправо переключают вкладки (паттерн WAI-ARIA Tabs)
  const handleTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const next: ContactMethod = contactMethod === 'email' ? 'telegram' : 'email';
    switchMethod(next);
    (next === 'email' ? emailTabRef : telegramTabRef).current?.focus();
  };

  const resetForm = useCallback(() => {
    setFormStatus({ submitted: false, success: false, loading: false });
    setContactMethod('email');
    // Шторка уходит вверх и открывает чистую форму — сразу ставим курсор в первое поле
    window.requestAnimationFrame(() => {
      formRef.current?.querySelector<HTMLElement>('[name="name"]')?.focus({ preventScroll: true });
    });
  }, []);

  const clearError = useCallback(() => {
    setFormStatus(prev => ({ ...prev, error: undefined }));
  }, []);

  const fieldA11y = (field: FieldName) => ({
    'aria-invalid': errors[field] ? true : undefined,
    'aria-describedby': errors[field] ? fid(`${field}-error`) : undefined,
  });

  const renderError = (field: FieldName) => (
    <AnimatePresence>
      {errors[field] && (
        <motion.span
          id={fid(`${field}-error`)}
          className={cls.error}
          role="alert"
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
        >
          {errors[field]}
        </motion.span>
      )}
    </AnimatePresence>
  );

  const requiredMark = (
    <span className={cls.requiredMark} aria-hidden="true"> *</span>
  );

  const showSuccess = formStatus.submitted && formStatus.success && successInfo !== null;
  const loadingStage = formStatus.stage ?? 'send';

  const reveal = (x: number, delay = 0) =>
    revealOnScroll
      ? { initial: { opacity: 0, x }, whileInView: { opacity: 1, x: 0 }, viewport: { once: true }, transition: { duration: 0.6, delay } }
      : {};

  return (
    <>
      <div className={cls.grid}>
        {/* Left Column - Title & Info */}
        <motion.div className={cls.info} {...reveal(-30)}>
          <Heading level={2} className={cls.title}>
            {t('title')}
          </Heading>
          <Text size="lg" color="secondary" className={cls.tagline}>
            {t('tagline')}
          </Text>

          <ul className={cls.details}>
            <li>
              <a href={`mailto:${CONTACTS.email}`} className={cls.detailItem}>
                <EmailIcon />
                <span className={cls.detailLink}>{CONTACTS.email}</span>
              </a>
            </li>
            <li>
              <a href={CONTACTS.phoneHref} className={cls.detailItem}>
                <PhoneIcon />
                <span className={cls.detailLink}>{CONTACTS.phone}</span>
              </a>
            </li>
            {HAS_TELEGRAM && (
              <li>
                <a href={CONTACTS.telegramManager} target="_blank" rel="noopener noreferrer" className={cls.detailItem}>
                  <TelegramIcon />
                  <span className={cls.detailLink}>{CONTACTS.telegramManagerHandle}</span>
                </a>
              </li>
            )}
            <li>
              <a href={CONTACTS.mapUrl} target="_blank" rel="noopener noreferrer" className={cls.detailItem}>
                <LocationIcon />
                <span className={cls.detailLink}>{t('location')}</span>
              </a>
            </li>
          </ul>

          <p className={cls.responseNote}>
            <span className={cls.responseDot} aria-hidden="true" />
            {t('responseTime')}
          </p>
        </motion.div>

        {/* Right Column - Form */}
        <motion.div className={cls.formWrapper} {...reveal(30, 0.2)}>
          {!IS_STATIC_EXPORT && HAS_TELEGRAM && (
            <div
              className={cls.methodTabs}
              role="tablist"
              aria-label={t('form.methodLabel')}
              onKeyDown={handleTabKeyDown}
              inert={showSuccess}
            >
              <button
                ref={emailTabRef}
                type="button"
                role="tab"
                id={fid('contact-tab-email')}
                aria-selected={contactMethod === 'email'}
                aria-controls={fid('contact-panel')}
                tabIndex={contactMethod === 'email' ? 0 : -1}
                className={classNames(cls.methodTab, { [cls.active]: contactMethod === 'email' })}
                onClick={() => switchMethod('email')}
              >
                <EmailIcon />
                {t('form.methodEmail')}
              </button>
              <button
                ref={telegramTabRef}
                type="button"
                role="tab"
                id={fid('contact-tab-telegram')}
                aria-selected={contactMethod === 'telegram'}
                aria-controls={fid('contact-panel')}
                tabIndex={contactMethod === 'telegram' ? 0 : -1}
                className={classNames(cls.methodTab, { [cls.active]: contactMethod === 'telegram' })}
                onClick={() => switchMethod('telegram')}
              >
                <TelegramIcon />
                {t('form.methodTelegram')}
              </button>

              <motion.div
                className={cls.tabIndicator}
                animate={{ x: contactMethod === 'email' ? '0%' : '100%' }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                aria-hidden="true"
              />
            </div>
          )}

          <div
            className={cls.formContent}
            id={fid('contact-panel')}
            role={IS_STATIC_EXPORT || !HAS_TELEGRAM ? undefined : 'tabpanel'}
            aria-labelledby={IS_STATIC_EXPORT || !HAS_TELEGRAM ? undefined : contactMethod === 'email' ? fid('contact-tab-email') : fid('contact-tab-telegram')}
            inert={showSuccess}
          >
            <AnimatePresence mode="wait">
              {contactMethod === 'telegram' ? (
                <TelegramCTA key="telegram" t={t} />
              ) : (
                <motion.form
                  ref={formRef}
                  key="form"
                  // ym-hide-content — Вебвизор не записывает содержимое формы с персональными данными
                  className={classNames(cls.form, 'ym-hide-content')}
                  onSubmit={handleSubmit}
                  noValidate
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <fieldset className={cls.topics}>
                    <legend className={cls.label}>{t('form.topicsLabel')}</legend>
                    <div className={cls.topicList}>
                      {CONTACT_TOPICS.map((topic) => {
                        const selected = topics.includes(topic);
                        return (
                          <button
                            key={topic}
                            type="button"
                            className={classNames(cls.topicChip, { [cls.topicChipActive]: selected })}
                            aria-pressed={selected}
                            onClick={() => toggleTopic(topic)}
                          >
                            {t(`form.topics.${topic}`)}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  <div className={cls.formRow}>
                    <div className={cls.formGroup}>
                      <label htmlFor={fid('name')} className={cls.label}>
                        {t('form.name')}{requiredMark}
                      </label>
                      <input
                        type="text"
                        id={fid('name')}
                        name="name"
                        autoComplete="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder={t('form.namePlaceholder')}
                        className={classNames(cls.input, 'ym-disable-keys', { [cls.inputError]: Boolean(errors.name) })}
                        maxLength={200}
                        required
                        {...fieldA11y('name')}
                      />
                      {renderError('name')}
                    </div>

                    <div className={cls.formGroup}>
                      <label htmlFor={fid('email')} className={cls.label}>
                        {t('form.email')}{requiredMark}
                      </label>
                      <input
                        type="email"
                        id={fid('email')}
                        name="email"
                        autoComplete="email"
                        inputMode="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder={t('form.emailPlaceholder')}
                        className={classNames(cls.input, 'ym-disable-keys', { [cls.inputError]: Boolean(errors.email) })}
                        maxLength={254}
                        required
                        {...fieldA11y('email')}
                      />
                      {renderError('email')}
                    </div>
                  </div>

                  <div className={cls.formGroup}>
                    <label htmlFor={fid('company')} className={cls.label}>
                      {t('form.company')}
                    </label>
                    <input
                      type="text"
                      id={fid('company')}
                      name="company"
                      autoComplete="organization"
                      value={formData.company}
                      onChange={handleChange}
                      placeholder={t('form.companyPlaceholder')}
                      className={classNames(cls.input, 'ym-disable-keys')}
                      maxLength={200}
                    />
                  </div>

                  <div className={cls.formGroup}>
                    <label htmlFor={fid('message')} className={cls.label}>
                      {t('form.message')}{requiredMark}
                    </label>
                    <textarea
                      id={fid('message')}
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      placeholder={t('form.messagePlaceholder')}
                      className={classNames(cls.textarea, 'ym-disable-keys', { [cls.inputError]: Boolean(errors.message) })}
                      rows={4}
                      maxLength={5000}
                      required
                      {...fieldA11y('message')}
                    />
                    {renderError('message')}
                  </div>

                  <div className={cls.checkboxGroup}>
                    <div className={cls.checkboxRow}>
                      <label className={cls.checkboxLabel}>
                        <input
                          type="checkbox"
                          name="privacy"
                          checked={privacyAccepted}
                          onChange={(e) => handlePrivacyChange(e.target.checked)}
                          className={cls.checkbox}
                          aria-label={`${t('form.privacy')} ${t('form.privacyLink')}`}
                          required
                          {...fieldA11y('privacy')}
                        />
                        <span
                          className={classNames(cls.checkboxCustom, { [cls.checkboxInvalid]: Boolean(errors.privacy) })}
                          aria-hidden="true"
                        >
                          {privacyAccepted && <CheckIcon />}
                        </span>
                        <span className={cls.checkboxText}>{t('form.privacy')}</span>
                      </label>
                      <Link href="/personal_data_consent" target="_blank" className={cls.privacyLink}>
                        {t('form.privacyLink')}
                      </Link>
                    </div>
                    {renderError('privacy')}
                    <p className={cls.policyNote}>
                      {t.rich('form.policyNote', {
                        link: (chunks) => (
                          <Link href="/privacy_policy" target="_blank" className={cls.privacyLink}>
                            {chunks}
                          </Link>
                        ),
                      })}
                    </p>
                  </div>

                  <button
                    type="submit"
                    className={cls.submitButton}
                    aria-busy={formStatus.loading}
                    disabled={formStatus.loading}
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      {formStatus.loading ? (
                        <motion.span
                          key={`loading-${loadingStage}`}
                          className={cls.buttonContent}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.25, ease: EASE_EDITORIAL }}
                        >
                          <span className={cls.stageIndex} aria-hidden="true">
                            {loadingStage === 'verify' ? '01' : '02'} / 02
                          </span>
                          {t(loadingStage === 'verify' ? 'form.stageVerify' : 'form.stageSend')}
                        </motion.span>
                      ) : (
                        <motion.span
                          key="submit"
                          className={cls.buttonContent}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                        >
                          {t('form.submit')}
                          <SendIcon />
                        </motion.span>
                      )}
                    </AnimatePresence>
                    {formStatus.loading && <span className={cls.progressBar} aria-hidden="true" />}
                  </button>

                  <p className={cls.formNote}>
                    {requiredMark}<span className={cls.visuallyHidden}>{tA11y('required')}</span> {t('form.requiredNote')}
                  </p>

                  {CAPTCHA_SITEKEY && (
                    <InvisibleSmartCaptcha
                      key={captchaKey}
                      sitekey={CAPTCHA_SITEKEY}
                      language={locale === 'ru' ? 'ru' : 'en'}
                      visible={captchaVisible}
                      onSuccess={(token) => void sendForm(token)}
                      onChallengeVisible={handleChallengeVisible}
                      onChallengeHidden={handleChallengeHidden}
                      onNetworkError={handleCaptchaError}
                      onJavascriptError={handleCaptchaError}
                    />
                  )}
                </motion.form>
              )}
            </AnimatePresence>
          </div>

          <AnimatePresence>
            {showSuccess && successInfo && (
              <SuccessState key="success" {...successInfo} onReset={resetForm} t={t} />
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      <Toast
        message={formStatus.error || ''}
        type="error"
        isVisible={!!formStatus.error}
        onClose={clearError}
        duration={8000}
      />
    </>
  );
}

// Icons
function EmailIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
      <polyline points="22,6 12,13 2,6"/>
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
    </svg>
  );
}

function LocationIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
      <circle cx="12" cy="10" r="3"/>
    </svg>
  );
}

function TelegramIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  );
}

function SendIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="22" y1="2" x2="11" y2="13"/>
      <polygon points="22 2 15 22 11 13 2 9 22 2"/>
    </svg>
  );
}
