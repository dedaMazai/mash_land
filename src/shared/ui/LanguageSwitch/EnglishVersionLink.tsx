"use client";

import { useTranslations } from 'next-intl';
import { LEGACY_EN_PATH } from '@/i18n/routing';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import cls from './LanguageSwitch.module.scss';

interface EnglishVersionLinkProps {
  className?: string;
}

/**
 * EnglishVersionLink — переход на английскую версию сайта. Пока это прежний лендинг /en
 * (отдельная статическая страница), поэтому обычная ссылка с полной загрузкой, а не переключение
 * локали: LanguageSwitch вернётся в шапку, когда английская версия нового сайта будет готова
 */
export function EnglishVersionLink({ className }: EnglishVersionLinkProps) {
  const t = useTranslations('nav');
  const tA11y = useTranslations('a11y');

  return (
    <a
      href={LEGACY_EN_PATH}
      className={classNames(cls.switch, [className, cls.button, cls.link])}
      hrefLang="en"
      lang="en"
      aria-label={tA11y('englishVersion')}
      title="English"
    >
      <span className={cls.label}>{t('englishVersion')}</span>
    </a>
  );
}
