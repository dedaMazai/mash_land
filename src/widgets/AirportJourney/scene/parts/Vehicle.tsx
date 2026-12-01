import { Prism, type IsoTone, type MoverPose } from '@/src/shared/ui/Iso';

/**
 * Наземная техника и машины. Модель строится в начале координат по позе:
 * длинная сторона — вдоль оси движения, кабина — со стороны движения.
 */

export type VehicleKind = 'tug' | 'fuel' | 'loader' | 'bus' | 'car' | 'catering';

interface Part {
  /** Отрезок вдоль движения (от −len/2 до +len/2) */
  u0: number;
  u1: number;
  half: number;
  z: number;
  h: number;
  r?: number;
  tone: IsoTone;
}

interface Spec {
  parts: Part[];
}

const Z_WEIGHT = 10;
/** Техника крупнее «реального» масштаба — чтобы на крупных планах её было видно */
const SCALE = 1.5;

const SPECS: Record<VehicleKind, Spec> = {
  tug: {
    parts: [
      { u0: -9, u1: 9, half: 6, z: 1, h: 5, r: 2, tone: 'signal' },
      { u0: -8, u1: -2, half: 4, z: 6, h: 4, r: 1, tone: 'glass' },
    ],
  },
  fuel: {
    parts: [
      { u0: -18, u1: 8, half: 6, z: 2, h: 9, r: 5, tone: 'paper' },
      { u0: 9, u1: 18, half: 6, z: 1, h: 10, r: 2, tone: 'signal' },
    ],
  },
  loader: {
    parts: [
      { u0: -14, u1: 14, half: 5, z: 1, h: 4, r: 1, tone: 'brand' },
      { u0: -12, u1: 4, half: 3, z: 5, h: 2, tone: 'ink' },
      { u0: 8, u1: 14, half: 5, z: 5, h: 5, r: 1, tone: 'glass' },
    ],
  },
  catering: {
    parts: [
      { u0: -14, u1: 6, half: 6, z: 3, h: 12, r: 1, tone: 'paper' },
      { u0: 7, u1: 15, half: 6, z: 1, h: 9, r: 2, tone: 'brand' },
    ],
  },
  // Перронный автобус — три яруса одного контура: юбка корпуса, сплошная лента окон, крыша.
  // Совпадающие кромки читаются как один кузов, а не как плита, положенная сверху.
  bus: {
    parts: [
      { u0: -22, u1: 22, half: 7, z: 1.5, h: 6.5, r: 3, tone: 'brand' },
      { u0: -22, u1: 22, half: 7, z: 8, h: 4, r: 3, tone: 'glass' },
      { u0: -22, u1: 22, half: 7, z: 12, h: 1.5, r: 3, tone: 'brand' },
    ],
  },
  car: {
    parts: [
      { u0: -10, u1: 10, half: 5, z: 1, h: 4.5, r: 2.5, tone: 'paper' },
      { u0: -5, u1: 4, half: 4.2, z: 5.5, h: 3.5, r: 2, tone: 'glass' },
    ],
  },
};

interface VehicleProps {
  kind: VehicleKind;
  pose: MoverPose;
  /** Цвет корпуса легковых машин на парковке */
  tone?: IsoTone;
}

export function Vehicle({ kind, pose, tone }: VehicleProps) {
  const { parts } = SPECS[kind];
  // Порядок «художника»: сначала нижние ярусы, внутри яруса — дальние от зрителя.
  // При движении в отрицательную сторону модель зеркалится вдоль оси.
  const depth = (part: Part) => ((part.u0 + part.u1) / 2) * pose.sign + part.z * Z_WEIGHT;
  const sorted = [...parts].sort((a, b) => depth(a) - depth(b));

  return (
    <g>
      {sorted.map((part, index) => {
        const a = part.u0 * SCALE * pose.sign;
        const b = part.u1 * SCALE * pose.sign;
        const half = part.half * SCALE;
        const lo = Math.min(a, b);
        const len = Math.abs(b - a);
        const box =
          pose.axis === 'x'
            ? { x: lo, y: -half, w: len, d: half * 2 }
            : { x: -half, y: lo, w: half * 2, d: len };
        const partTone = index === 0 && tone && kind === 'car' ? tone : part.tone;
        return (
          <Prism
            key={index}
            {...box}
            z={part.z * SCALE}
            h={part.h * SCALE}
            r={part.r === undefined ? undefined : part.r * SCALE}
            tone={partTone}
            ink="hair"
            hatch={false}
          />
        );
      })}
    </g>
  );
}
