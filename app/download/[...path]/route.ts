import { openStoredFile, resolveDownload, storedFileMime } from '@/src/shared/lib/documentStorage';

/**
 * Скачивание документации: /download/{collection}/{version}/docs/{file}
 * (без версии — /download/{collection}/docs/{file}). Отдаёт только файлы из реестра
 * DOC_SHELVES; всё остальное, в том числе прямые пути к файлам, — 404.
 */
export const dynamic = 'force-dynamic';

interface RouteContext {
  params: Promise<{ path: string[] }>;
}

const notFound = () =>
  new Response('Not found', {
    status: 404,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
  });

/** filename — запасное имя латиницей, filename* — русское имя (RFC 6266 / 5987) */
const contentDisposition = (fallback: string, name: string) =>
  `attachment; filename="${fallback.replace(/["\\]/g, '_')}"; filename*=UTF-8''${encodeURIComponent(name)}`;

export async function GET(_request: Request, { params }: RouteContext) {
  const { path } = await params;
  const target = resolveDownload(path);
  if (!target) return notFound();

  const file = openStoredFile(target);
  if (!file) {
    console.error(`[download] file is missing in storage: ${target.shelf.collection}/${target.shelf.version ?? ''}/${target.document.file}`);
    return notFound();
  }

  return new Response(file.stream, {
    headers: {
      'Content-Type': storedFileMime(target.document),
      'Content-Length': String(file.size),
      'Content-Disposition': contentDisposition(target.document.file, target.document.saveAs),
      // Сайт пока закрыт паролем — общие кэши файлы не хранят
      'Cache-Control': 'private, max-age=3600',
      'X-Robots-Tag': 'noindex',
    },
  });
}
