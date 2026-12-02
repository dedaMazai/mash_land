'use client';

import { useRef, useState, type RefObject } from 'react';
import { useReducedMotion } from 'framer-motion';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import { Beacon, Beads, IsoLabel, IsoLine, IsoTag, Mover, Plate, Prism, Pulse, Wall, type MoverPose } from '@/src/shared/ui/Iso';
import { round2, useTicker, type Vec3 } from '@/src/shared/lib/iso';
import {
  DEPOT,
  HANGAR,
  HUB,
  OFFICE,
  OFFICE_FLOORS,
  OFFICE_FLOOR_H,
  OFFICE_ROOF_H,
  OFFICE_UNIT,
  PARKING,
  SERVICE_ROAD_Y,
  STANDS,
  STAND_CENTER_Y,
  TERMINAL,
  TOWER,
} from '../../model/layout';
import type { SceneLabels } from '../../model/labels';
import { Vehicle, type VehicleKind } from '../parts/Vehicle';
import { Layer, Rise } from './common';
import cls from '../AirportScene.module.scss';

// ===================
// AODB: одна мачта на хабе → одна магистраль над зданиями → отводы к службам.
// Все маршруты лежат на этой сети, поэтому линии совпадают, а не расходятся веером.
// ===================

const BUS_Z = 150;
const MAST_X = HUB.x + 98;
const TRUNK_Y = HUB.y + 88;
const MAST_BASE: Vec3 = [MAST_X, TRUNK_Y, HUB.h];
const MAST_TOP: Vec3 = [MAST_X, TRUNK_Y, BUS_Z];
const TRUNK_END_X = HANGAR.x + 80;

/** Отвод от магистрали: точка ответвления по x и путь до здания */
interface Branch {
  x: number;
  path: readonly Vec3[];
}

const BRANCHES: readonly Branch[] = [
  { x: 600, path: [[600, TRUNK_Y, TERMINAL.h + 6]] },
  { x: PARKING.x + 170, path: [[PARKING.x + 170, PARKING.y + 80, BUS_Z], [PARKING.x + 170, PARKING.y + 80, 6]] },
  { x: STANDS[2], path: [[STANDS[2], STAND_CENTER_Y, BUS_Z], [STANDS[2], STAND_CENTER_Y, 24]] },
  { x: TOWER.x + 15, path: [[TOWER.x + 15, TOWER.y + 15, BUS_Z], [TOWER.x + 15, TOWER.y + 15, TOWER.h + 24]] },
  {
    x: OFFICE.x + 55,
    path: [
      [OFFICE.x + 55, OFFICE.y + 50, BUS_Z],
      // Ввод — в блок оборудования по центру кровли
      [OFFICE.x + 55, OFFICE.y + 50, OFFICE_FLOORS * OFFICE_FLOOR_H + OFFICE_ROOF_H + OFFICE_UNIT.h],
    ],
  },
  { x: TRUNK_END_X, path: [[TRUNK_END_X, HANGAR.y + 70, BUS_Z], [TRUNK_END_X, HANGAR.y + 70, HANGAR.h + 14]] },
];

const branchStart = (b: Branch): Vec3 => [b.x, TRUNK_Y, BUS_Z];
const ROUTES: readonly (readonly Vec3[])[] = BRANCHES.map((b) => [MAST_BASE, MAST_TOP, branchStart(b), ...b.path]);
const CONNECTORS: readonly Vec3[] = BRANCHES.map((b) => b.path[b.path.length - 1]);

export function AodbLayer({ active, labels }: { active: boolean; labels: SceneLabels }) {
  return (
    <Layer active={active}>
      {/* Сеть рисуется один раз: мачта, магистраль, отводы */}
      <IsoLine className={cls.dataLine} points={[MAST_BASE, MAST_TOP, [TRUNK_END_X, TRUNK_Y, BUS_Z]]} />
      {BRANCHES.map((b) => (
        <IsoLine key={b.x} className={cls.dataLine} points={[branchStart(b), ...b.path]} />
      ))}
      {CONNECTORS.map(([x, y, z]) => (
        <Prism key={`${x}-${y}`} x={x - 4} y={y - 4} z={z} w={8} d={8} h={4} r={2} tone="signal" ink="hair" hatch={false} />
      ))}
      {ROUTES.map((route, i) => (
        <Beads key={i} route={route} count={1} speed={90} size={5} tone="signal" track={false} active={active} phase={i / ROUTES.length} />
      ))}
      <Rise delay={0.2}>
        <IsoTag at={MAST_TOP} tone="signal" lift={18}>
          AODB
        </IsoTag>
      </Rise>
      <Rise delay={0.5}>
        <IsoTag at={[MAST_X + 150, TRUNK_Y, BUS_Z]} tone="paper" lift={14}>
          {labels.aodb.integration}
        </IsoTag>
      </Rise>
    </Layer>
  );
}

