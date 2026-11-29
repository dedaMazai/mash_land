'use client';

import { Beacon, Beads, IsoLabel, IsoLine, IsoTag, Mover, Plate, Prism, Pulse, Wall, type MoverPose } from '@/src/shared/ui/Iso';
import type { Vec3 } from '@/src/shared/lib/iso';
import { DEPOT, HUB, SERVICE_ROAD_Y, STANDS, STAND_CENTER_Y, TERMINAL, TOWER, HANGAR, OFFICE, OFFICE_FLOORS, OFFICE_FLOOR_H, PARKING, RUNWAY, RUNWAY_CENTER_Y } from '../../model/layout';
import type { SceneLabels } from '../../model/labels';
import { Vehicle, type VehicleKind } from '../parts/Vehicle';
import { Layer, Rise } from './common';

// ===================
// AODB: шина данных от хаба ко всем службам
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
  [HUB_TOP, [hx, 360, BUS_Z], [HANGAR.x + 80, 360, BUS_Z], [HANGAR.x + 80, HANGAR.y + 70, BUS_Z], [HANGAR.x + 80, HANGAR.y + 70, HANGAR.h + 14]],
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

const SLOT_COUNT = 7;
const SLOT_STEP = 120;

export function AodbLayer({ active, labels }: { active: boolean; labels: SceneLabels }) {
  return (
    <Layer active={active}>
      {AODB_ROUTES.map((route, i) => (
        <g key={i}>
          <Beads route={route} count={3} speed={140} tone="signal" active={active} phase={i * 0.13} />
          <Beads route={[...route].reverse()} count={2} speed={110} tone="brand" active={active} track={false} phase={i * 0.21} />
        </g>
      ))}
      <Pulse at={[hx, HUB_TOP[1], HUB.h]} r={60} tone="brand" active={active} />
      {/* Координация расписания: слоты на ВПП загораются по очереди */}
      {Array.from({ length: SLOT_COUNT }, (_, i) => (
        <Rise key={i} delay={0.4 + i * 0.12}>
          <Plate x={RUNWAY.x + 180 + i * SLOT_STEP} y={RUNWAY_CENTER_Y - 14} w={70} d={28} r={3} tone={i % 3 === 1 ? 'signal' : 'brand'} ink="hair" />
        </Rise>
      ))}
      <Rise delay={0.3}>
        <IsoTag at={[hx, HUB_TOP[1], HUB.h + 40]} tone="brand" lift={34}>
          AODB
        </IsoTag>
      </Rise>
      <Rise delay={0.9}>
        <IsoTag at={[RUNWAY.x + 420, RUNWAY_CENTER_Y, 0]} tone="paper">
          {labels.aodb.schedule}
        </IsoTag>
      </Rise>
      <Rise delay={0.6}>
        <IsoTag at={[640, 340, BUS_Z]} tone="signal">
          {labels.aodb.integration}
        </IsoTag>
      </Rise>
    </Layer>
  );
}

// ===================
// RMS: наземная техника едет от базы к стоянкам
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

const TRIPS: readonly Trip[] = [
  trip('tug', DEPOT.x + 20, STANDS[0], 586, 15, 0.05, 4),
  trip('fuel', DEPOT.x + 50, STANDS[1] + 82, 520, 17, 0.3, 3),
  trip('loader', DEPOT.x + 80, STANDS[2] + 12, 590, 14, 0.55, 2),
  trip('bus', DEPOT.x + 110, STANDS[0] + 80, 560, 19, 0.15, 5),
  trip('catering', DEPOT.x + 140, STANDS[2] + 82, 524, 16, 0.7, 3),
];

/** Машины рисуются в порядке «художника» после самолётов и ангара */
export function ServiceVehicles({ active }: { active: boolean }) {
  return (
    <g aria-hidden="true">
      {/* Техника на базе видна всегда, движется — в зонах RMS и Coreon */}
      {TRIPS.map((t) => (
        <Mover key={t.kind} path={t.path} duration={t.duration} offset={t.offset} yoyo dwell={0.35} active={active}>
          {(pose: MoverPose) => <Vehicle kind={t.kind} pose={pose} />}
        </Mover>
      ))}
    </g>
  );
}

const DISPATCHER: Vec3 = [620, 470, 150];

export function RmsLayer({ active, labels }: { active: boolean; labels: SceneLabels }) {
  return (
    <Layer active={active}>
      {TRIPS.map((t, i) => (
        <g key={t.kind}>
          <Beads route={[DISPATCHER, [t.stop[0], t.stop[1], 14]]} count={2} speed={70} tone="signal" active={active} phase={i * 0.2} />
          <Pulse at={t.stop} r={14} tone="signal" active={active} delay={i * 0.3} rings={1} />
          <Rise delay={0.5 + i * 0.12}>
            <IsoTag at={[t.stop[0], t.stop[1], 16]} lift={12}>
              {`${t.minutes} ${labels.rms.travel}`}
            </IsoTag>
          </Rise>
        </g>
      ))}
      <Prism x={DISPATCHER[0] - 9} y={DISPATCHER[1] - 9} z={DISPATCHER[2] - 4} w={18} d={18} h={10} r={9} tone="navy" hatch={false} />
      <Pulse at={DISPATCHER} r={34} tone="brand" active={active} />
      <Rise delay={0.3}>
        <IsoTag at={[DISPATCHER[0], DISPATCHER[1], DISPATCHER[2] + 8]} tone="brand" lift={16}>
          {labels.rms.dispatcher}
        </IsoTag>
      </Rise>
    </Layer>
  );
}

