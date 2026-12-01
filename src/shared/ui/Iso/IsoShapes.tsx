import { memo, type CSSProperties, type ReactNode } from 'react';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import {
  extrude,
  flat,
  ISO_CX,
  ISO_SY,
  onFace,
  plate,
  prism,
  project,
  round2,
  toPath,
  wall,
  type Vec2,
  type Vec3,
} from '@/src/shared/lib/iso';
import cls from './Iso.module.scss';

export type IsoTone =
  | 'paper'
  | 'brand'
  | 'navy'
  | 'signal'
  | 'signalSoft'
  | 'glass'
  | 'lit'
  | 'asphalt'
  | 'grass'
  | 'mark'
  | 'ok'
  | 'warn'
  | 'alert'
  | 'ink'
  | 'screen'
  | 'ghost';

const TONE_CLASS: Record<IsoTone, string> = {
  paper: cls.tonePaper,
  brand: cls.toneBrand,
  navy: cls.toneNavy,
  signal: cls.toneSignal,
  signalSoft: cls.toneSignalSoft,
  glass: cls.toneGlass,
  lit: cls.toneLit,
  asphalt: cls.toneAsphalt,
  grass: cls.toneGrass,
  mark: cls.toneMark,
  ok: cls.toneOk,
  warn: cls.toneWarn,
  alert: cls.toneAlert,
  ink: cls.toneInk,
  screen: cls.toneScreen,
  ghost: cls.toneGhost,
};

export type InkWeight = 'none' | 'hair' | 'normal' | 'bold';

const inkClass = (weight: InkWeight, dashed?: boolean): string =>
  classNames(cls.ink, {
    [cls.inkHair]: weight === 'hair',
    [cls.inkBold]: weight === 'bold',
    [cls.dashed]: dashed,
  });

// ===================
// Призма
// ===================

export interface PrismProps {
  x: number;
  y: number;
  z?: number;
  w: number;
  d: number;
  h: number;
  r?: number;
  tone?: IsoTone;
  ink?: InkWeight;
  dashed?: boolean;
  /** Штриховка правой (теневой) грани */
  hatch?: boolean;
  className?: string;
  children?: ReactNode;
}

/** Параллелепипед со скруглёнными углами: базовый «кирпич» всей сцены */
function PrismBase({
  x,
  y,
  z = 0,
  w,
  d,
  h,
  r = 0,
  tone = 'paper',
  ink = 'normal',
  dashed,
  hatch = true,
  className,
  children,
}: PrismProps) {
  const g = prism({ x, y, z, w, d, h, r });
  const inkCls = inkClass(ink, dashed);

  return (
    <g className={classNames(cls.body, TONE_CLASS[tone], className)}>
      <path className={cls.right} d={g.right} />
      {hatch && <path className={cls.hatch} d={g.right} />}
      <path className={cls.left} d={g.left} />
      <path className={cls.top} d={g.top} />
      {ink !== 'none' && <path className={inkCls} d={`${g.rim}${g.base}${g.edges}`} />}
      {children}
    </g>
  );
}

// ===================
// Плоская плашка
// ===================

export interface PlateProps {
  x: number;
  y: number;
  z?: number;
  w: number;
  d: number;
  r?: number;
  tone?: IsoTone;
  ink?: InkWeight;
  dashed?: boolean;
  className?: string;
}

function PlateBase({ x, y, z = 0, w, d, r = 0, tone = 'paper', ink = 'normal', dashed, className }: PlateProps) {
  const path = plate({ x, y, z, w, d, r });
  return (
    <g className={classNames(cls.body, TONE_CLASS[tone], className)}>
      <path className={cls.top} d={path} />
      {ink !== 'none' && <path className={inkClass(ink, dashed)} d={path} />}
    </g>
  );
}

// ===================
// Вытянутый многоугольник
// ===================

export interface ExtrudeProps {
  points: readonly Vec2[];
  z?: number;
  h: number;
  tone?: IsoTone;
  ink?: InkWeight;
  dashed?: boolean;
  hatch?: boolean;
  className?: string;
}

