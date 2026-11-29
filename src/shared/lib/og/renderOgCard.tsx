import { ImageResponse } from 'next/og';
import mark from '@/src/shared/assets/brand/mark.json';
import { prism, toPath, project, type PrismSpec } from '@/src/shared/lib/iso';

export const OG_SIZE = { width: 1200, height: 630 } as const;

const PAPER = '#F7F7F7';
const INK = '#131313';
const MUTED = '#6B7780';
const SIGNAL = '#FFAC02';
const NAVY = '#131313';

// Плашка со знаком, как в фавиконке: знак по центру квадрата
const [MX, MY, MW, MH] = mark.viewBox;
const MARK_TILE = MH * 1.68;
const OG_MARK = { x: MX + MW / 2 - MARK_TILE / 2, y: MY + MH / 2 - MARK_TILE / 2, size: MARK_TILE } as const;

interface Block extends PrismSpec {
  top: string;
  left: string;
  right: string;
}

// Мини-аэропорт для превью: терминал, КДП, дата-хаб, самолёт-силуэт
const BLOCKS: Block[] = [
  { x: 0, y: 0, w: 300, d: 60, h: 34, r: 3, top: '#FFFFFF', left: '#E8EBED', right: '#D3D9DD' },
  { x: -90, y: 10, w: 60, d: 50, h: 30, r: 3, top: '#FFE3A3', left: '#FFBE38', right: '#E07500' },
  { x: 330, y: 10, w: 18, d: 18, h: 90, r: 8, top: '#FFFFFF', left: '#E8EBED', right: '#D3D9DD' },
  { x: 322, y: 2, w: 34, d: 34, z: 90, h: 14, r: 12, top: '#C3D0D8', left: '#C3D0D8', right: '#C3D0D8' },
  { x: 120, y: 90, w: 10, d: 90, z: 4, h: 10, r: 5, top: '#FFFFFF', left: '#E8EBED', right: '#D3D9DD' },
];

const WING = toPath(
  (
    [
      [131, 130],
      [176, 112],
      [176, 104],
      [131, 118],
      [119, 118],
      [74, 104],
      [74, 112],
      [119, 130],
    ] as const
  ).map(([x, y]) => project(x, y, 9)),
);

const APRON = toPath(
  (
    [
      [-120, 70],
      [420, 70],
      [420, 220],
      [-120, 220],
    ] as const
  ).map(([x, y]) => project(x, y, 0)),
);

function Illustration() {
  return (
    <svg width="620" height="420" viewBox="-260 -150 620 420">
      <path d={APRON} fill="#DADEE1" stroke={INK} strokeWidth={1.4} />
      {BLOCKS.map((b, i) => {
        const g = prism(b);
        return (
          <g key={i}>
            <path d={g.right} fill={b.right} />
            <path d={g.left} fill={b.left} />
            <path d={g.top} fill={b.top} />
            <path d={`${g.rim}${g.base}${g.edges}`} fill="none" stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />
          </g>
        );
      })}
      <path d={WING} fill="#FFFFFF" stroke={INK} strokeWidth={1.4} />
      <circle cx={project(339, 19, 118)[0]} cy={project(339, 19, 118)[1]} r={5} fill={SIGNAL} />
    </svg>
  );
}

/** Карточка превью для соцсетей (Open Graph / Twitter) в стилистике сцены */
export function renderOgCard(locale: string): ImageResponse {
  const isRu = locale === 'ru';
  const name = isRu ? 'Код открытия' : 'Kod Otkrytiya';
  const kicker = isRu ? 'ИТ-компания поддержки аэропорта Шереметьево' : 'IT company supporting Sheremetyevo Airport';
  const title = isRu ? 'Код, на котором работает аэропорт' : 'The code that runs the airport';
  const tags = isRu ? 'AODB · RMS · Coreon · ГИС · РОСА · Копаркинг' : 'AODB · RMS · Coreon · GIS · ROSA · Coparking';

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          backgroundColor: PAPER,
          padding: '56px 64px',
          position: 'relative',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: '560px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <svg width="44" height="44" viewBox={`${OG_MARK.x} ${OG_MARK.y} ${OG_MARK.size} ${OG_MARK.size}`}>
              <rect x={OG_MARK.x} y={OG_MARK.y} width={OG_MARK.size} height={OG_MARK.size} rx={OG_MARK.size * 0.24} fill={INK} />
              <path d={mark.outer} fill={SIGNAL} />
              <path d={mark.inner} fill={PAPER} />
            </svg>
            <span style={{ fontSize: '30px', fontWeight: 700, color: INK, letterSpacing: '-0.02em' }}>{name}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <span style={{ fontSize: '18px', color: MUTED, letterSpacing: '0.08em', textTransform: 'uppercase' }}>{kicker}</span>
            <span style={{ fontSize: '64px', fontWeight: 700, color: INK, lineHeight: 1, letterSpacing: '-0.04em' }}>{title}</span>
          </div>
          <span style={{ fontSize: '20px', color: NAVY }}>{tags}</span>
        </div>
        <div style={{ display: 'flex', position: 'absolute', right: '24px', top: '110px' }}>
          <Illustration />
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
