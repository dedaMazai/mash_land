'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import { ACTOR_EASE, prism, type ActorEase } from '@/src/shared/lib/iso';
import { ACTOR_DURATION_MS } from './IsoActor';
import type { IsoTone } from './IsoShapes';
import { TONE_CLASS } from './IsoShapes';
import cls from './Iso.module.scss';

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export interface IsoBarProps {
  x: number;
  y: number;
  z?: number;
  w: number;
  d: number;
  /** Высота на текущем шаге: меняется — столбик плавно дорастает или опускается */
  h: number;
  r?: number;
  tone?: IsoTone;
  dur?: number;
  delay?: number;
  ease?: ActorEase;
  className?: string;
}

/**
 * Столбик с анимируемой высотой (план/факт, цены КП, объёмы по этажам).
 * Геометрия пересчитывается в кадре и пишется в атрибуты путей через ref.
 */
export function IsoBar({ x, y, z = 0, w, d, h, r = 0, tone = 'paper', dur = ACTOR_DURATION_MS, delay = 0, ease = 'inOut', className }: IsoBarProps) {
  const reduced = useReducedMotion() ?? false;
  const right = useRef<SVGPathElement>(null);
  const left = useRef<SVGPathElement>(null);
  const top = useRef<SVGPathElement>(null);
  const ink = useRef<SVGPathElement>(null);
  const shown = useRef(h);
  const frame = useRef(0);
  const g = prism({ x, y, z, w, d, h, r });

  useIsoLayoutEffect(() => {
    const draw = (height: number) => {
      const geo = prism({ x, y, z, w, d, h: Math.max(height, 0.01), r });
      right.current?.setAttribute('d', geo.right);
      left.current?.setAttribute('d', geo.left);
      top.current?.setAttribute('d', geo.top);
      ink.current?.setAttribute('d', `${geo.rim}${geo.base}${geo.edges}`);
    };
    cancelAnimationFrame(frame.current);
    const from = shown.current;
    if (reduced || Math.abs(from - h) < 0.01) {
      shown.current = h;
      draw(h);
      return undefined;
    }
    draw(from);
    const curve = ACTOR_EASE[ease];
    let began = -1;
    const step = (now: number) => {
      if (began < 0) began = now + delay;
      const t = Math.min(Math.max((now - began) / dur, 0), 1);
      const value = from + (h - from) * curve(t);
      shown.current = value;
      draw(value);
      if (t < 1) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame.current);
  }, [x, y, z, w, d, h, r, dur, delay, ease, reduced]);

  return (
    <g className={classNames(cls.body, TONE_CLASS[tone], className)}>
      <path ref={right} className={cls.right} d={g.right} />
      <path ref={left} className={cls.left} d={g.left} />
      <path ref={top} className={cls.top} d={g.top} />
      <path ref={ink} className={cls.ink} d={`${g.rim}${g.base}${g.edges}`} />
    </g>
  );
}
