"use client";

import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';
import { useEffect, useTransition } from 'react';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import cls from './LanguageSwitch.module.scss';

interface LanguageSwitchProps {
  className?: string;
  variant?: 'button' | 'dropdown';
}

const PENDING_HASH_KEY = 'kod-otkrytiya:locale-switch-hash';

function savePendingHash(hash: string) {
  try {
    if (hash) window.sessionStorage.setItem(PENDING_HASH_KEY, hash);
  } catch {
    // sessionStorage недоступен (приватный режим) — просто не восстановим якорь
  }
}

function readPendingHash(): string {
  try {
    const hash = window.sessionStorage.getItem(PENDING_HASH_KEY) ?? '';
    window.sessionStorage.removeItem(PENDING_HASH_KEY);
    return hash;
  } catch {
    return '';
  }
}

/**
 * LanguageSwitch - переключатель языка RU/EN
 */
export function LanguageSwitch({ className, variant = 'button' }: LanguageSwitchProps) {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations('a11y');
  const [isPending, startTransition] = useTransition();

  // Смена локали перемонтирует корневой layout, поэтому якорь переживает её в sessionStorage.
  // После перехода возвращаем его в адрес и прокручиваем к той же секции
  useEffect(() => {
    const hash = readPendingHash();
    if (!hash) return;
    const url = `${window.location.pathname}${window.location.search}#${hash}`;
    window.history.replaceState(window.history.state, '', url);
    // ScrollToTop и подсветка кейсов слушают hashchange и сами доведут до секции
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  }, [locale]);

  const switchLocale = () => {
    const newLocale = locale === 'en' ? 'ru' : 'en';
    const { search, hash } = window.location;
    savePendingHash(decodeURIComponent(hash.slice(1)));

    startTransition(() => {
      router.replace(`${pathname}${search}`, { locale: newLocale, scroll: false });
    });
  };

  const targetLocale = locale === 'en' ? 'RU' : 'EN';

  return (
    <button
      className={classNames(cls.switch, [className, cls[variant]], {
        [cls.loading]: isPending,
      })}
      type="button"
      onClick={switchLocale}
      disabled={isPending}
      lang={locale === 'en' ? 'ru' : 'en'}
      aria-label={t('switchLanguage')}
      title={locale === 'en' ? 'Русский' : 'English'}
    >
      <span className={cls.label}>{targetLocale}</span>
      {isPending && <span className={cls.spinner} />}
    </button>
  );
}
