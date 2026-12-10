import { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { DocumentationIndexView } from '@/src/views/DocumentationPage';
import { docsPath } from '@/src/shared/config';
import { pageMetadata } from '@/src/shared/lib/seo';

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'documentation.meta' });

  return pageMetadata({
    locale,
    path: docsPath(),
    title: t('indexTitle'),
    description: t('indexDescription'),
  });
}

export default async function DocumentsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <DocumentationIndexView locale={locale} />;
}
