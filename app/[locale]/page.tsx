import { getTranslations, setRequestLocale } from 'next-intl/server';
import MainPage from '@/src/views/MainPage/MainPage';

interface Props {
  params: Promise<{ locale: string }>;
}

interface FaqEntry {
  q: string;
  a: string;
}

export default async function Main({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'homeFaq' });
  const faq = t.raw('items') as FaqEntry[];

  // FAQ-разметка совпадает с видимой секцией «Вопросы» на главной
  const faqData = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((entry) => ({
      '@type': 'Question',
      name: entry.q,
      acceptedAnswer: { '@type': 'Answer', text: entry.a },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqData) }}
      />
      <MainPage />
    </>
  );
}
