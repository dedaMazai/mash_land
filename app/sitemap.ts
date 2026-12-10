import { MetadataRoute } from 'next';
import { LEGACY_EN_PATH } from '@/i18n/routing';
import { DOC_SYSTEMS, DOC_VERSIONS, PARKING_PATH, docsPath } from '@/src/shared/config';
import { getBaseUrl } from '@/src/shared/lib/utils';

export const revalidate = 3600;

/**
 * Русская версия — без префикса локали (адреса прежнего сайта), английская — прежний лендинг /en.
 * Системы с версиями — страницы версий (/documents/{slug} у них только переадресация)
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getBaseUrl();
  const currentDate = new Date();

  const docPages = DOC_SYSTEMS.flatMap((slug) =>
    DOC_VERSIONS[slug].length > 0
      ? DOC_VERSIONS[slug].map((version) => docsPath(slug, version))
      : [docsPath(slug)],
  );

  const pages = ['', PARKING_PATH, docsPath(), ...docPages, '/privacy_policy', '/personal_data_consent', LEGACY_EN_PATH];

  return pages.map((page) => ({
    url: `${baseUrl}${page || '/'}`,
    lastModified: currentDate,
    changeFrequency: page === '' ? 'weekly' : 'monthly',
    priority: page === '' || page === LEGACY_EN_PATH ? 1.0 : 0.8,
  }));
}
