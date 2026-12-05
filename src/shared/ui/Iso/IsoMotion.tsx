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
  count = 2,
  speed = 45,
  size = 4.5,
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
      {track && <path className={cls.track} d={path.d} />}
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

export function Pulse({ at, r = 24, tone = 'signal', active = true, period = 3.2, delay = 0, rings = 1 }: PulseProps) {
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

export function Beacon({ at, size = 2.4, tone = 'signal', period = 2.8, delay = 0 }: BeaconProps) {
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

export interface MoverStop {
  at: number;
  hold: number;
}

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
  /** Пауза в конечных точках (доля периода): поровну на оба конца или `[в начале, в конце]` */
  dwell?: number | readonly [number, number];
  /**
   * Плавное проявление в начале периода и угасание в конце (доли периода):
   * объект не «выскакивает» и не «упирается» в край маршрута
   */
  fade?: number | { in: number; out: number };
  /** Рисовать на земле под точкой маршрута (z = 0) — тень, синхронная с объектом на том же пути */
  ground?: boolean;
  /**
   * Остановка посреди маршрута: `at` — доля пути, `hold` — доля периода.
   * Скорость до и после остановки одинаковая (машина разгружается и едет дальше)
   */
  stop?: MoverStop;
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
export function Mover({
  path,
  duration,
  active = true,
  offset = 0,
  yoyo = false,
  dwell = 0,
  fade,
  ground = false,
  stop,
  children,
}: MoverProps) {
  const reduced = useReducedMotion();
  const world = useMemo(() => createWorldPath(path), [path]);
  const ref = useRef<SVGGElement>(null);
  const first = sampleWorldPath(world, stopCurve(dwellCurve(offset % 1, dwell), stop));
  const [pose, setPose] = useState<MoverPose>(() => poseFromHeading(first.heading));
  const poseKey = useRef(`${pose.axis}${pose.sign}`);
  const fadeIn = typeof fade === 'number' ? fade : (fade?.in ?? 0);
  const fadeOut = typeof fade === 'number' ? fade : (fade?.out ?? 0);
  const opacityAt = (raw: number): number => {
    let value = 1;
    if (fadeIn > 0) value = Math.min(value, raw / fadeIn);
    if (fadeOut > 0) value = Math.min(value, (1 - raw) / fadeOut);
    return Math.max(0, Math.min(1, value));
  };

  const progressAt = (time: number): { t: number; reverse: boolean } => {
    const raw = (time / duration + offset) % 1;
    if (!yoyo) return { t: stopCurve(dwellCurve(raw, dwell), stop), reverse: false };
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
    const [px, py] = project(sample.point[0], sample.point[1], ground ? 0 : sample.point[2]);
    el.setAttribute('transform', `translate(${round2(px)} ${round2(py)})`);
    if (fadeIn > 0 || fadeOut > 0) el.setAttribute('opacity', String(round2(opacityAt((time / duration + offset) % 1))));
    const next = poseFromHeading(reverse ? sample.heading + Math.PI : sample.heading);
    const key = `${next.axis}${next.sign}`;
    if (key !== poseKey.current) {
      poseKey.current = key;
      setPose(next);
    }
  }, active && !reduced);

  const [sx, sy] = project(first.point[0], first.point[1], ground ? 0 : first.point[2]);

  return (
    <g
      ref={ref}
      transform={`translate(${round2(sx)} ${round2(sy)})`}
      opacity={!reduced && (fadeIn > 0 || fadeOut > 0) ? round2(opacityAt(offset % 1)) : undefined}
    >
      {children(pose)}
    </g>
  );
}

/** Остановка посреди пути: время стоянки вырезается из движения, скорость до и после равна */
export function stopCurve(t: number, stop?: MoverStop): number {
  if (!stop || stop.hold <= 0) return t;
  const moving = 1 - stop.hold;
  const arrive = stop.at * moving;
  if (t < arrive) return t / moving;
  if (t < arrive + stop.hold) return stop.at;
  return (t - stop.hold) / moving;
}

/** Растягивает середину периода, оставляя «стоянку» на концах */
export function dwellCurve(t: number, dwell: number | readonly [number, number]): number {
  const [head, tail] = typeof dwell === 'number' ? [dwell / 2, dwell / 2] : dwell;
  if (head + tail <= 0) return t;
  if (t < head) return 0;
  if (t > 1 - tail) return 1;
  return (t - head) / (1 - head - tail);
}
