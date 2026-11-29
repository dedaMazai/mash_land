import { ImageResponse } from 'next/og';

export const runtime = 'edge';

export const alt = 'Код открытия — веб-платформы, мобильные приложения и ИИ-решения';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;

  const isRussian = locale === 'ru';

  const subtitle = isRussian
    ? 'Веб-платформы · Мобильные приложения · ИИ'
    : 'Web platforms · Mobile apps · AI';

  const tagline = isRussian
    ? 'Делаем продукты, которые считают деньги. Ваши.'
    : 'We build products that count money. Yours.';

  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#0B0B0C',
          padding: '64px 72px',
        }}
      >
        {/* Top meta row */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid #242427',
            paddingBottom: '20px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
            }}
          >
            <span
              style={{
                fontSize: '40px',
                fontWeight: 700,
                color: '#EDEDE8',
                letterSpacing: '-0.02em',
              }}
            >
              GAIN
            </span>
            <span
              style={{
                fontSize: '40px',
                fontWeight: 700,
                color: '#D4FF3F',
                letterSpacing: '-0.02em',
              }}
            >
              AD
            </span>
          </div>
          <span
            style={{
              fontSize: '20px',
              color: '#78787D',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            {subtitle}
          </span>
        </div>

        {/* Tagline — editorial oversized */}
        <div
          style={{
            fontSize: '76px',
            fontWeight: 700,
            color: '#EDEDE8',
            letterSpacing: '-0.03em',
            lineHeight: 1.05,
            maxWidth: '1000px',
          }}
        >
          {tagline}
        </div>

        {/* Bottom row: lime bar + URL */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              width: '180px',
              height: '8px',
              background: '#D4FF3F',
            }}
          />
          <span
            style={{
              fontSize: '22px',
              fontWeight: 500,
              color: '#78787D',
              letterSpacing: '0.08em',
            }}
          >
            example.com
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
