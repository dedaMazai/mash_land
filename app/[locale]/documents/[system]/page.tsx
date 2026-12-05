import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { DocumentationSystemView, getDocumentation } from '@/src/views/DocumentationPage';
import { DOC_SYSTEMS, docsPath, isDocSystem } from '@/src/shared/config';
import { getBaseUrl } from '@/src/shared/lib/utils';

interface Props {
  params: Promise<{ locale: string; system: string }>;
}

// Только известные системы: остальные адреса — 404
export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => DOC_SYSTEMS.map((system) => ({ locale, system })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, system } = await params;
  if (!isDocSystem(system)) return {};

  const t = await getTranslations({ locale, namespace: 'documentation.meta' });
  const { code, name } = getDocumentation(locale).systems[system];
  const baseUrl = getBaseUrl();
  const path = docsPath(system);

  const title = t('systemTitle', { code, name });
  const description = t('systemDescription', { code, name });

  return {
    title,
    description,
    alternates: {
      canonical: `${baseUrl}/${locale}${path}`,
      languages: {
        en: `${baseUrl}/en${path}`,
        ru: `${baseUrl}/ru${path}`,
      },
    },
    openGraph: {
      title,
      description,
      url: `${baseUrl}/${locale}${path}`,
      siteName: 'Pioneer Digital Platform',
      locale: locale === 'ru' ? 'ru_RU' : 'en_US',
      type: 'article',
    },
    twitter: {
      card: 'summary',
      title,
      description,
    },
  };
}

export default async function DocumentationSystemPage({ params }: Props) {
  const { locale, system } = await params;
  if (!isDocSystem(system)) notFound();
  setRequestLocale(locale);

  return <DocumentationSystemView locale={locale} slug={system} />;
}