function ExtrudeBase({ points, z = 0, h, tone = 'paper', ink = 'normal', dashed, hatch = true, className }: ExtrudeProps) {
  const g = extrude(points, z, h);
  const inkCls = inkClass(ink, dashed);
  return (
    <g className={classNames(cls.body, TONE_CLASS[tone], className)}>
      {g.sides.map((side, index) => (
        <g key={index}>
          <path className={side.facing === 'left' ? cls.left : cls.right} d={side.d} />
          {hatch && side.facing === 'right' && <path className={cls.hatch} d={side.d} />}
          {ink !== 'none' && <path className={inkCls} d={side.d} />}
        </g>
      ))}
      <path className={cls.top} d={g.top} />
      {ink !== 'none' && <path className={inkCls} d={g.rim} />}
    </g>
  );
}

// ===================
// Вертикальная стенка и плоский многоугольник
// ===================

export interface WallProps {
  from: Vec2;
  to: Vec2;
  z?: number;
  h: number;
  tone?: IsoTone;
  /** Какую переменную заливки брать: стенка вдоль x видна как «левая» грань */
  face?: 'left' | 'right' | 'top';
  ink?: InkWeight;
  dashed?: boolean;
  className?: string;
}

function WallBase({ from, to, z = 0, h, tone = 'paper', face = 'left', ink = 'normal', dashed, className }: WallProps) {
  const d = wall(from, to, z, h);
  const faceCls = face === 'left' ? cls.left : face === 'right' ? cls.right : cls.top;
  return (
    <g className={classNames(cls.body, TONE_CLASS[tone], className)}>
      <path className={faceCls} d={d} />
      {ink !== 'none' && <path className={inkClass(ink, dashed)} d={d} />}
    </g>
  );
}

export interface FlatProps {
  points: readonly Vec2[];
  z?: number;
  tone?: IsoTone;
  ink?: InkWeight;
  dashed?: boolean;
  className?: string;
}

function FlatBase({ points, z = 0, tone = 'paper', ink = 'normal', dashed, className }: FlatProps) {
  const d = flat(points, z);
  return (
    <g className={classNames(cls.body, TONE_CLASS[tone], className)}>
      <path className={cls.top} d={d} />
      {ink !== 'none' && <path className={inkClass(ink, dashed)} d={d} />}
    </g>
  );
}

export interface PanelProps {
  /** Произвольный плоский многоугольник в мире (кили, скаты кровли, щиты) */
  points: readonly Vec3[];
  tone?: IsoTone;
  face?: 'left' | 'right' | 'top';
  ink?: InkWeight;
  dashed?: boolean;
  hatch?: boolean;
  className?: string;
}

function PanelBase({ points, tone = 'paper', face = 'left', ink = 'normal', dashed, hatch, className }: PanelProps) {
  const d = toPath(points.map((p) => project(p[0], p[1], p[2])));
  const faceCls = face === 'left' ? cls.left : face === 'right' ? cls.right : cls.top;
  return (
    <g className={classNames(cls.body, TONE_CLASS[tone], className)}>
      <path className={faceCls} d={d} />
      {hatch && <path className={cls.hatch} d={d} />}
      {ink !== 'none' && <path className={inkClass(ink, dashed)} d={d} />}
    </g>
  );
}

// ===================
// Линия в мире
// ===================

export interface IsoLineProps {
  points: readonly Vec3[];
  ink?: InkWeight;
  dashed?: boolean;
  className?: string;
}

function IsoLineBase({ points, ink = 'normal', dashed, className }: IsoLineProps) {
  const d = points.map((p, i) => {
    const [px, py] = project(p[0], p[1], p[2]);
    return `${i === 0 ? 'M' : 'L'}${round2(px)} ${round2(py)}`;
  });
  return <path className={classNames(inkClass(ink, dashed), className)} d={d.join('')} />;
}

// ===================
// Эллипс на плоскости (изо-окружность)
// ===================

export interface IsoCircleProps {
  at: Vec3;
  r: number;
  className?: string;
}

