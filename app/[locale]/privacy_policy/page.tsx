import { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PrivacyPolicyView } from '@/src/views/PrivacyPolicyPage';
import { getBaseUrl } from '@/src/shared/lib/utils';

interface Props {
  params: Promise<{ locale: string }>;
}

const PATH = '/privacy_policy';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'legal.meta.privacy' });
  const baseUrl = getBaseUrl();

  const title = t('title');
  const description = t('description');

  return {
    title,
    description,
    robots: {
      index: true,
      follow: true,
    },
    alternates: {
      canonical: `${baseUrl}/${locale}${PATH}`,
      languages: {
        'en': `${baseUrl}/en${PATH}`,
        'ru': `${baseUrl}/ru${PATH}`,
      },
    },
    openGraph: {
      title,
      description,
      url: `${baseUrl}/${locale}${PATH}`,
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

export default async function PrivacyPolicy({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <PrivacyPolicyView locale={locale} />;
}
