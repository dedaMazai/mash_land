import type { Metadata } from 'next';
import { routing } from '@/i18n/routing';
import { getBaseUrl } from '@/src/shared/lib/utils';

interface PageMetadataOptions {
  locale: string;
  /** Путь страницы без локали: '/documents/aos/0.2', для главной — '' */
  path: string;
  title: string;
  description: string;
  type?: 'website' | 'article';
  siteName?: string;
}

/** Абсолютный адрес страницы: русская версия — без префикса, остальные — /{locale}/… */
export function pageUrl(locale: string, path: string): string {
  const prefix = locale === routing.defaultLocale ? '' : `/${locale}`;
  return `${getBaseUrl()}${prefix}${path}`;
}

/**
 * Метатеги внутренней страницы: title, description, canonical, Open Graph и Twitter.
 * Общие теги (иконки, robots, верификация) задаёт корневой layout
 */
export function pageMetadata({
  locale,
  path,
  title,
  description,
  type = 'website',
  siteName = 'Код открытия',
}: PageMetadataOptions): Metadata {
  const url = pageUrl(locale, path);

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName,
      locale: locale === 'ru' ? 'ru_RU' : 'en_US',
      type,
    },
    twitter: {
      card: 'summary',
      title,
      description,
    },
  };
}
