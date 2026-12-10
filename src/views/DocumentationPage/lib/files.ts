import {
  documentFormat,
  downloadPath,
  findDocShelf,
  latestDocVersion,
  type DocShelf,
  type DocSystemSlug,
} from '@/src/shared/config';

export interface DocDownload {
  href: string;
  saveAs: string;
  /** DOCX, PDF, XLSX */
  format: string;
}

/** Файл документа из полки хранилища по id записи контента */
export function findDownload(shelf: DocShelf | undefined, id: string): DocDownload | undefined {
  const stored = shelf?.documents.find((entry) => entry.id === id);
  if (!shelf || !stored) return undefined;
  return { href: downloadPath(shelf, stored), saveAs: stored.saveAs, format: documentFormat(stored) };
}

/** Форматы файлов полки через запятую: «DOCX», «PDF, XLSX» */
export const shelfFormats = (shelves: readonly DocShelf[]): string =>
  Array.from(new Set(shelves.flatMap((shelf) => shelf.documents.map(documentFormat)))).join(', ');

/** Полка версии системы; без версии — актуальная (у систем без версий — единственная) */
export const systemShelf = (slug: DocSystemSlug, version?: string): DocShelf | undefined =>
  findDocShelf(slug, version ?? latestDocVersion(slug));

/** Число документов актуальной версии — для вкладок, карточек и счётчиков */
export const latestDocCount = (slug: DocSystemSlug): number => systemShelf(slug)?.documents.length ?? 0;
