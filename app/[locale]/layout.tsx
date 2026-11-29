import { CONTACTS } from '@/src/shared/config';
import './globals.css';
import type { Metadata } from 'next';
import { Inter_Tight, Inter, JetBrains_Mono } from 'next/font/google';
import { ThemeProvider } from '@/src/app/providers/theme-provider';
import { SmoothScrollProvider } from '@/src/app/providers/smooth-scroll-provider';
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

// Heading font - Inter Tight (Cyrillic-capable editorial cut)
const interTight = Inter_Tight({
  subsets: ['latin', 'cyrillic'],
  weight: ['500', '600', '700'],
  variable: '--font-heading',
  display: 'swap',
});

// Body font - Inter
const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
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
      template: `%s | ${messages.metadata.siteName || 'Код открытия'}`,
    },
    description: messages.metadata.description,
    keywords: messages.metadata.keywords,
    authors: [{ name: messages.metadata.author }],
    creator: messages.metadata.author,
    publisher: messages.metadata.siteName || 'Код открытия',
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
        { url: '/favicon.svg', type: 'image/svg+xml' },
        { url: '/favicon.png', sizes: '32x32', type: 'image/png' },
        { url: '/favicon.ico', sizes: '32x32', type: 'image/x-icon' },
      ],
      shortcut: '/favicon.ico',
      apple: [
        { url: '/favicon.png', sizes: '32x32', type: 'image/png' },
      ],
    },
    manifest: '/manifest.json',
    openGraph: {
      title: messages.metadata.openGraph?.title || messages.metadata.title,
      description: messages.metadata.openGraph?.description || messages.metadata.description,
      url: baseUrl,
      siteName: messages.metadata.openGraph?.siteName || messages.metadata.siteName || 'Код открытия',
      images: {
        url: ogImageUrl,
        width: 1200,
        height: 630,
        alt: messages.metadata.openGraph?.imageAlt || 'Код открытия',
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
        alt: messages.metadata.twitter?.title || 'Код открытия',
      },
    },
    verification: {
      google: process.env.GOOGLE_VERIFICATION_CODE,
      yandex: process.env.YANDEX_VERIFICATION_CODE,
    },
    category: 'technology',
    classification: 'Airport Software Development',
    other: {
      'apple-mobile-web-app-capable': 'yes',
      'apple-mobile-web-app-status-bar-style': 'black-translucent',
      'apple-mobile-web-app-title': messages.metadata.siteName || 'Код открытия',
      'mobile-web-app-capable': 'yes',
      'msapplication-TileColor': '#0B0B0C',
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

  // Structured data for SEO - Organization schema
  const organizationData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": messages.metadata.structuredData?.name || "Код открытия",
    "description": messages.metadata.description,
    "url": baseUrl,
    "logo": `${baseUrl}/logo.png`,
    "sameAs": [
      CONTACTS.telegramChannel,
      CONTACTS.vk,
    ],
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": CONTACTS.phone,
      "contactType": "customer service",
      "availableLanguage": ["Russian", "English"]
    },
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Moscow",
      "addressCountry": "RU"
    }
  };

  // Website schema
  const websiteData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": messages.metadata.structuredData?.name || "Код открытия",
    "url": baseUrl,
    "inLanguage": locale === 'ru' ? 'ru-RU' : 'en-US'
  };

  // Service schema
  const serviceData = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "name": messages.metadata.structuredData?.name || "Код открытия",
    "description": messages.metadata.description,
    "url": baseUrl,
    "priceRange": "$$",
    "serviceType": [
      "Airport Software Development",
      "Aviation IT Systems",
      "System Integration"
    ],
    "areaServed": {
      "@type": "Country",
      "name": "Russia"
    }
  };

  // BreadcrumbList Schema - helps with navigation in search results
  const breadcrumbData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": locale === 'ru' ? "Главная" : "Home",
        "item": baseUrl
      }
    ]
  };

  // LocalBusiness Schema - important for Yandex and local SEO
  const localBusinessData = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${baseUrl}/#localbusiness`,
    "name": "Код открытия",
    "alternateName": "Kod Otkrytiya",
    "description": messages.metadata.description,
    "url": baseUrl,
    "logo": `${baseUrl}/favicon.png`,
    "image": `${baseUrl}/og-image.png`,
    "telephone": CONTACTS.phone,
    "email": CONTACTS.email,
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Москва",
      "addressRegion": "Московская область",
      "addressCountry": "RU"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": 55.7558,
      "longitude": 37.6173
    },
    "openingHoursSpecification": [
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        "opens": "10:00",
        "closes": "19:00"
      }
    ],
    "priceRange": "$$",
    "paymentAccepted": ["Cash", "Credit Card", "Bank Transfer"],
    "currenciesAccepted": "RUB",
    "areaServed": {
      "@type": "Country",
      "name": "Russia"
    },
    "sameAs": [
      CONTACTS.telegramChannel,
      CONTACTS.vk,
    ]
  };

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${interTight.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon.png" />
        <link rel="icon" type="image/x-icon" href="/favicon.ico" />
        <meta name="theme-color" content="#F6F6F3" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#0B0B0C" media="(prefers-color-scheme: dark)" />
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
          dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceData) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbData) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessData) }}
        />
      </head>
      <body className={classNames(inter.className, cls.body)}>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            storageKey="theme"
            disableTransitionOnChange={false}
          >
            <a href="#main-content" className="skip-to-content">
              {messages.a11y.skipLink}
            </a>
            <SmoothScrollProvider>
              <ScrollToTop />
              <Header />
              <main id="main-content" tabIndex={-1}>
                {children}
              </main>
              <Footer />
              <CookieConsent />
            </SmoothScrollProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
