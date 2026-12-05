import { CONTACTS, OPERATOR } from '@/src/shared/config';
import './globals.css';
import type { Metadata } from 'next';
import { Golos_Text, JetBrains_Mono } from 'next/font/google';
import { ThemeProvider } from '@/src/app/providers/theme-provider';
import { Header } from '@/src/widgets/Header';
import { Footer } from '@/src/widgets/Footer';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider } from 'next-intl';
import { routing } from '@/i18n/routing';
import { setRequestLocale } from 'next-intl/server';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import { getBaseUrl } from '@/src/shared/lib/utils';
import { ScrollToTop } from '@/src/shared/lib/ScrollToTop';
import { CookieConsent } from '@/src/shared/ui/CookieConsent';
import cls from './style.module.scss';

// Golos Text — фирменный шрифт PDP (сайт и презентации): и заголовки, и текст
const golos = Golos_Text({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});

// Mono font - JetBrains Mono (section numbers, labels, tickers)
const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;

  let messages;
  try {
    messages = (await import(`../../i18n/locales/${locale}.json`)).default;
  } catch {
    notFound();
  }

  const baseUrl = getBaseUrl();
  const ogImageUrl = `${baseUrl}/${locale}/opengraph-image`;

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: messages.metadata.title,
      template: `%s | ${messages.metadata.siteName || 'PDP'}`,
    },
    description: messages.metadata.description,
    keywords: messages.metadata.keywords,
    authors: [{ name: messages.metadata.author }],
    creator: messages.metadata.author,
    publisher: messages.metadata.siteName || 'PDP',
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    alternates: {
      canonical: `${baseUrl}/${locale}`,
      languages: {
        'en': `${baseUrl}/en`,
        'ru': `${baseUrl}/ru`,
      },
    },
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: '16x16 32x32 48x48', type: 'image/x-icon' },
        { url: '/favicon.svg', type: 'image/svg+xml' },
        { url: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
      ],
      shortcut: '/favicon.ico',
      apple: [
        { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
      ],
    },
    manifest: '/manifest.json',
    openGraph: {
      title: messages.metadata.openGraph?.title || messages.metadata.title,
      description: messages.metadata.openGraph?.description || messages.metadata.description,
      url: baseUrl,
      siteName: messages.metadata.openGraph?.siteName || messages.metadata.siteName || 'PDP',
      images: {
        url: ogImageUrl,
        width: 1200,
        height: 630,
        alt: messages.metadata.openGraph?.imageAlt || 'PDP',
        type: 'image/png',
      },
      locale: locale === 'ru' ? 'ru_RU' : 'en_US',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: messages.metadata.twitter?.title || messages.metadata.title,
      description: messages.metadata.twitter?.description || messages.metadata.description,
      images: {
        url: `${baseUrl}/${locale}/twitter-image`,
        width: 1200,
        height: 630,
        alt: messages.metadata.twitter?.title || 'PDP',
      },
    },
    verification: {
      google: process.env.GOOGLE_VERIFICATION_CODE,
      yandex: process.env.YANDEX_VERIFICATION_CODE,
    },
    category: 'technology',
    classification: 'Construction Management Software',
    other: {
      'apple-mobile-web-app-capable': 'yes',
      'apple-mobile-web-app-status-bar-style': 'black-translucent',
      'apple-mobile-web-app-title': messages.metadata.siteName || 'PDP',
      'mobile-web-app-capable': 'yes',
      'msapplication-TileColor': '#000000',
      'msapplication-config': '/browserconfig.xml',
      'format-detection': 'telephone=no',
    },
  };
}

export default async function RootLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  let messages;
  try {
    messages = (await import(`../../i18n/locales/${locale}.json`)).default;
  } catch {
    notFound();
  }

  setRequestLocale(locale);

  const baseUrl = getBaseUrl();

  const isRu = locale === 'ru';
  const orgName = messages.metadata.structuredData?.name || 'PDP';
  const sameAs = [CONTACTS.telegramChannel, CONTACTS.vk].filter((link) => link.length > 0);
  const postalAddress = {
    "@type": "PostalAddress",
    "addressLocality": isRu ? "Москва" : "Moscow",
    "addressCountry": "RU",
  };

  // Structured data for SEO — Organization schema
  const organizationData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${baseUrl}/#organization`,
    "name": orgName,
    "legalName": isRu ? OPERATOR.fullNameRu : OPERATOR.fullNameEn,
    "alternateName": "PDP",
    "description": messages.metadata.description,
    "url": baseUrl,
    "logo": `${baseUrl}/icon-512.png`,
    "email": CONTACTS.email,
    ...(OPERATOR.inn ? { "taxID": OPERATOR.inn } : {}),
    ...(sameAs.length > 0 ? { "sameAs": sameAs } : {}),
    "contactPoint": {
      "@type": "ContactPoint",
      ...(CONTACTS.phone ? { "telephone": CONTACTS.phone } : {}),
      "email": CONTACTS.email,
      "contactType": "sales",
      "availableLanguage": ["Russian", "English"]
    },
    "address": postalAddress,
  };

  // Website schema
  const websiteData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": orgName,
    "url": baseUrl,
    "inLanguage": isRu ? 'ru-RU' : 'en-US'
  };

  // Продукт — одна платформа PDP: веб, iOS и Android
  const productsData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "Pioneer Digital Platform (PDP)",
    "description": messages.metadata.description,
    "applicationCategory": "BusinessApplication",
    "applicationSubCategory": isRu ? "Управление строительством" : "Construction management",
    "operatingSystem": "Web, iOS 15+, Android 10+",
    "inLanguage": ["ru", "en"],
    "publisher": { "@id": `${baseUrl}/#organization` },
  };

  // BreadcrumbList Schema - helps with navigation in search results
  const breadcrumbData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": isRu ? "Главная" : "Home",
        "item": baseUrl
      }
    ]
  };

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${golos.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <meta name="theme-color" content="#000000" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationData) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteData) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productsData) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbData) }}
        />
      </head>
      <body className={classNames(golos.className, cls.body)}>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem={false}
            storageKey="theme"
            disableTransitionOnChange={false}
          >
            <a href="#main-content" className="skip-to-content">
              {messages.a11y.skipLink}
            </a>
            <ScrollToTop />
            <Header />
            <main id="main-content" tabIndex={-1}>
              {children}
            </main>
            <Footer />
            <CookieConsent />
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
