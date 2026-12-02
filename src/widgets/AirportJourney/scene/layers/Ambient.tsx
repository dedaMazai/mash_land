'use client';

import { Mover, type MoverPose } from '@/src/shared/ui/Iso';
import type { Vec3 } from '@/src/shared/lib/iso';
import { PARKING_ENTRY_PERIOD, ROAD, RUNWAY, RUNWAY_CENTER_Y } from '../../model/layout';
import { Aircraft, AircraftShadow } from '../parts/Aircraft';
import { Vehicle } from '../parts/Vehicle';

const TAKEOFF_DURATION = 26;
const LIFT_OFF_X = 980;
/** Набор высоты уводит борт за край кадра, по пути он плавно тает */
const CLIMB_END_X = 2300;
const CLIMB_END_Z = 340;
/** Стоянка на пороге перед разбегом; в конце пути стоянки нет — борт уже растворился */
const TAKEOFF_DWELL = [0.16, 0] as const;
const TAKEOFF_FADE = { in: 0.04, out: 0.16 } as const;
/** Тень тает с момента отрыва (≈ середина периода): чем выше борт, тем она бледнее */
const SHADOW_FADE = { in: 0.04, out: 0.5 } as const;
/** Машины проявляются при въезде на дорогу и гаснут на выезде, а не обрываются */
const ROAD_FADE = 0.06;
const RUNWAY_START_X = RUNWAY.x + 70;

/** Взлёт: стоянка на пороге, разбег, отрыв и набор высоты за край сцены */
const TAKEOFF_PATH: Vec3[] = [
  [RUNWAY_START_X, RUNWAY_CENTER_Y, 0],
  [RUNWAY_START_X + 1, RUNWAY_CENTER_Y, 0],
  [LIFT_OFF_X, RUNWAY_CENTER_Y, 0],
  [CLIMB_END_X, RUNWAY_CENTER_Y, CLIMB_END_Z],
];

const LANE_A = ROAD.y + 11;
const LANE_B = ROAD.y + ROAD.d - 11;
const ROAD_EAST: Vec3[] = [
  [ROAD.x - 60, LANE_B, 0],
  [ROAD.x + ROAD.w + 60, LANE_B, 0],
];
const ROAD_WEST: Vec3[] = [
  [ROAD.x + ROAD.w + 60, LANE_A, 0],
  [ROAD.x - 60, LANE_A, 0],
];
/**
 * Поток на запад — в одной полосе с машиной въезда на парковку: та же скорость
 * (период — два её круга) и фазы, при которых она идёт посередине между попутными
 */
const ROAD_WEST_PERIOD = PARKING_ENTRY_PERIOD * 2;
const ROAD_WEST_OFFSETS = [0.09, 0.59] as const;

/** Фоновая жизнь, которая не зависит от шага: машины на дороге */
export function RoadTraffic() {
  return (
    <g aria-hidden="true">
      <Mover path={ROAD_WEST} duration={ROAD_WEST_PERIOD} offset={ROAD_WEST_OFFSETS[0]} fade={ROAD_FADE}>
        {(pose: MoverPose) => <Vehicle kind="car" pose={pose} tone="brand" />}
      </Mover>
      <Mover path={ROAD_WEST} duration={ROAD_WEST_PERIOD} offset={ROAD_WEST_OFFSETS[1]} fade={ROAD_FADE}>
        {(pose: MoverPose) => <Vehicle kind="bus" pose={pose} />}
      </Mover>
      <Mover path={ROAD_EAST} duration={16} offset={0.45} fade={ROAD_FADE}>
        {(pose: MoverPose) => <Vehicle kind="car" pose={pose} tone="signal" />}
      </Mover>
      <Mover path={ROAD_EAST} duration={16} offset={0.95} fade={ROAD_FADE}>
        {(pose: MoverPose) => <Vehicle kind="car" pose={pose} />}
      </Mover>
    </g>
  );
}

/** Взлетающий самолёт с тенью — рисуется последним из наземных объектов */
export function Takeoff() {
  return (
    <g aria-hidden="true">
      <Mover path={TAKEOFF_PATH} duration={TAKEOFF_DURATION} dwell={TAKEOFF_DWELL} fade={SHADOW_FADE} ground>
        {(pose: MoverPose) => <AircraftShadow pose={pose} />}
      </Mover>
      <Mover path={TAKEOFF_PATH} duration={TAKEOFF_DURATION} dwell={TAKEOFF_DWELL} fade={TAKEOFF_FADE}>
        {(pose: MoverPose) => <Aircraft pose={pose} tail="navy" />}
      </Mover>
    </g>
  );
}
