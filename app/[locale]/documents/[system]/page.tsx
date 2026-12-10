import { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { DocumentationSystemView, getDocumentation } from '@/src/views/DocumentationPage';
import { DOC_SYSTEMS, docsPath, isDocSystem, latestDocVersion, latestDocsPath } from '@/src/shared/config';
import { pageMetadata } from '@/src/shared/lib/seo';

interface Props {
  params: Promise<{ locale: string; system: string }>;
}

/**
 * /documents/{system}. У систем с версиями — переход на актуальную версию
 * (как на прежнем сайте: /documents/aos → /documents/aos/0.2), временный: актуальная версия меняется.
 * У систем без версий (РОСА) документы показываются здесь же.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => DOC_SYSTEMS.map((system) => ({ locale, system })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, system } = await params;
  if (!isDocSystem(system) || latestDocVersion(system)) return {};

  const t = await getTranslations({ locale, namespace: 'documentation.meta' });
  const { code, name } = getDocumentation(locale).systems[system];

  return pageMetadata({
    locale,
    path: docsPath(system),
    title: t('systemTitle', { code, name }),
    description: t('systemDescription', { code, name }),
    type: 'article',
  });
}

export default async function DocumentationSystemPage({ params }: Props) {
  const { locale, system } = await params;
  if (!isDocSystem(system)) notFound();
  if (latestDocVersion(system)) redirect(latestDocsPath(system));
  setRequestLocale(locale);

  return <DocumentationSystemView locale={locale} slug={system} />;
}
