import { memo } from 'react';
import { IsoCircle, Prism, type IsoTone, type MoverPose } from '@/src/shared/ui/Iso';
import cls from '../SiteScene.module.scss';

/**
 * Фоновый транспорт. Модель строится в начале координат по позе Mover:
 * длинная сторона — вдоль оси движения, кабина — со стороны движения (+u).
 */

export type VehicleKind = 'car' | 'bus' | 'truck' | 'mixer';

interface Part {
  /** Отрезок вдоль движения (от кормы к кабине) */
  u0: number;
  u1: number;
  half: number;
  z: number;
  h: number;
  r?: number;
  tone: IsoTone;
}

/** Машины крупнее «реального» масштаба — на общем плане их иначе не видно */
const SCALE = 2;
/** Вес высоты в порядке отрисовки частей: нижние ярусы раньше верхних */
const Z_WEIGHT = 10;

const SPECS: Record<VehicleKind, readonly Part[]> = {
  car: [
    { u0: -10, u1: 10, half: 5, z: 1, h: 4.5, r: 2.5, tone: 'paper' },
    { u0: -5, u1: 4, half: 4.2, z: 5.5, h: 3.5, r: 2, tone: 'glass' },
  ],
  // Три яруса одного контура: юбка, лента окон, крыша — читается как один кузов
  bus: [
    { u0: -22, u1: 22, half: 7, z: 1.5, h: 6.5, r: 3, tone: 'paper' },
    { u0: -22, u1: 22, half: 7, z: 8, h: 4, r: 3, tone: 'glass' },
    { u0: -22, u1: 22, half: 7, z: 12, h: 1.5, r: 3, tone: 'paper' },
  ],
  // Бортовой грузовик с пакетом арматуры (кабина нейтральная: светлая — только у бетоновоза)
  truck: [
    { u0: -20, u1: 6, half: 6, z: 1, h: 3, tone: 'paper' },
    { u0: -19, u1: 4, half: 5, z: 4, h: 5, tone: 'paper' },
    { u0: 7, u1: 15, half: 6, z: 1, h: 10, r: 1.5, tone: 'paper' },
  ],
  // Бетоновоз — главный «актёр» фона: скруглённый барабан на раме и светлая кабина
  mixer: [
    { u0: -20, u1: 6, half: 6, z: 1, h: 3, tone: 'paper' },
    { u0: -18, u1: 4, half: 5.5, z: 4, h: 9, r: 5.5, tone: 'paper' },
    { u0: 7, u1: 15, half: 6, z: 1, h: 10, r: 1.5, tone: 'brand' },
  ],
};

/** Длина машины в мировых единицах — для расстановки в потоке */
export const vehicleLength = (kind: VehicleKind): number => {
  const parts = SPECS[kind];
  return (Math.max(...parts.map((p) => p.u1)) - Math.min(...parts.map((p) => p.u0))) * SCALE;
};

interface VehicleProps {
  kind: VehicleKind;
  pose: MoverPose;
  /** Цвет кузова легковой машины */
  tone?: IsoTone;
}

function VehicleBase({ kind, pose, tone }: VehicleProps) {
  const parts = SPECS[kind];
  // При движении в отрицательную сторону модель зеркалится вдоль оси
  const depth = (part: Part) => ((part.u0 + part.u1) / 2) * pose.sign + part.z * Z_WEIGHT;
  const sorted = [...parts].sort((a, b) => depth(a) - depth(b));
  const shadow = vehicleLength(kind) / 2.6;

  return (
    <g>
      <IsoCircle className={cls.shadow} at={[0, 0, 0]} r={shadow} />
      {sorted.map((part) => {
        const a = part.u0 * SCALE * pose.sign;
        const b = part.u1 * SCALE * pose.sign;
        const half = part.half * SCALE;
        const lo = Math.min(a, b);
        const len = Math.abs(b - a);
        const box = pose.axis === 'x' ? { x: lo, y: -half, w: len, d: half * 2 } : { x: -half, y: lo, w: half * 2, d: len };
        const partTone = part === parts[0] && tone && kind === 'car' ? tone : part.tone;
        return (
          <Prism
            key={`${part.u0}-${part.z}`}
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

export const Vehicle = memo(VehicleBase);