// ===================
// RMS: техника съезжается к двум стоянкам в кадре
// ===================

interface Trip {
  kind: VehicleKind;
  path: readonly Vec3[];
  duration: number;
  offset: number;
  stop: Vec3;
  minutes: number;
}

const depotY = DEPOT.y + DEPOT.d / 2;
const trip = (kind: VehicleKind, depotX: number, laneX: number, stopY: number, duration: number, offset: number, minutes: number): Trip => ({
  kind,
  path: [
    [depotX, depotY, 0],
    [depotX, SERVICE_ROAD_Y, 0],
    [laneX, SERVICE_ROAD_Y, 0],
    [laneX, stopY, 0],
  ],
  duration,
  offset,
  stop: [laneX, stopY, 0],
  minutes,
});

export const TRIPS: readonly Trip[] = [
  trip('tug', DEPOT.x + 20, STANDS[1], 594, 18, 0.05, 4),
  trip('fuel', DEPOT.x + 55, STANDS[1] + 84, 520, 20, 0.35, 3),
  trip('loader', DEPOT.x + 90, STANDS[2] + 14, 594, 17, 0.6, 2),
  trip('bus', DEPOT.x + 125, STANDS[1] - 80, 560, 22, 0.2, 5),
];

/** Доля периода, которую машина стоит в концах пути (поровну в депо и у борта) */
const TRIP_DWELL = 0.4;

/** Машины рисуются в порядке «художника» после самолётов и ангара */
export function ServiceVehicles({ active }: { active: boolean }) {
  return (
    <g aria-hidden="true">
      {TRIPS.map((t) => (
        <Mover key={t.kind} path={t.path} duration={t.duration} offset={t.offset} yoyo dwell={TRIP_DWELL} active={active}>
          {(pose: MoverPose) => <Vehicle kind={t.kind} pose={pose} />}
        </Mover>
      ))}
    </g>
  );
}

const DISPATCHER: Vec3 = [STANDS[1] + 80, 470, 120];

/**
 * Фаза рейса по кругу `Mover` в режиме yoyo, 0 — машина вернулась в депо:
 * стоянка в депо → путь к борту → у борта (с 0.5) → обратный путь (с 0.7).
 */
const TRIP_SHIFT = TRIP_DWELL / 4;
const TRIP_ARRIVE = 0.5;
/** Бирка у борта гаснет, когда машина уезжает обратно, и проявляется к её возвращению в депо — уже с полным временем */
const TAG_FADE = { from: 0.7, to: 0.75, back: 0.95 } as const;

const tripPhase = (time: number, t: Trip): number => (time / t.duration + t.offset + TRIP_SHIFT) % 1;

/** Сколько минут до прибытия показывает бирка: 0 — машина у борта */
function etaAt(phase: number, minutes: number): number {
  if (phase < TRIP_ARRIVE) return Math.max(1, Math.ceil(((TRIP_ARRIVE - phase) / TRIP_ARRIVE) * minutes));
  return phase < TAG_FADE.to ? 0 : minutes;
}

function tagOpacity(phase: number): number {
  if (phase < TAG_FADE.from) return 1;
  if (phase < TAG_FADE.to) return 1 - (phase - TAG_FADE.from) / (TAG_FADE.to - TAG_FADE.from);
  if (phase < TAG_FADE.back) return 0;
  return (phase - TAG_FADE.back) / (1 - TAG_FADE.back);
}

/**
 * Таймер до приезда техники. Минуты — состояние (меняются раз в пару секунд),
 * прозрачность бирок пишется в атрибут покадрово, без React.
 */
function useTripEta(active: boolean): { eta: readonly number[]; tagRefs: RefObject<(SVGGElement | null)[]> } {
  const reduced = useReducedMotion();
  const [eta, setEta] = useState<readonly number[]>(() => TRIPS.map((t) => t.minutes));
  const last = useRef(eta.join());
  const tagRefs = useRef<(SVGGElement | null)[]>([]);
  useTicker((time) => {
    const next = TRIPS.map((t, i) => {
      const phase = tripPhase(time, t);
      tagRefs.current[i]?.setAttribute('opacity', String(round2(tagOpacity(phase))));
      return etaAt(phase, t.minutes);
    });
    const key = next.join();
    if (key === last.current) return;
    last.current = key;
    setEta(next);
  }, active && !reduced);
  return { eta: reduced ? TRIPS.map((t) => t.minutes) : eta, tagRefs };
}

