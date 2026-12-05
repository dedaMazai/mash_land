import { ImageResponse } from 'next/og';
import mark from '@/src/shared/assets/brand/mark.json';
import { prism, toPath, project, type PrismSpec } from '@/src/shared/lib/iso';

export const OG_SIZE = { width: 1200, height: 630 } as const;

const PAPER = '#000000';
const INK = '#F5F5F7';
const MUTED = '#A1A1A6';
const LINE = '#8E8E94';
const OK = '#45C46E';
const WORK = '#FFB547';
const ALERT = '#FF5A4E';

const [MX, MY, MW, MH] = mark.viewBox;

interface Block extends PrismSpec {
  top: string;
  left: string;
  right: string;
}

const FACE = { top: '#1C1C1E', left: '#141415', right: '#0E0E0F' } as const;
const FLOOR_H = 22;

// Мини-стройка: готовая секция, каркас корпуса по этажам, бытовка
const BLOCKS: Block[] = [
  { x: 0, y: 0, w: 120, d: 90, h: FLOOR_H * 6, ...FACE },
  ...[0, 1, 2, 3].map((i) => ({ x: 170, y: 0, z: i * FLOOR_H, w: 120, d: 90, h: 4, ...FACE })),
  { x: 330, y: 120, w: 70, d: 34, h: 26, ...FACE },
];

// Статусы этажей каркаса: принято, принято, в работе, дефект
const FLOOR_STATUS = [OK, OK, WORK, ALERT];

const GROUND = toPath(
  (
    [
      [-60, -40],
      [460, -40],
      [460, 200],
      [-60, 200],
    ] as const
  ).map(([x, y]) => project(x, y, 0)),
);

const CRANE_MAST = toPath([project(300, 120, 0), project(300, 120, 200)], false);
const CRANE_JIB = toPath([project(220, 120, 200), project(420, 120, 200)], false);

function Illustration() {
  return (
    <svg width="620" height="460" viewBox="-200 -260 620 460">
      <path d={GROUND} fill="#0B0B0C" stroke={LINE} strokeWidth={1.2} />
      {BLOCKS.map((b, i) => {
        const g = prism(b);
        return (
          <g key={i}>
            <path d={g.right} fill={b.right} />
            <path d={g.left} fill={b.left} />
            <path d={g.top} fill={b.top} />
            <path d={`${g.rim}${g.base}${g.edges}`} fill="none" stroke={LINE} strokeWidth={1.2} strokeLinejoin="round" />
          </g>
        );
      })}
      {FLOOR_STATUS.map((color, i) => {
        const [x, y] = project(230, 45, i * FLOOR_H + 4);
        return <circle key={color + i} cx={x} cy={y} r={5} fill={color} />;
      })}
      <path d={CRANE_MAST} stroke={INK} strokeWidth={2} fill="none" />
      <path d={CRANE_JIB} stroke={INK} strokeWidth={2} fill="none" />
    </svg>
  );
}

/** Карточка превью для соцсетей (Open Graph / Twitter): монохром gopdp и стройплощадка */
export function renderOgCard(locale: string): ImageResponse {
  const isRu = locale === 'ru';
  const kicker = 'Pioneer Digital Platform';
  const title = isRu ? 'Сквозной контроль и управление проектом' : 'End-to-end control of the construction project';
  const tags = isRu
    ? 'Тендеры · Стройконтроль · Приёмки · Сделки · Мобильное приложение'
    : 'Tenders · Construction control · Acceptance · Deals · Mobile app';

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
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: '600px' }}>
          <svg width="142" height="32" viewBox={`${MX} ${MY} ${MW} ${MH}`} fill={INK}>
            {mark.letters.map((d) => (
              <path key={d.slice(0, 16)} d={d} />
            ))}
          </svg>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <span style={{ fontSize: '18px', color: MUTED, letterSpacing: '0.14em', textTransform: 'uppercase' }}>{kicker}</span>
            <span style={{ fontSize: '62px', fontWeight: 600, color: INK, lineHeight: 1.02, letterSpacing: '-0.045em' }}>{title}</span>
          </div>
          <span style={{ fontSize: '20px', color: MUTED }}>{tags}</span>
        </div>
        <div style={{ display: 'flex', position: 'absolute', right: '0px', top: '120px' }}>
          <Illustration />
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
