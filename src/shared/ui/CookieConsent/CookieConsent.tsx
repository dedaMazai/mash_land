"use client";

import { useEffect, useSyncExternalStore } from 'react';
import Script from 'next/script';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { COOKIE_CONSENT_VERSION } from '@/src/shared/config';
import cls from './CookieConsent.module.scss';

const CONSENT_KEY = 'cookie-consent';

type Consent = 'accepted' | 'declined' | null;

interface StoredConsent {
  value: Exclude<Consent, null>;
  /** Версия набора аналитики, на который дано согласие */
  version: number;
  /** Момент выбора, ISO — для подтверждения факта согласия */
  ts: string;
}

// Аналитические cookie и ключи localStorage — чистим при отзыве согласия
const ANALYTICS_KEY_PATTERN = /^(_ym|_ga)/;
// Google Analytics с сайта убран — его cookie у прежних посетителей удаляем всегда
const LEGACY_GA_PATTERN = /^_ga/;

function readConsent(): Consent {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === 'object' && parsed !== null
      && 'value' in parsed && 'version' in parsed
      && (parsed.value === 'accepted' || parsed.value === 'declined')
      && parsed.version === COOKIE_CONSENT_VERSION
    ) {
      return parsed.value;
    }
    // Старый формат (просто строка) или другая версия — согласие нужно спросить заново
    return null;
  } catch {
    return null;
  }
}

function clearAnalyticsData(pattern: RegExp) {
  const hostParts = window.location.hostname.split('.');
  // Cookie счётчиков ставятся на домен второго уровня (.example.com) — удаляем для всех вариантов
  const domains = hostParts.map((_, index) => hostParts.slice(index).join('.')).filter((d) => d.includes('.'));

  document.cookie.split(';').forEach((cookie) => {
    const name = cookie.split('=')[0]?.trim();
    if (!name || !pattern.test(name)) return;
    const expired = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
    document.cookie = expired;
    domains.forEach((domain) => {
      document.cookie = `${expired}; domain=.${domain}`;
    });
  });

  try {
    Object.keys(localStorage)
      .filter((key) => pattern.test(key))
      .forEach((key) => localStorage.removeItem(key));
  } catch {
    // localStorage недоступен (приватный режим) — чистить нечего
  }
}

// Внешний стор поверх localStorage: setState в эффекте запрещён (react-hooks/set-state-in-effect),
// а useSyncExternalStore синхронизирует согласие между рендером и хранилищем без гидрационных рассинхронов
const consentListeners = new Set<() => void>();
// Повторное открытие баннера из «Настроек cookie» — состояние только в памяти вкладки
let settingsOpen = false;

const notify = () => consentListeners.forEach((callback) => callback());

const consentStore = {
  subscribe(callback: () => void) {
    consentListeners.add(callback);
    window.addEventListener('storage', callback);
    return () => {
      consentListeners.delete(callback);
      window.removeEventListener('storage', callback);
    };
  },
  getSnapshot: readConsent,
  getServerSnapshot(): Consent {
    return null;
  },
  getSettingsOpen: () => settingsOpen,
  getServerSettingsOpen: () => false,
  set(value: Exclude<Consent, null>) {
    const previous = readConsent();
    const stored: StoredConsent = { value, version: COOKIE_CONSENT_VERSION, ts: new Date().toISOString() };
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify(stored));
    } catch {
      // Без localStorage выбор действует до перезагрузки — баннер спросит снова
    }
    settingsOpen = false;
    notify();

    // Отзыв согласия: скрипты счётчиков уже в памяти страницы — чистим их данные и перезагружаем
    if (previous === 'accepted' && value === 'declined') {
      clearAnalyticsData(ANALYTICS_KEY_PATTERN);
      window.location.reload();
    }
  },
  openSettings() {
    settingsOpen = true;
    notify();
  },
};

/** Открыть баннер выбора cookie повторно (ссылка «Настройки cookie» в футере) */
export function openCookieSettings() {
  consentStore.openSettings();
}

export function CookieConsent() {
  const t = useTranslations('cookieConsent');
  const consent = useSyncExternalStore(
    consentStore.subscribe,
    consentStore.getSnapshot,
    consentStore.getServerSnapshot
  );
  const isSettingsOpen = useSyncExternalStore(
    consentStore.subscribe,
    consentStore.getSettingsOpen,
    consentStore.getServerSettingsOpen
  );

  useEffect(() => {
    clearAnalyticsData(LEGACY_GA_PATTERN);
  }, []);

  const accept = () => consentStore.set('accepted');
  const decline = () => consentStore.set('declined');

  const ymId = process.env.NEXT_PUBLIC_YM_ID;

  return (
    <>
      {/* Yandex.Metrika */}
      {consent === 'accepted' && ymId && (
        <>
          <Script id="yandex-metrika" strategy="afterInteractive">
            {`(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();for(var j=0;j<document.scripts.length;j++){if(document.scripts[j].src===r){return;}}k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,"script","https://mc.yandex.ru/metrika/tag.js","ym");ym(${ymId},"init",{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:true});`}
          </Script>
          <noscript>
            <div>
              <img
                src={`https://mc.yandex.ru/watch/${ymId}`}
                style={{ position: 'absolute', left: -9999 }}
                alt=""
              />
            </div>
          </noscript>
        </>
      )}

      {/* Cookie Consent Banner */}
      {(consent === null || isSettingsOpen) && (
        <div className={cls.banner} role="dialog" aria-label={t('ariaLabel')}>
          <div className={cls.content}>
            <p className={cls.text}>
              {t('message')}{' '}
              <Link href={{ pathname: '/privacy_policy', hash: 'cookies' }} className={cls.link}>
                {t('learnMore')}
              </Link>
            </p>
            <div className={cls.actions}>
              <button type="button" onClick={decline} className={cls.declineButton}>
                {t('decline')}
              </button>
              <button type="button" onClick={accept} className={cls.acceptButton}>
                {t('accept')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
