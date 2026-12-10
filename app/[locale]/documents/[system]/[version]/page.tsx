import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { DocumentationSystemView, getDocumentation } from '@/src/views/DocumentationPage';
import { DOC_SYSTEMS, DOC_VERSIONS, docsPath, isDocSystem, isDocVersion } from '@/src/shared/config';
import { pageMetadata } from '@/src/shared/lib/seo';

interface Props {
  params: Promise<{ locale: string; system: string; version: string }>;
}

/** /documents/{system}/{version}: только известные версии, остальные адреса — 404 */
export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    DOC_SYSTEMS.flatMap((system) => DOC_VERSIONS[system].map((version) => ({ locale, system, version }))),
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, system, version } = await params;
  if (!isDocSystem(system) || !isDocVersion(system, version)) return {};

  const t = await getTranslations({ locale, namespace: 'documentation.meta' });
  const { code, name } = getDocumentation(locale).systems[system];

  return pageMetadata({
    locale,
    path: docsPath(system, version),
    title: t('versionTitle', { code, name, version }),
    description: t('versionDescription', { code, name, version }),
    type: 'article',
  });
}

export default async function DocumentationVersionPage({ params }: Props) {
  const { locale, system, version } = await params;
  if (!isDocSystem(system) || !isDocVersion(system, version)) notFound();
  setRequestLocale(locale);

  return <DocumentationSystemView locale={locale} slug={system} version={version} />;
}
