import { MetadataRoute } from 'next';
import { DOC_SYSTEMS, docsPath } from '@/src/shared/config';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://gopdp.ru';
  const locales = ['ru', 'en'];
  const currentDate = new Date();

  // Static pages
  const staticPages = [
    '',
    '/privacy_policy',
    '/personal_data_consent',
    docsPath(),
    ...DOC_SYSTEMS.map((slug) => docsPath(slug)),
  ];

  const sitemapEntries: MetadataRoute.Sitemap = [];

  // Generate entries for each locale
  for (const locale of locales) {
    for (const page of staticPages) {
      sitemapEntries.push({
        url: `${baseUrl}/${locale}${page}`,
        lastModified: currentDate,
        changeFrequency: page === '' ? 'weekly' : 'monthly',
        priority: page === '' ? 1.0 : 0.8,
      });
    }
  }

  return sitemapEntries;
}
