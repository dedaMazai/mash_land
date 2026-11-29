import type { ReactNode } from 'react';
import { Extrude, Flat, Panel, Prism, type IsoTone, type MoverPose } from '@/src/shared/ui/Iso';
import { project, round2, type Vec2, type Vec3 } from '@/src/shared/lib/iso';
import cls from '../AirportScene.module.scss';

/**
 * Узкофюзеляжный самолёт из примитивов. Модель задана в локальной системе:
 * u — к носу, v — вбок, и переводится в мир по позе (ось и направление).
 */

const FUSELAGE = { u0: -55, u1: 55, half: 6, z: 3, h: 12, r: 6 } as const;
const WING_Z = 7;
const WING_H = 2;
const STAB_Z = 12;
const STAB_H = 1.5;
const ENGINE = { u0: -2, u1: 14, v0: 20, v1: 28, z: 2, h: 6, r: 3 } as const;

const WING: Vec2[] = [
  [8, 6],
  [-14, 58],
  [-24, 58],
  [-8, 6],
];
const STABILIZER: Vec2[] = [
  [-40, 5],
  [-52, 22],
  [-56, 22],
  [-50, 5],
];
/** Киль в плоскости (u, z) */
const FIN: Vec2[] = [
  [-38, 15],
  [-56, 15],
  [-57, 36],
  [-50, 36],
];

interface Frame {
  f: Vec2;
  l: Vec2;
}

function frameOf(pose: MoverPose): Frame {
  const f: Vec2 = pose.axis === 'x' ? [pose.sign, 0] : [0, pose.sign];
  return { f, l: [-f[1], f[0]] };
}

const toWorld = ({ f, l }: Frame, u: number, v: number): Vec2 => [u * f[0] + v * l[0], u * f[1] + v * l[1]];

function boxFromLocal(frame: Frame, u0: number, u1: number, v0: number, v1: number) {
  const a = toWorld(frame, u0, v0);
  const b = toWorld(frame, u1, v1);
  const x = Math.min(a[0], b[0]);
  const y = Math.min(a[1], b[1]);
  return { x, y, w: Math.abs(b[0] - a[0]), d: Math.abs(b[1] - a[1]) };
}

const mirror = (points: readonly Vec2[]): Vec2[] => points.map(([u, v]) => [u, -v] as Vec2).reverse();

interface AircraftProps {
  pose: MoverPose;
  tail?: IsoTone;
}

export function Aircraft({ pose, tail = 'signal' }: AircraftProps) {
  const frame = frameOf(pose);
  const map = (points: readonly Vec2[]) => points.map(([u, v]) => toWorld(frame, u, v));
  // Сторона v > 0 ближе к зрителю, если её направление смотрит в +x/+y
  const nearSign = frame.l[0] + frame.l[1] > 0 ? 1 : -1;

  const side = (s: 1 | -1): { wing: Vec2[]; stab: Vec2[]; engine: ReturnType<typeof boxFromLocal> } => ({
    wing: map(s === 1 ? WING : mirror(WING)),
    stab: map(s === 1 ? STABILIZER : mirror(STABILIZER)),
    engine: boxFromLocal(frame, ENGINE.u0, ENGINE.u1, s * ENGINE.v0, s * ENGINE.v1),
  });

  const far = side(nearSign === 1 ? -1 : 1);
  const near = side(nearSign === 1 ? 1 : -1);
  const body = boxFromLocal(frame, FUSELAGE.u0, FUSELAGE.u1, -FUSELAGE.half, FUSELAGE.half);
  const finPoints: Vec3[] = FIN.map(([u, z]) => {
    const [x, y] = toWorld(frame, u, 0);
    return [x, y, z];
  });
  const finFace = pose.axis === 'x' ? 'left' : 'right';

  const renderSide = (s: typeof far): ReactNode => (
    <>
      <Extrude points={s.stab} z={STAB_Z} h={STAB_H} ink="hair" hatch={false} />
      <Prism {...s.engine} z={ENGINE.z} h={ENGINE.h} r={ENGINE.r} tone="navy" ink="hair" hatch={false} />
      <Extrude points={s.wing} z={WING_Z} h={WING_H} ink="hair" hatch={false} />
    </>
  );

  return (
    <g>
      {renderSide(far)}
      <Prism {...body} z={FUSELAGE.z} h={FUSELAGE.h} r={FUSELAGE.r} />
      {renderSide(near)}
      <Panel points={finPoints} tone={tail} face={finFace} ink="hair" />
    </g>
  );
}

/** Плоская тень самолёта на земле — для взлёта и посадки */
export function AircraftShadow({ pose }: { pose: MoverPose }) {
  const frame = frameOf(pose);
  const map = (points: readonly Vec2[]) => points.map(([u, v]) => toWorld(frame, u, v));
  const body = map([
    [FUSELAGE.u1, -FUSELAGE.half],
    [FUSELAGE.u1, FUSELAGE.half],
    [FUSELAGE.u0, FUSELAGE.half],
    [FUSELAGE.u0, -FUSELAGE.half],
  ]);
  return (
    <g className={cls.shadow}>
      <Flat points={body} tone="ink" ink="none" />
      <Flat points={map(WING)} tone="ink" ink="none" />
      <Flat points={map(mirror(WING))} tone="ink" ink="none" />
    </g>
  );
}

interface PlacedProps {
  at: Vec3;
  children: ReactNode;
}

/** Ставит модель, нарисованную в начале координат, в точку мира */
export function Placed({ at, children }: PlacedProps) {
  const [px, py] = project(at[0], at[1], at[2]);
  return <g transform={`translate(${round2(px)} ${round2(py)})`}>{children}</g>;
}
