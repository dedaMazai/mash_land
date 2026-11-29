import { OG_SIZE, renderOgCard } from '@/src/shared/lib/og/renderOgCard';

export const runtime = 'edge';

export const alt = 'Код открытия — программное обеспечение для аэропортов';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return renderOgCard(locale);
}
