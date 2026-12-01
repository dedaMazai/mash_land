import createNextIntlPlugin from 'next-intl/plugin';

// Зеркало на GitHub Pages: чистая статика без сервера
const isStaticExport = process.env.NEXT_PUBLIC_STATIC_EXPORT === '1';

const serverConfig = {
  output: 'standalone',
  // next dev по умолчанию отдаёт JS только localhost — открываем для машин из локальной сети
  allowedDevOrigins: ['10.*.*.*', '192.168.*.*'],
  images: {
    formats: ['image/avif', 'image/webp'],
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