export function RmsLayer({ active, labels }: { active: boolean; labels: SceneLabels }) {
  const { eta, tagRefs } = useTripEta(active);
  return (
    <Layer active={active}>
      {TRIPS.map((t, i) => (
        <g key={t.kind}>
          <IsoLine
            ink="hair"
            dashed
            points={[
              DISPATCHER,
              [t.stop[0], t.stop[1], 16],
            ]}
          />
          <Pulse at={t.stop} r={18} tone="signal" active={active} delay={i * 0.6} />
          <Rise delay={0.3 + i * 0.12}>
            <g
              ref={(el) => {
                tagRefs.current[i] = el;
              }}
            >
              <IsoTag at={[t.stop[0], t.stop[1], 18]} lift={14} tone={eta[i] === 0 ? 'signal' : 'paper'}>
                {eta[i] === 0 ? labels.rms.arrived : `${eta[i]} ${labels.rms.travel}`}
              </IsoTag>
            </g>
          </Rise>
        </g>
      ))}
      <Prism x={DISPATCHER[0] - 10} y={DISPATCHER[1] - 10} z={DISPATCHER[2] - 5} w={20} d={20} h={10} r={10} tone="signal" hatch={false} />
      <Rise delay={0.2}>
        <IsoTag at={[DISPATCHER[0], DISPATCHER[1], DISPATCHER[2] + 6]} tone="signal" lift={18}>
          {labels.rms.dispatcher}
        </IsoTag>
      </Rise>
    </Layer>
  );
}

// ===================
// Coreon: диаграмма Ганта над перроном, задачи уходят на исполнителей
// ===================

const BOARD = { x: STANDS[1] - 60, y: 400, w: 520, d: 102, z: 150 } as const;
const LANE_D = 26;
const LANE_GAP = 6;

interface Bar {
  lane: number;
  x0: number;
  x1: number;
  tone: 'signal' | 'brand' | 'ok';
  target: number;
}

const BARS: readonly Bar[] = [
  { lane: 0, x0: 110, x1: 230, tone: 'signal', target: 0 },
  { lane: 0, x0: 300, x1: 400, tone: 'ok', target: 0 },
  { lane: 1, x0: 150, x1: 310, tone: 'signal', target: 1 },
  { lane: 1, x0: 360, x1: 490, tone: 'ok', target: 1 },
  { lane: 2, x0: 100, x1: 190, tone: 'ok', target: 2 },
  { lane: 2, x0: 250, x1: 420, tone: 'signal', target: 2 },
];

const laneY = (lane: number) => BOARD.y + LANE_GAP + lane * (LANE_D + LANE_GAP);
/** Исполнители стоят у бортов, рядом с остановками техники */
const WORKERS: readonly Vec3[] = [
  [TRIPS[0].stop[0] + 24, 600, 0],
  [TRIPS[1].stop[0] + 20, 548, 0],
  [TRIPS[2].stop[0] + 26, 600, 0],
];
/**
 * Исполнители у остановок тягача и погрузчика — на пути техники: машина должна проезжать
 * поверх них, поэтому они рисуются до техники. Исполнитель у топливозаправщика стоит
 * в стороне и остаётся в общем слое, над машинами.
 */
const GROUND_WORKERS: readonly number[] = [0, 2];

function Worker({ at, index }: { at: Vec3; index: number }) {
  return (
    <g>
      <Prism x={at[0] - 3} y={at[1] - 3} w={6} d={6} h={11} r={3} tone="ink" ink="hair" hatch={false} />
      <Beacon at={[at[0], at[1], 15]} tone="signal" delay={index * 0.8} />
    </g>
  );
}

/** Исполнители Coreon, которых техника перекрывает (рисуются до `ServiceVehicles`) */
export function CoreonCrew({ active }: { active: boolean }) {
  return (
    <Layer active={active}>
      {GROUND_WORKERS.map((i) => (
        <Worker key={i} at={WORKERS[i]} index={i} />
      ))}
    </Layer>
  );
}
const PLAYHEAD_FROM = BOARD.x + 100;
const PLAYHEAD_TO = BOARD.x + BOARD.w - 20;
const PLAYHEAD_PATH: Vec3[] = [
  [PLAYHEAD_FROM, 0, 0],
  [PLAYHEAD_TO, 0, 0],
];
const PLAYHEAD_DURATION = 12;
/** Линия «сейчас» проявляется в начале шкалы и гаснет в конце — без скачка назад */
const PLAYHEAD_FADE = 0.05;
const PLAYHEAD_H = 22;

