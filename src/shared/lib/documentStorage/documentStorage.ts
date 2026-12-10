import 'server-only';
import { createReadStream, statSync, type Stats } from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { DOC_SHELVES, type DocShelf, type StoredDocument } from '@/src/shared/config';

/**
 * Хранилище файлов документации на сервере: storage/documents. Папка вне public/ — Next.js её
 * не раздаёт, файлы отдаёт только обработчик /download/… (app/download/[...path]/route.ts).
 * В standalone-сборку папка попадает через outputFileTracingIncludes (next.config.mjs).
 * DOCUMENTS_STORAGE_DIR — другой путь к хранилищу (например, том на сервере).
 * Раскладка: {collection}/{version}/{file}, без версии — {collection}/{file}
 */
const storageRoot = (): string =>
  process.env.DOCUMENTS_STORAGE_DIR || path.join(process.cwd(), 'storage', 'documents');

const MIME_TYPES: Readonly<Record<string, string>> = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
};

export interface ResolvedDownload {
  shelf: DocShelf;
  document: StoredDocument;
}

/** Версия из адреса: «0.2» или без точки — «02» */
const matchesVersion = (shelf: DocShelf, requested: string | undefined): boolean => {
  if (requested === undefined || shelf.version === undefined) return requested === shelf.version;
  return requested === shelf.version || requested === shelf.version.replace(/\./g, '');
};

/**
 * Разбирает путь /download/{collection}/{version?}/docs/{file}. Возвращает запись реестра
 * или null — тогда 404. Имя сверяется с реестром целиком, поэтому «../» и чужие файлы не пройдут
 */
export function resolveDownload(segments: readonly string[]): ResolvedDownload | null {
  let collection: string;
  let version: string | undefined;
  let file: string;

  if (segments.length === 3 && segments[1] === 'docs') {
    [collection, , file] = segments;
  } else if (segments.length === 4 && segments[2] === 'docs') {
    [collection, version, , file] = segments;
  } else {
    return null;
  }

  for (const shelf of DOC_SHELVES) {
    if (shelf.collection !== collection || !matchesVersion(shelf, version)) continue;
    const document = shelf.documents.find((entry) => entry.file === file);
    if (document) return { shelf, document };
  }
  return null;
}

/** Поиск по прежнему API: /api/documents/{folder}/downloadDocument?version=&document= */
export function resolveLegacyDownload(collection: string, version: string | undefined, name: string): ResolvedDownload | null {
  for (const shelf of DOC_SHELVES) {
    if (shelf.collection !== collection || !matchesVersion(shelf, version)) continue;
    const document = shelf.documents.find((entry) => entry.file === name || entry.legacyNames?.includes(name));
    if (document) return { shelf, document };
  }
  return null;
}

export const storedFileMime = (document: StoredDocument): string =>
  MIME_TYPES[document.file.slice(document.file.lastIndexOf('.') + 1).toLowerCase()] ?? 'application/octet-stream';

function statFile(filePath: string): Stats | null {
  try {
    const stats = statSync(filePath);
    return stats.isFile() ? stats : null;
  } catch {
    return null;
  }
}

/** Поток файла для ответа; null — файла нет в хранилище */
export function openStoredFile({ shelf, document }: ResolvedDownload): { stream: ReadableStream<Uint8Array>; size: number } | null {
  const filePath = path.join(storageRoot(), shelf.collection, shelf.version ?? '', document.file);
  const stats = statFile(filePath);
  if (!stats) return null;
  const stream = Readable.toWeb(createReadStream(filePath)) as ReadableStream<Uint8Array>;
  return { stream, size: stats.size };
}
