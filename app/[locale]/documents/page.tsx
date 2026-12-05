import { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { DocumentationIndexView } from '@/src/views/DocumentationPage';
import { docsPath } from '@/src/shared/config';
import { getBaseUrl } from '@/src/shared/lib/utils';

interface Props {
  params: Promise<{ locale: string }>;
}

const PATH = docsPath();

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'documentation.meta' });
  const baseUrl = getBaseUrl();

  const title = t('indexTitle');
  const description = t('indexDescription');

  return {
    title,
    description,
    alternates: {
      canonical: `${baseUrl}/${locale}${PATH}`,
      languages: {
        en: `${baseUrl}/en${PATH}`,
        ru: `${baseUrl}/ru${PATH}`,
      },
    },
    openGraph: {
      title,
      description,
      url: `${baseUrl}/${locale}${PATH}`,
      siteName: 'Pioneer Digital Platform',
      locale: locale === 'ru' ? 'ru_RU' : 'en_US',
      type: 'website',
    },
    twitter: {
      card: 'summary',
      title,
      description,
    },
  };
}

export default async function DocumentsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <DocumentationIndexView locale={locale} />;
}
