import { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PrivacyPolicyView } from '@/src/views/PrivacyPolicyPage';
import { pageMetadata } from '@/src/shared/lib/seo';

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'legal.meta.privacy' });

  return pageMetadata({
    locale,
    path: '/privacy_policy',
    title: t('title'),
    description: t('description'),
    type: 'article',
  });
}

export default async function PrivacyPolicy({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <PrivacyPolicyView locale={locale} />;
}
