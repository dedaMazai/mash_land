import { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ParkingPage } from '@/src/views/ParkingPage';
import { PARKING_PATH } from '@/src/shared/config';
import { pageMetadata } from '@/src/shared/lib/seo';

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'parking.meta' });

  return pageMetadata({
    locale,
    path: PARKING_PATH,
    title: t('title'),
    description: t('description'),
  });
}

export default async function Parking({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <ParkingPage />;
}
