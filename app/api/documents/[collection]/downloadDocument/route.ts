import type { NextRequest } from 'next/server';
import { downloadPath } from '@/src/shared/config';
import { resolveLegacyDownload } from '@/src/shared/lib/documentStorage';

/**
 * Прежний API скачивания cd-it.ru: /api/documents/{folder}/downloadDocument?version=0.2&document={file}.
 * Ссылки на него могли сохраниться — переадресуем (301) на новый адрес /download/…
 */
export const dynamic = 'force-dynamic';

/** Папка «main» прежнего сайта — документы о закупках */
const LEGACY_COLLECTIONS: Readonly<Record<string, string>> = { main: 'procurement' };

interface RouteContext {
  params: Promise<{ collection: string }>;
}

export async function GET(request: NextRequest, { params }: RouteContext) {
  const { collection } = await params;
  const name = request.nextUrl.searchParams.get('document');
  const version = request.nextUrl.searchParams.get('version') ?? undefined;
  const target = name ? resolveLegacyDownload(LEGACY_COLLECTIONS[collection] ?? collection, version, name) : null;

  if (!target) {
    return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
  }
  // Относительный адрес: request.url здесь — внутренний хост сервера, а не адрес сайта
  return new Response(null, { status: 301, headers: { Location: downloadPath(target.shelf, target.document) } });
}
