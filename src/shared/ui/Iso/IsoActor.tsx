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
  /** Откуда «въезжает» при появлении (вместо enter): машина с улицы, документ из офиса */
  from?: IsoActorTarget;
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
export function IsoActor({ to, dur = ACTOR_DURATION_MS, delay = 0, ease = 'inOut', arc = 0, enter = 'fade', from: origin, className, children }: IsoActorProps) {
  const ref = useRef<SVGGElement>(null);
  const reduced = useReducedMotion() ?? false;
  const target = toPose(to);
  const current = useRef<ActorPose>(target);
  const frame = useRef(0);
  const { x, y, z, o, s } = target;
  const ox = origin?.x;
  const oy = origin?.y;
  const oz = origin?.z ?? 0;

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

    // Актёра не было на сцене — появляется на месте (или падает сверху, или въезжает из `from`),
    // а не едет из точки, где его спрятали на прошлом шаге
    const appearing = from.o < 0.002 && goal.o > 0;
    const entering = appearing && ox === undefined;
    const start: ActorPose = !appearing
      ? from
      : ox !== undefined && oy !== undefined
        ? { x: ox, y: oy, z: oz, o: 0, s: goal.s }
        : enterPose(goal, enter);
    const curve = ACTOR_EASE[entering ? (enter === 'drop' ? 'drop' : enter === 'pop' ? 'back' : 'out') : ease];
    const lift = entering ? 0 : arc;
    // Отсчёт — от первого кадра rAF: его метка времени и есть «сейчас»
    let began = -1;

    const step = (now: number) => {
      if (began < 0) began = now + delay;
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
  }, [x, y, z, o, s, dur, delay, ease, arc, enter, ox, oy, oz, reduced]);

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
