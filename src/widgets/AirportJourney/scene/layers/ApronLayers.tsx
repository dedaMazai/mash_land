'use client';

import { Beacon, Beads, IsoLabel, IsoLine, IsoTag, Mover, Plate, Prism, Pulse, Wall, type MoverPose } from '@/src/shared/ui/Iso';
import type { Vec3 } from '@/src/shared/lib/iso';
import {
  DEPOT,
  HANGAR,
  HUB,
  OFFICE,
  OFFICE_FLOORS,
  OFFICE_FLOOR_H,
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

// ===================
// AODB: из хаба во все службы уходят линии данных
// ===================

const HUB_TOP: Vec3 = [HUB.x + HUB.w / 2, HUB.y + HUB.d / 2, HUB.h + 12];
const BUS_Z = 92;
const HIGH_BUS_Z = 136;
const hx = HUB_TOP[0];

const AODB_ROUTES: readonly (readonly Vec3[])[] = [
  // Терминал
  [HUB_TOP, [hx, 340, BUS_Z], [600, 340, BUS_Z], [600, 340, TERMINAL.h + 8]],
  // КДП
  [HUB_TOP, [hx, 320, BUS_Z], [TOWER.x + 15, 320, BUS_Z], [TOWER.x + 15, 320, TOWER.h + 2]],
  // Ангар
  [HUB_TOP, [hx, 365, BUS_Z], [HANGAR.x + 80, 365, BUS_Z], [HANGAR.x + 80, HANGAR.y + 70, BUS_Z], [HANGAR.x + 80, HANGAR.y + 70, HANGAR.h + 14]],
  // Парковка
  [HUB_TOP, [hx, 300, BUS_Z], [hx, 120, BUS_Z], [PARKING.x + 170, 120, BUS_Z], [PARKING.x + 170, 120, 8]],
  // Административный корпус
  [
    HUB_TOP,
    [hx, 310, HIGH_BUS_Z],
    [OFFICE.x + 55, 310, HIGH_BUS_Z],
    [OFFICE.x + 55, OFFICE.y + 50, HIGH_BUS_Z],
    [OFFICE.x + 55, OFFICE.y + 50, OFFICE_FLOORS * OFFICE_FLOOR_H + 8],
  ],
  // Перрон
  [HUB_TOP, [hx, 380, BUS_Z], [hx, STAND_CENTER_Y, BUS_Z], [STANDS[1], STAND_CENTER_Y, BUS_Z], [STANDS[1], STAND_CENTER_Y, 22]],
];

export function AodbLayer({ active, labels }: { active: boolean; labels: SceneLabels }) {
  return (
    <Layer active={active}>
      {AODB_ROUTES.map((route, i) => (
        <Beads key={i} route={route} count={1} speed={60} size={5} tone="signal" active={active} phase={i / AODB_ROUTES.length} />
      ))}
      <Pulse at={[hx, HUB_TOP[1], HUB.h]} r={70} tone="signal" active={active} />
      <Rise delay={0.2}>
        <IsoTag at={[hx, HUB_TOP[1], HUB.h + 30]} tone="signal" lift={30}>
          AODB
        </IsoTag>
      </Rise>
      <Rise delay={0.5}>
        <IsoTag at={[hx + 200, 340, BUS_Z]} tone="paper" lift={14}>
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

/** Машины рисуются в порядке «художника» после самолётов и ангара */
export function ServiceVehicles({ active }: { active: boolean }) {
  return (
    <g aria-hidden="true">
      {TRIPS.map((t) => (
        <Mover key={t.kind} path={t.path} duration={t.duration} offset={t.offset} yoyo dwell={0.4} active={active}>
          {(pose: MoverPose) => <Vehicle kind={t.kind} pose={pose} />}
        </Mover>
      ))}
    </g>
  );
}

const DISPATCHER: Vec3 = [STANDS[1] + 80, 470, 120];

export function RmsLayer({ active, labels }: { active: boolean; labels: SceneLabels }) {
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
            <IsoTag at={[t.stop[0], t.stop[1], 18]} lift={14}>
              {`${t.minutes} ${labels.rms.travel}`}
            </IsoTag>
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
const PLAYHEAD_PATH: Vec3[] = [
  [BOARD.x + 100, 0, 0],
  [BOARD.x + BOARD.w - 20, 0, 0],
];

export function CoreonLayer({ active, labels }: { active: boolean; labels: SceneLabels }) {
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
      {WORKERS.map((w, i) => (
        <g key={i}>
          <Prism x={w[0] - 3} y={w[1] - 3} w={6} d={6} h={11} r={3} tone="ink" ink="hair" hatch={false} />
          <Beacon at={[w[0], w[1], 15]} tone="signal" delay={i * 0.8} />
        </g>
      ))}
      <Mover path={PLAYHEAD_PATH} duration={12} active={active}>
        {() => <Wall from={[0, BOARD.y + 2]} to={[0, BOARD.y + BOARD.d - 2]} z={BOARD.z} h={22} tone="signalSoft" face="right" ink="hair" />}
      </Mover>
      <Rise delay={0.2}>
        <IsoTag at={[BOARD.x + BOARD.w - 60, BOARD.y, BOARD.z + 4]} tone="signal" lift={16}>
          Coreon
        </IsoTag>
      </Rise>
      <Rise delay={0.5}>
        <IsoTag at={[BOARD.x + 150, BOARD.y, BOARD.z + 4]} lift={16}>
          {labels.coreon.now}
        </IsoTag>
      </Rise>
    </Layer>
  );
}
