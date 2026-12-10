import { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PersonalDataConsentView } from '@/src/views/PersonalDataConsentPage';
import { pageMetadata } from '@/src/shared/lib/seo';

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'legal.meta.consent' });

  return pageMetadata({
    locale,
    path: '/personal_data_consent',
    title: t('title'),
    description: t('description'),
    type: 'article',
  });
}

export default async function PersonalDataConsent({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <PersonalDataConsentView locale={locale} />;
}
