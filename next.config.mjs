import os from 'node:os';
import createNextIntlPlugin from 'next-intl/plugin';

// Зеркало на GitHub Pages: чистая статика без сервера
const isStaticExport = process.env.NEXT_PUBLIC_STATIC_EXPORT === '1';

// Dev-сервер открывают из корпоративной сети по разным адресам этой машины,
// поэтому снимаем блокировку dev-ресурсов для любых хостов. Универсальной маски
// в Next нет: звёздочки сравниваются посегментно ('10.96.183.*' — ровно один
// сегмент), так что генерируем маски на 2–8 сегментов — это все IPv4 и обычные
// доменные имена. Односегментное имя машины (hostname) добавляем отдельно.
const anyDevHosts = Array.from({ length: 7 }, (_, index) => Array(index + 2).fill('*').join('.'));

const serverConfig = {
  output: 'standalone',
  allowedDevOrigins: [...anyDevHosts, os.hostname().toLowerCase()],
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  // Файлы документации (storage/documents) не в public/ — в standalone-сборку их кладём явно
  outputFileTracingIncludes: {
    '/download/[...path]': ['./storage/documents/**/*'],
  },
  // Страницы прежнего сайта, которых больше нет, — постоянная переадресация (301).
  // Проверяются до proxy.ts, поэтому работают и для закрытого паролем сайта.
  // Префикс /ru снимает proxy.ts: здесь правило срабатывало бы и на внутренний rewrite next-intl
  async redirects() {
    return [{ source: '/about', destination: '/#about', statusCode: 301 }];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
        ],
      },
    ];
  },
  sassOptions: {
    includePaths: ['./src/app/styles'],
  },
};

const staticExportConfig = {
  output: 'export',
  // Pages отдаёт ru/index.html только по пути со слэшем на конце
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  sassOptions: serverConfig.sassOptions,
};

const nextConfig = isStaticExport ? staticExportConfig : serverConfig;

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');
export default withNextIntl(nextConfig);