/**
 * Какие задачи уже позади линии «сейчас» (битовая маска по индексу в BARS).
 * Время тикера общее со сценой, поэтому положение совпадает с `Mover`; состояние
 * меняется только когда линия проходит конец задачи.
 */
function useDoneBars(active: boolean): number {
  const reduced = useReducedMotion();
  const [mask, setMask] = useState(0);
  const last = useRef(0);
  useTicker((time) => {
    const raw = (time / PLAYHEAD_DURATION) % 1;
    const x = PLAYHEAD_FROM + (PLAYHEAD_TO - PLAYHEAD_FROM) * raw;
    let next = 0;
    BARS.forEach((bar, i) => {
      if (BOARD.x + bar.x1 <= x) next |= 1 << i;
    });
    if (next === last.current) return;
    last.current = next;
    setMask(next);
  }, active && !reduced);
  return reduced ? 0 : mask;
}

export function CoreonLayer({ active, labels }: { active: boolean; labels: SceneLabels }) {
  const done = useDoneBars(active);
  return (
    <Layer active={active}>
      {[BOARD.x + 10, BOARD.x + BOARD.w - 10].map((x) => (
        <IsoLine
          key={x}
          ink="hair"
          dashed
          points={[
            [x, BOARD.y + BOARD.d, 0],
            [x, BOARD.y + BOARD.d, BOARD.z],
          ]}
        />
      ))}
      <Plate x={BOARD.x} y={BOARD.y} z={BOARD.z} w={BOARD.w} d={BOARD.d} r={8} tone="paper" />
      {labels.coreon.lanes.map((lane, i) => (
        <g key={lane}>
          <Plate x={BOARD.x + 8} y={laneY(i)} z={BOARD.z} w={BOARD.w - 16} d={LANE_D} r={4} tone="mark" ink="hair" />
          <IsoLabel at={[BOARD.x + 16, laneY(i) + LANE_D - 7, BOARD.z]} face="top" size={13}>
            {lane}
          </IsoLabel>
        </g>
      ))}
      {BARS.map((bar, i) => (
        <Rise key={i} delay={0.2 + i * 0.12}>
          {/* Выполненные задачи (левее линии «сейчас») приглушаются */}
          <g className={classNames(cls.bar, { [cls.barDone]: (done & (1 << i)) !== 0 })}>
            <Prism
              x={BOARD.x + bar.x0}
              y={laneY(bar.lane) + 5}
              z={BOARD.z}
              w={bar.x1 - bar.x0}
              d={LANE_D - 10}
              h={5}
              r={4}
              tone={bar.tone === 'ok' ? 'ok' : 'signal'}
              ink="hair"
              hatch={false}
            />
          </g>
        </Rise>
      ))}
      {/* Одна задача за раз «падает» на исполнителя */}
      {BARS.filter((_, i) => i % 2 === 0).map((bar, i) => {
        const worker = WORKERS[bar.target];
        return (
          <Beads
            key={i}
            route={[
              [BOARD.x + (bar.x0 + bar.x1) / 2, laneY(bar.lane) + LANE_D / 2, BOARD.z],
              [worker[0], worker[1], 14],
            ]}
            count={1}
            speed={50}
            tone="signal"
            active={active}
            phase={i / 3}
          />
        );
      })}
      {WORKERS.map((w, i) => (GROUND_WORKERS.includes(i) ? null : <Worker key={i} at={w} index={i} />))}
      {/* Линия «сейчас»: пастельная стенка и бирка едут вместе (координаты от x = 0) */}
      <Mover path={PLAYHEAD_PATH} duration={PLAYHEAD_DURATION} active={active} fade={PLAYHEAD_FADE}>
        {() => (
          <g>
            <Wall from={[0, BOARD.y + 2]} to={[0, BOARD.y + BOARD.d - 2]} z={BOARD.z} h={PLAYHEAD_H} tone="signalSoft" face="right" ink="hair" />
            <Rise delay={0.5}>
              <IsoTag at={[0, BOARD.y + 2, BOARD.z + PLAYHEAD_H]} lift={12}>
                {labels.coreon.now}
              </IsoTag>
            </Rise>
          </g>
        )}
      </Mover>
      <Rise delay={0.2}>
        {/* У передней кромки доски: по задней едет бирка «Сейчас» и наезжала бы на эту */}
        <IsoTag at={[BOARD.x + BOARD.w - 50, BOARD.y + BOARD.d, BOARD.z]} tone="signal" lift={16}>
          Coreon
        </IsoTag>
      </Rise>
    </Layer>
  );
}
