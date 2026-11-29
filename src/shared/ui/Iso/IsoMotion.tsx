'use client';

import { useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import {
  createRoute,
  createWorldPath,
  project,
  round2,
  sampleRoute,
  sampleWorldPath,
  useTicker,
  type Vec3,
} from '@/src/shared/lib/iso';
import { isoEllipse } from './IsoShapes';
import cls from './Iso.module.scss';

type BeadTone = 'signal' | 'brand' | 'ok' | 'paper';

const BEAD_CLASS: Record<BeadTone, string> = {
  signal: cls.beadSignal,
  brand: cls.beadBrand,
  ok: cls.beadOk,
  paper: cls.beadPaper,
};

// ===================
// Бусины на маршруте
// ===================

export interface BeadsProps {
  route: readonly Vec3[];
  /** Количество бусин на маршруте одновременно */
  count?: number;
  /** Скорость, экранных единиц в секунду */
  speed?: number;
  size?: number;
  tone?: BeadTone;
  active?: boolean;
  /** Показывать пунктир трассы */
  track?: boolean;
  /** Сдвиг фазы (0–1), чтобы соседние потоки не шли в ногу */
  phase?: number;
  closed?: boolean;
  className?: string;
}

/** Поток «пакетов данных» вдоль маршрута — главный приём референса */
export function Beads({
  route,
  count = 3,
  speed = 90,
  size = 3.2,
  tone = 'signal',
  active = true,
  track = true,
  phase = 0,
  closed = false,
  className,
}: BeadsProps) {
  const reduced = useReducedMotion();
  const path = useMemo(() => createRoute(route, closed), [route, closed]);
  const refs = useRef<(SVGCircleElement | null)[]>([]);
  const period = path.total / speed || 1;

  const place = (time: number) => {
    for (let i = 0; i < count; i += 1) {
      const el = refs.current[i];
      if (!el) continue;
      const t = (time / period + phase + i / count) % 1;
      const p = sampleRoute(path, t);
      el.setAttribute('cx', String(round2(p.x)));
      el.setAttribute('cy', String(round2(p.y)));
      // Плавное появление/исчезновение на концах открытого маршрута
      if (!closed) el.style.opacity = String(Math.min(1, t * 8, (1 - t) * 8));
    }
  };

  useTicker((time) => place(time), active && !reduced);

  // Стартовая (и статичная при reduced motion) расстановка
  const initial = Array.from({ length: count }, (_, i) => sampleRoute(path, (phase + i / count + 0.5 / count) % 1));

  return (
    <g className={classNames(cls.beadGroup, { [cls.beadHidden]: !active }, className)} aria-hidden="true">
      {track && <path className={classNames(cls.track, { [cls.trackRun]: active })} d={path.d} />}
      {initial.map((p, i) => (
        <circle
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          className={classNames(cls.bead, BEAD_CLASS[tone])}
          cx={round2(p.x)}
          cy={round2(p.y)}
          r={size}
        />
      ))}
    </g>
  );
}

// ===================
// Пульс-кольцо на земле
// ===================

export interface PulseProps {
  at: Vec3;
  r?: number;
  tone?: 'signal' | 'brand' | 'ok' | 'alert';
  active?: boolean;
  period?: number;
  delay?: number;
  /** Колец одновременно — с равным сдвигом по фазе */
  rings?: number;
}

const PULSE_CLASS = {
  signal: '',
  brand: cls.pulseBrand,
  ok: cls.pulseOk,
  alert: cls.pulseAlert,
} as const;

export function Pulse({ at, r = 24, tone = 'signal', active = true, period = 2.4, delay = 0, rings = 2 }: PulseProps) {
  const [cx, cy] = project(at[0], at[1], at[2]);
  const { rx, ry } = isoEllipse(r);
  return (
    <g aria-hidden="true">
      {Array.from({ length: rings }, (_, i) => (
        <ellipse
          key={i}
          className={classNames(cls.pulse, PULSE_CLASS[tone], { [cls.pulseOn]: active })}
          style={
            {
              '--pulse-period': `${period}s`,
              '--pulse-delay': `${delay + (period / rings) * i}s`,
            } as CSSProperties
          }
          cx={round2(cx)}
          cy={round2(cy)}
          rx={rx}
          ry={ry}
        />
      ))}
    </g>
  );
}

// ===================
// Маяк (огни ВПП, препятствий, статусы)
// ===================

export interface BeaconProps {
  at: Vec3;
  size?: number;
  tone?: 'signal' | 'ok' | 'lit' | 'brand';
  period?: number;
  delay?: number;
}

const BEACON_CLASS = {
  signal: '',
  ok: cls.beaconOk,
  lit: cls.beaconLit,
  brand: cls.beaconBrand,
} as const;

const GLOW_SCALE = 3.2;

export function Beacon({ at, size = 1.8, tone = 'signal', period = 1.6, delay = 0 }: BeaconProps) {
  const [cx, cy] = project(at[0], at[1], at[2]);
  const style = { '--beacon-period': `${period}s`, '--beacon-delay': `${delay}s` } as CSSProperties;
  return (
    <g aria-hidden="true">
      <circle className={classNames(cls.beaconGlow, BEACON_CLASS[tone])} style={style} cx={round2(cx)} cy={round2(cy)} r={size * GLOW_SCALE} />
      <circle className={classNames(cls.beacon, BEACON_CLASS[tone])} style={style} cx={round2(cx)} cy={round2(cy)} r={size} />
    </g>
  );
}

// ===================
// Движение объекта по мировому маршруту
// ===================

export type MoverAxis = 'x' | 'y';

export interface MoverPose {
  axis: MoverAxis;
  /** +1 — движение в положительную сторону оси */
  sign: 1 | -1;
}

export interface MoverProps {
  path: readonly Vec3[];
  /** Секунд на один проход */
  duration: number;
  active?: boolean;
  /** Начальная доля маршрута */
  offset?: number;
  /** Ходить туда-обратно вместо петли */
  yoyo?: boolean;
  /** Пауза в конечных точках (доля периода) */
  dwell?: number;
  /** Модель рисуется в мировом начале координат с учётом позы */
  children: (pose: MoverPose) => ReactNode;
}

function poseFromHeading(heading: number): MoverPose {
  const cos = Math.cos(heading);
  const sin = Math.sin(heading);
  if (Math.abs(cos) >= Math.abs(sin)) return { axis: 'x', sign: cos >= 0 ? 1 : -1 };
  return { axis: 'y', sign: sin >= 0 ? 1 : -1 };
}

/**
 * Переносит модель вдоль маршрута экранным translate (для изометрии это
 * точное перемещение). Поза (ось движения) меняется только на поворотах,
 * поэтому React перерисовывает модель редко.
 */
export function Mover({ path, duration, active = true, offset = 0, yoyo = false, dwell = 0, children }: MoverProps) {
  const reduced = useReducedMotion();
  const world = useMemo(() => createWorldPath(path), [path]);
  const ref = useRef<SVGGElement>(null);
  const first = sampleWorldPath(world, offset);
  const [pose, setPose] = useState<MoverPose>(() => poseFromHeading(first.heading));
  const poseKey = useRef(`${pose.axis}${pose.sign}`);

  const progressAt = (time: number): { t: number; reverse: boolean } => {
    const raw = (time / duration + offset) % 1;
    if (!yoyo) return { t: dwellCurve(raw, dwell), reverse: false };
    const forward = raw < 0.5;
    const half = forward ? raw * 2 : (raw - 0.5) * 2;
    const t = dwellCurve(half, dwell);
    return { t: forward ? t : 1 - t, reverse: !forward };
  };

  useTicker((time) => {
    const el = ref.current;
    if (!el) return;
    const { t, reverse } = progressAt(time);
    const sample = sampleWorldPath(world, t);
    const [px, py] = project(sample.point[0], sample.point[1], sample.point[2]);
    el.setAttribute('transform', `translate(${round2(px)} ${round2(py)})`);
    const next = poseFromHeading(reverse ? sample.heading + Math.PI : sample.heading);
    const key = `${next.axis}${next.sign}`;
    if (key !== poseKey.current) {
      poseKey.current = key;
      setPose(next);
    }
  }, active && !reduced);

  const [sx, sy] = project(first.point[0], first.point[1], first.point[2]);

  return (
    <g ref={ref} transform={`translate(${round2(sx)} ${round2(sy)})`}>
      {children(pose)}
    </g>
  );
}

/** Растягивает середину периода, оставляя «стоянку» на концах */
function dwellCurve(t: number, dwell: number): number {
  if (dwell <= 0) return t;
  const half = dwell / 2;
  if (t < half) return 0;
  if (t > 1 - half) return 1;
  return (t - half) / (1 - dwell);
}