// ===================
// Coreon: диаграмма Ганта над перроном, задачи «падают» на исполнителей
// ===================

const BOARD = { x: 330, y: 400, w: 560, d: 96, z: 170 } as const;
const LANE_D = 24;
const LANE_GAP = 6;

interface Bar {
  lane: number;
  x0: number;
  x1: number;
  tone: 'signal' | 'brand' | 'ok';
  target: number;
}

const BARS: readonly Bar[] = [
  { lane: 0, x0: 120, x1: 220, tone: 'signal', target: 0 },
  { lane: 0, x0: 300, x1: 380, tone: 'brand', target: 0 },
  { lane: 1, x0: 160, x1: 300, tone: 'brand', target: 1 },
  { lane: 1, x0: 380, x1: 520, tone: 'ok', target: 1 },
  { lane: 2, x0: 90, x1: 170, tone: 'ok', target: 2 },
  { lane: 2, x0: 250, x1: 410, tone: 'signal', target: 2 },
];

const laneY = (lane: number) => BOARD.y + LANE_GAP + lane * (LANE_D + LANE_GAP);
const WORKERS: readonly Vec3[] = [
  [STANDS[0] + 22, 590, 0],
  [STANDS[1] + 64, 540, 0],
  [STANDS[2] + 30, 596, 0],
];
const PLAYHEAD_PATH: Vec3[] = [
  [BOARD.x + 20, 0, 0],
  [BOARD.x + BOARD.w - 20, 0, 0],
];

export function CoreonLayer({ active, labels }: { active: boolean; labels: SceneLabels }) {
  return (
    <Layer active={active}>
      {/* Опорные «тросы» доски */}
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
      <Plate x={BOARD.x} y={BOARD.y} z={BOARD.z} w={BOARD.w} d={BOARD.d} r={6} tone="paper" />
      {labels.coreon.lanes.map((lane, i) => (
        <g key={lane}>
          <Plate x={BOARD.x + 8} y={laneY(i)} z={BOARD.z} w={BOARD.w - 16} d={LANE_D} r={3} tone="mark" ink="hair" dashed />
          <IsoLabel at={[BOARD.x + 14, laneY(i) + LANE_D - 7, BOARD.z]} face="top" size={8}>
            {lane}
          </IsoLabel>
        </g>
      ))}
      {BARS.map((bar, i) => (
        <Rise key={i} delay={0.35 + i * 0.14}>
          <Prism x={BOARD.x + bar.x0} y={laneY(bar.lane) + 5} z={BOARD.z} w={bar.x1 - bar.x0} d={LANE_D - 10} h={4} r={3} tone={bar.tone} ink="hair" hatch={false} />
        </Rise>
      ))}
      {/* Задачи уходят на мобильные исполнителей */}
      {BARS.filter((_, i) => i % 2 === 1).map((bar, i) => {
        const worker = WORKERS[bar.target];
        return (
          <Beads
            key={i}
            route={[
              [BOARD.x + (bar.x0 + bar.x1) / 2, laneY(bar.lane) + LANE_D / 2, BOARD.z],
              [worker[0], worker[1], 12],
            ]}
            count={2}
            speed={80}
            tone={bar.tone === 'ok' ? 'ok' : bar.tone}
            active={active}
            phase={i * 0.3}
          />
        );
      })}
      {WORKERS.map((w, i) => (
        <g key={i}>
          <Prism x={w[0] - 2} y={w[1] - 2} w={4} d={4} h={7} r={2} tone="navy" ink="hair" hatch={false} />
          <Beacon at={[w[0], w[1], 12]} tone="brand" period={1.1} delay={i * 0.35} />
        </g>
      ))}
      <Mover path={PLAYHEAD_PATH} duration={9} active={active}>
        {() => (
          <Wall from={[0, BOARD.y + 2]} to={[0, BOARD.y + BOARD.d - 2]} z={BOARD.z} h={18} tone="signalSoft" face="right" ink="hair" />
        )}
      </Mover>
      <Rise delay={0.2}>
        <IsoTag at={[BOARD.x + BOARD.w - 40, BOARD.y, BOARD.z + 4]} tone="signal" lift={14}>
          Coreon
        </IsoTag>
      </Rise>
      <Rise delay={0.6}>
        <IsoTag at={[BOARD.x + 60, BOARD.y, BOARD.z + 4]} lift={14}>
          {labels.coreon.now}
        </IsoTag>
      </Rise>
    </Layer>
  );
}