/** Окружность радиуса r в горизонтальной плоскости → эллипс на экране */
export function isoEllipse(r: number): { rx: number; ry: number } {
  return { rx: round2(r * Math.SQRT2 * ISO_CX), ry: round2(r * Math.SQRT2 * ISO_SY) };
}

export function IsoCircle({ at, r, className }: IsoCircleProps) {
  const [cx, cy] = project(at[0], at[1], at[2]);
  const { rx, ry } = isoEllipse(r);
  return <ellipse className={className} cx={round2(cx)} cy={round2(cy)} rx={rx} ry={ry} />;
}

// ===================
// Подписи
// ===================

export interface IsoLabelProps {
  /** Точка на грани (мир), от которой начинается текст */
  at: Vec3;
  face: 'left' | 'right' | 'top';
  children: ReactNode;
  size?: number;
  anchor?: 'start' | 'middle' | 'end';
  /** На чём нанесена подпись: 'glass' — на стеклянной ленте (контрастный цвет в обеих темах) */
  surface?: 'body' | 'glass';
  className?: string;
}

/** Текст, «нанесённый» на грань объекта */
function IsoLabelBase({ at, face, children, size, anchor = 'start', surface = 'body', className }: IsoLabelProps) {
  const point = project(at[0], at[1], at[2]);
  return (
    <text
      className={classNames(cls.label, { [cls.labelGlass]: surface === 'glass' }, className)}
      transform={onFace[face](point)}
      textAnchor={anchor}
      style={size ? ({ '--label-size': `${size}px` } as CSSProperties) : undefined}
    >
      {children}
    </text>
  );
}

export interface IsoTagProps {
  at: Vec3;
  children: string;
  tone?: 'paper' | 'signal' | 'brand';
  /** Смещение бирки вверх в экранных пикселях */
  lift?: number;
  className?: string;
}

const TAG_CHAR_W = 7.6;
const TAG_PAD_X = 9;
const TAG_H = 24;

/** Экранная бирка на «ножке» — читается при любом ракурсе */
function IsoTagBase({ at, children, tone = 'paper', lift = 18, className }: IsoTagProps) {
  const [px, py] = project(at[0], at[1], at[2]);
  const width = children.length * TAG_CHAR_W + TAG_PAD_X * 2;
  const top = py - lift - TAG_H;
  // Бирка масштабируется обратно зуму камеры (--zoom) вокруг точки привязки:
  // на экране она всегда одного размера, как подпись на карте
  const origin = { '--ox': `${round2(px)}px`, '--oy': `${round2(py)}px` } as CSSProperties;
  return (
    <g
      className={classNames(cls.tag, { [cls.tagSignal]: tone === 'signal', [cls.tagBrand]: tone === 'brand' }, className)}
      style={origin}
    >
      <path className={cls.ink} d={`M${round2(px)} ${round2(py)}V${round2(top + TAG_H)}`} />
      <rect className={cls.tagBox} x={round2(px - width / 2)} y={round2(top)} width={round2(width)} height={TAG_H} rx={TAG_H / 2} />
      <text className={cls.tagText} x={round2(px)} y={round2(top + TAG_H / 2 + 4.5)} textAnchor="middle">
        {children}
      </text>
    </g>
  );
}

// ===================
// Группа с состоянием фокуса
// ===================

export interface IsoGroupProps {
  dim?: boolean;
  /** Прозрачный контур вместо заливки — объект не заслоняет то, что за ним */
  ghost?: boolean;
  className?: string;
  children: ReactNode;
}

export function IsoGroup({ dim, ghost, className, children }: IsoGroupProps) {
  return <g className={classNames({ [cls.dim]: dim, [cls.ghost]: ghost }, className)}>{children}</g>;
}

export const Prism = memo(PrismBase);

export const Plate = memo(PlateBase);

export const Extrude = memo(ExtrudeBase);

export const Wall = memo(WallBase);

export const Flat = memo(FlatBase);

export const Panel = memo(PanelBase);

export const IsoLine = memo(IsoLineBase);

export const IsoLabel = memo(IsoLabelBase);

export const IsoTag = memo(IsoTagBase);
