/**
 * Документация к системам: адреса страниц /documents/{slug}.
 * Порядок — порядок карточек и навигации «предыдущая / следующая»
 */
export const DOC_SYSTEMS = ['aos', 'gis', 'coreon', 'rosa'] as const;

export type DocSystemSlug = (typeof DOC_SYSTEMS)[number];

export const DOCS_PATH = '/documents';

export const isDocSystem = (value: string): value is DocSystemSlug =>
  (DOC_SYSTEMS as readonly string[]).includes(value);

export const docsPath = (slug?: DocSystemSlug): string => (slug ? `${DOCS_PATH}/${slug}` : DOCS_PATH);
