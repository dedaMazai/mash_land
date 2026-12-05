import { clamp01, easeInOutCubic, easeOutBack, easeOutCubic } from './easing';
import { project, round2 } from './projection';

/**
 * Поза «актёра» сцены: положение в мире, непрозрачность и масштаб.
 * Шаг истории задаёт позы декларативно, движок перетекает из текущей в новую.
 */
export interface ActorPose {
  x: number;
  y: number;
  z: number;
  /** Непрозрачность 0…1; 0 — актёр не на сцене */
  o: number;
  /** Масштаб вокруг локального начала координат актёра */
  s: number;
}

export type ActorEase = 'linear' | 'out' | 'inOut' | 'back' | 'drop';

/** Падение: разгон к земле, как у груза с крана */
const easeDrop = (t: number): number => clamp01(t) ** 2.2;

export const ACTOR_EASE: Record<ActorEase, (t: number) => number> = {
  linear: clamp01,
  out: easeOutCubic,
  inOut: easeInOutCubic,
  back: easeOutBack,
  drop: easeDrop,
};

/** Как актёр появляется, если до шага его не было на сцене */
export type ActorEnter = 'fade' | 'drop' | 'rise' | 'pop';

/** Высота, с которой «падает» новый актёр */
const DROP_HEIGHT = 90;

export function enterPose(target: ActorPose, enter: ActorEnter): ActorPose {
  switch (enter) {
    case 'drop':
      return { ...target, z: target.z + DROP_HEIGHT, o: 0 };
    case 'rise':
      return { ...target, z: target.z - 12, o: 0, s: target.s * 0.92 };
    case 'pop':
      return { ...target, o: 0, s: target.s * 0.4 };
    default:
      return { ...target, o: 0 };
  }
}

export function lerpPose(from: ActorPose, to: ActorPose, t: number): ActorPose {
  const k = (a: number, b: number) => a + (b - a) * t;
  return { x: k(from.x, to.x), y: k(from.y, to.y), z: k(from.z, to.z), o: k(from.o, to.o), s: k(from.s, to.s) };
}

/** Подъём по дуге: 0 на концах, height в середине пути */
export const arcLift = (t: number, height: number): number => 4 * height * clamp01(t) * (1 - clamp01(t));

export function samePose(a: ActorPose, b: ActorPose): boolean {
  return (
    Math.abs(a.x - b.x) < 0.01 &&
    Math.abs(a.y - b.y) < 0.01 &&
    Math.abs(a.z - b.z) < 0.01 &&
    Math.abs(a.o - b.o) < 0.001 &&
    Math.abs(a.s - b.s) < 0.001
  );
}

/** SVG-трансформация группы актёра: перенос в экранную точку позы и масштаб вокруг неё */
export function poseTransform(pose: ActorPose): string {
  const [px, py] = project(pose.x, pose.y, pose.z);
  const scale = Math.abs(pose.s - 1) < 0.001 ? '' : ` scale(${round2(pose.s * 100) / 100})`;
  return `translate(${round2(px)} ${round2(py)})${scale}`;
}
