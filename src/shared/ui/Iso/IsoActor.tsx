'use client';

import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';
import {
  ACTOR_EASE,
  arcLift,
  enterPose,
  lerpPose,
  poseTransform,
  samePose,
  type ActorEase,
  type ActorEnter,
  type ActorPose,
} from '@/src/shared/lib/iso';

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** Длительность перехода по умолчанию — как в референсе «пошаговых» сцен */
export const ACTOR_DURATION_MS = 560;

export interface IsoActorTarget {
  x: number;
  y: number;
  z?: number;
  /** Непрозрачность; 0 — актёр уходит со сцены */
  o?: number;
  s?: number;
}

export interface IsoActorProps {
  /** Куда актёр должен прийти на текущем шаге */
  to: IsoActorTarget;
  dur?: number;
  delay?: number;
  ease?: ActorEase;
  /** Прыжок по дуге: высота подъёма в середине пути (мировые единицы) */
  arc?: number;
  /** Как появляется, если до этого не был на сцене */
  enter?: ActorEnter;
  className?: string;
  /** Нарисован в локальных координатах вокруг (0, 0, 0) */
  children: ReactNode;
}

const toPose = ({ x, y, z = 0, o = 1, s = 1 }: IsoActorTarget): ActorPose => ({ x, y, z, o, s });

function apply(el: SVGGElement, pose: ActorPose): void {
  el.setAttribute('transform', poseTransform(pose));
  el.setAttribute('opacity', String(Math.round(pose.o * 1000) / 1000));
  // Невидимый актёр не ловит указатель и не читается скринридером
  el.style.visibility = pose.o < 0.002 ? 'hidden' : '';
}

/**
 * Актёр сцены: группа, которая перетекает в новую позу при смене шага.
 * Кадры пишутся в атрибуты через ref (без React-state); rAF живёт только во время перехода.
 * При prefers-reduced-motion поза ставится сразу.
 */
export function IsoActor({ to, dur = ACTOR_DURATION_MS, delay = 0, ease = 'inOut', arc = 0, enter = 'fade', className, children }: IsoActorProps) {
  const ref = useRef<SVGGElement>(null);
  const reduced = useReducedMotion() ?? false;
  const target = toPose(to);
  const current = useRef<ActorPose>(target);
  const frame = useRef(0);
  const { x, y, z, o, s } = target;

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const goal: ActorPose = { x, y, z, o, s };
    const from = current.current;
    cancelAnimationFrame(frame.current);

    if (samePose(from, goal)) {
      apply(el, goal);
      return undefined;
    }
    if (reduced) {
      current.current = goal;
      apply(el, goal);
      return undefined;
    }

    // Актёра не было на сцене — появляется на месте (или падает сверху), а не едет из прошлой точки
    const start = from.o < 0.002 && goal.o > 0 ? enterPose(goal, enter) : from;
    const curve = ACTOR_EASE[start === from ? ease : enter === 'drop' ? 'drop' : enter === 'pop' ? 'back' : 'out'];
    const lift = start === from ? arc : 0;
    const began = performance.now() + delay;

    const step = (now: number) => {
      const raw = (now - began) / dur;
      if (raw < 0) {
        frame.current = requestAnimationFrame(step);
        return;
      }
      const t = Math.min(raw, 1);
      const pose = lerpPose(start, goal, curve(t));
      // Непрозрачность идёт ровно, без «перелёта» back-кривой
      pose.o = start.o + (goal.o - start.o) * Math.min(t * 1.6, 1);
      if (lift) pose.z += arcLift(t, lift);
      current.current = pose;
      apply(el, pose);
      if (t < 1) frame.current = requestAnimationFrame(step);
      else current.current = goal;
    };
    frame.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame.current);
  }, [x, y, z, o, s, dur, delay, ease, arc, enter, reduced]);

  return (
    <g
      ref={ref}
      className={className}
      transform={poseTransform(target)}
      opacity={target.o}
      visibility={target.o < 0.002 ? 'hidden' : undefined}
    >
      {children}
    </g>
  );
}
