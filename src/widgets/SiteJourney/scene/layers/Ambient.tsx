'use client';

import { memo, type ReactNode } from 'react';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import type { Vec3 } from '@/src/shared/lib/iso';
import { IsoGroup, Mover, type IsoTone, type MoverPose } from '@/src/shared/ui/Iso';
import { FOREMAN_ROUTE, LANES, MIXER_ROUTE, MIXER_STOP, PLAZA, STREET, WALKWAYS } from '../../model/layout';
import { Figure } from '../parts/Props';
import { Vehicle, type VehicleKind } from '../parts/Vehicles';
import cls from '../SiteScene.module.scss';

/**
 * Фоновая жизнь площадки — идёт всегда, независимо от шага истории (как в референсе:
 * открыл сайт — машины едут). Все объекты на общем тикере, кадры пишутся в атрибуты.
 *
 * Фазы потоков не случайны: периоды улицы кратны периоду бетоновоза, а сдвиги подобраны
 * симуляцией — на въезде в ворота и выезде полоса свободна, пешеходы не попадают под колёса.
 */

/** Машины проявляются у края улицы и гаснут на выезде, а не обрываются */
const ROAD_FADE = 0.05;
const ROAD_EDGE = 70;
const ROAD_X0 = STREET.x - ROAD_EDGE;
const ROAD_X1 = STREET.x + STREET.w + ROAD_EDGE;
const ROAD_PERIOD = 23;

const WEST: Vec3[] = [
  [ROAD_X1, LANES.west, 0],
  [ROAD_X0, LANES.west, 0],
];
const EAST: Vec3[] = [
  [ROAD_X0, LANES.east, 0],
  [ROAD_X1, LANES.east, 0],
];

interface Car {
  kind: VehicleKind;
  tone?: IsoTone;
}

/** Три машины на полосу, на равных интервалах */
const WEST_CARS: readonly Car[] = [{ kind: 'car' }, { kind: 'bus' }, { kind: 'car', tone: 'glass' }];
const EAST_CARS: readonly Car[] = [{ kind: 'truck' }, { kind: 'car' }, { kind: 'car', tone: 'glass' }];
const WEST_PHASE = 0.09;
const EAST_PHASE = 0.16;

/** Бетоновоз: петля с разгрузкой у корпуса; период — два периода улицы */
const MIXER_PERIOD = ROAD_PERIOD * 2;
const MIXER_HOLD = 0.2;
const MIXER_FADE = 0.025;
const MIXER_STOP_AT = (() => {
  let total = 0;
  let toStop = 0;
  for (let i = 1; i < MIXER_ROUTE.length; i += 1) {
    const [ax, ay] = MIXER_ROUTE[i - 1];
    const [bx, by] = MIXER_ROUTE[i];
    total += Math.hypot(bx - ax, by - ay);
    if (MIXER_ROUTE[i] === MIXER_STOP) toStop = total;
  }
  return toStop / total;
})();

/** Пешеходы на тротуаре: медленно, навстречу друг другу */
const WALK_PERIOD = MIXER_PERIOD * 2;
const WALK_FADE = 0.03;
const WALK_BACK: Vec3[] = [
  [PLAZA.x, WALKWAYS.back, 0],
  [PLAZA.x + PLAZA.w, WALKWAYS.back, 0],
];
const WALK_FRONT: Vec3[] = [
  [PLAZA.x + PLAZA.w, WALKWAYS.front, 0],
  [PLAZA.x, WALKWAYS.front, 0],
];

interface AmbientGroupProps {
  /** Скрыть, пока на этом месте идёт история участка */
  hidden: boolean;
  /** Вне фокуса участка — погашенные тона, как у неподвижных объектов */
  dim: boolean;
  children: ReactNode;
}

/** Группа фона: гасится вместе с окружением и плавно уходит, когда мешает истории */
function AmbientGroup({ hidden, dim, children }: AmbientGroupProps) {
  return (
    <g className={classNames(cls.ambient, { [cls.ambientOff]: hidden })} aria-hidden="true">
      <IsoGroup dim={dim}>{children}</IsoGroup>
    </g>
  );
}

function StreetTrafficBase() {
  return (
    <>
      {WEST_CARS.map((car, i) => (
        <Mover key={`w${i}`} path={WEST} duration={ROAD_PERIOD} offset={WEST_PHASE + i / WEST_CARS.length} fade={ROAD_FADE}>
          {(pose: MoverPose) => <Vehicle kind={car.kind} pose={pose} tone={car.tone} />}
        </Mover>
      ))}
      {EAST_CARS.map((car, i) => (
        <Mover key={`e${i}`} path={EAST} duration={ROAD_PERIOD} offset={EAST_PHASE + i / EAST_CARS.length} fade={ROAD_FADE}>
          {(pose: MoverPose) => <Vehicle kind={car.kind} pose={pose} tone={car.tone} />}
        </Mover>
      ))}
    </>
  );
}

const StreetTraffic = memo(StreetTrafficBase);

export interface AmbientProps {
  /** Улица и тротуар вне фокуса */
  dimStreet: boolean;
  /** Двор площадки вне фокуса */
  dimSite: boolean;
  /** Бетоновоз во дворе мешает историям у ворот, склада и корпуса */
  hideYard: boolean;
  /** Прораб у штаба ПТО */
  hideForeman: boolean;
  /** Пешеходы на тротуаре — у офиса продаж и шоурума свои покупатели */
  hidePlaza: boolean;
}

/** Улица, двор и тротуар: всё, что движется само по себе */
function AmbientBase({ dimStreet, dimSite, hideYard, hideForeman, hidePlaza }: AmbientProps) {
  return (
    <>
      <AmbientGroup hidden={false} dim={dimStreet}>
        <StreetTraffic />
      </AmbientGroup>
      <AmbientGroup hidden={hideYard} dim={dimSite}>
        <Mover
          path={MIXER_ROUTE}
          duration={MIXER_PERIOD}
          fade={MIXER_FADE}
          stop={{ at: MIXER_STOP_AT, hold: MIXER_HOLD }}
        >
          {(pose: MoverPose) => <Vehicle kind="mixer" pose={pose} />}
        </Mover>
      </AmbientGroup>
      <AmbientGroup hidden={hideForeman} dim={dimSite}>
        <Mover path={FOREMAN_ROUTE} duration={16} yoyo dwell={0.3}>
          {() => <Figure role="staff" />}
        </Mover>
      </AmbientGroup>
      <AmbientGroup hidden={hidePlaza} dim={dimStreet}>
        <Mover path={WALK_BACK} duration={WALK_PERIOD} offset={0.43} fade={WALK_FADE}>
          {() => <Figure role="buyer" />}
        </Mover>
        <Mover path={WALK_FRONT} duration={WALK_PERIOD} offset={0.06} fade={WALK_FADE}>
          {() => <Figure role="buyer" />}
        </Mover>
      </AmbientGroup>
    </>
  );
}

export const Ambient = memo(AmbientBase);
