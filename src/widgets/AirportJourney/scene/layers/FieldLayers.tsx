'use client';

import { Beacon, Beads, IsoLabel, IsoLine, IsoTag, Mover, Plate, Prism, Pulse, type MoverPose } from '@/src/shared/ui/Iso';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import { project, round2, toPath, type Vec2, type Vec3 } from '@/src/shared/lib/iso';
import {
  APRON,
  DEPOT,
  FORECAST_YARD,
  HANGAR,
  HUB,
  OFFICE,
  OFFICE_FLOORS,
  OFFICE_FLOOR_H,
  PARKING,
  PARKING_CAMERA,
  PARKING_COLS,
  PARKING_GATE,
  PARKING_ROWS,
  PARKING_SPOT,
  ROAD,
  RUNWAY,
  RUNWAY_CENTER_Y,
  STANDS,
  STAND_CENTER_Y,
  TAXIWAY,
  TERMINAL,
  TOWER,
} from '../../model/layout';
import type { SceneLabels } from '../../model/labels';
import { Aircraft } from '../parts/Aircraft';
import { Vehicle } from '../parts/Vehicle';
import { Layer, Rise, useGrow } from './common';
import cls from '../AirportScene.module.scss';

// ===================
// ИИ-прогноз: столбцы «факт» дорастают до штриховых «прогноз»
// ===================

const BAR = { w: 18, d: 28, step: 27, y: FORECAST_YARD.y + 70 } as const;
const FORECAST = [44, 60, 54, 78, 92, 86, 108] as const;
const FACT_RATIO = [0.99, 1.01, 0.995, 0.99, 1.0, 0.985, 0.99] as const;

export function ForecastLayer({ active, labels }: { active: boolean; labels: SceneLabels }) {
  const grow = useGrow(active);
  const x0 = FORECAST_YARD.x + 16;
  const tops: Vec3[] = FORECAST.map((h, i) => [x0 + i * BAR.step + BAR.w / 2, BAR.y + BAR.d / 2, h]);

  return (
    <Layer active={active}>
      <Beads
        route={[
          [HUB.x + 50, HUB.y + HUB.d, 6],
          [HUB.x + 50, BAR.y - 20, 6],
          [x0, BAR.y - 20, 6],
        ]}
        count={4}
        speed={60}
        tone="brand"
        active={active}
      />
      {FORECAST.map((h, i) => {
        const x = x0 + i * BAR.step;
        const fact = Math.max(1, h * FACT_RATIO[i] * grow);
        return (
          <g key={i}>
            <Prism x={x} y={BAR.y} w={BAR.w} d={BAR.d} h={fact} r={2} tone={i >= 4 ? 'signal' : 'brand'} ink="hair" />
            <Prism x={x} y={BAR.y} w={BAR.w} d={BAR.d} h={h} r={2} tone="ghost" ink="hair" dashed hatch={false} />
          </g>
        );
      })}
      <IsoLine points={tops} ink="bold" dashed className={cls.forecastLine} />
      <Rise delay={0.4}>
        <IsoTag at={tops[1]} lift={14}>
          {labels.forecast.fact}
        </IsoTag>
      </Rise>
      <Rise delay={0.8}>
        <IsoTag at={tops[6]} tone="signal" lift={16}>
          {labels.forecast.accuracy}
        </IsoTag>
      </Rise>
      <Rise delay={1.1}>
        <IsoTag at={tops[4]} tone="brand" lift={34}>
          {labels.forecast.forecast}
        </IsoTag>
      </Rise>
      <IsoLabel at={[FORECAST_YARD.x + 12, FORECAST_YARD.y + FORECAST_YARD.d - 12, 0]} face="top" size={10}>
        AI · FORECAST
      </IsoLabel>
    </Layer>
  );
}

// ===================
// ГИС: слой-карта над полем, руление по маршруту, орнитология
// ===================

const MAP_Z = 70;
const TAXI_ROUTE: Vec3[] = [
  [APRON.x + APRON.w - 65, APRON.y + APRON.d - 20, 0],
  [APRON.x + APRON.w - 65, TAXIWAY.y + TAXIWAY.d / 2, 0],
  [TAXIWAY.x + 35, TAXIWAY.y + TAXIWAY.d / 2, 0],
  [TAXIWAY.x + 35, RUNWAY_CENTER_Y, 0],
];

const BIRD_PATH: Vec3[] = [
  [260, RUNWAY.y + 160, 70],
  [1280, RUNWAY.y - 60, 90],
];
const BIRDS: readonly Vec2[] = [
  [0, 0],
  [14, -6],
  [-12, -8],
  [24, 4],
  [6, 10],
];
const BIRD_WING = 4;

const birdPath = ([bx, by]: Vec2) =>
  `M${bx - BIRD_WING} ${by - 2}Q${bx - BIRD_WING / 2} ${by - 4} ${bx} ${by}Q${bx + BIRD_WING / 2} ${by - 4} ${bx + BIRD_WING} ${by - 2}`;

interface Pin {
  at: Vec3;
  tone: 'ok' | 'signal' | 'brand';
}

const PINS: readonly Pin[] = [
  { at: [HANGAR.x + 80, HANGAR.y + HANGAR.d, 0], tone: 'ok' },
  { at: [STANDS[1], STAND_CENTER_Y + 60, 0], tone: 'signal' },
  { at: [TOWER.x + 15, TOWER.y + TOWER.d, 0], tone: 'ok' },
  { at: [520, RUNWAY.y, 0], tone: 'signal' },
  { at: [DEPOT.x + 60, DEPOT.y + DEPOT.d, 0], tone: 'brand' },
];
const PIN_H = 34;

export function GisLayer({ active, labels }: { active: boolean; labels: SceneLabels }) {
  const leaders: Vec2[] = [
    [RUNWAY.x, RUNWAY.y + RUNWAY.d],
    [RUNWAY.x + RUNWAY.w, RUNWAY.y + RUNWAY.d],
    [APRON.x, APRON.y],
    [APRON.x + APRON.w, APRON.y],
  ];
  return (
    <Layer active={active}>
      {leaders.map(([x, y]) => (
        <IsoLine
          key={`${x}-${y}`}
          ink="hair"
          dashed
          points={[
            [x, y, 0],
            [x, y, MAP_Z],
          ]}
        />
      ))}
      <Plate x={RUNWAY.x} y={RUNWAY.y} z={MAP_Z} w={RUNWAY.w} d={RUNWAY.d} r={4} tone="ghost" dashed />
      <Plate x={TAXIWAY.x} y={TAXIWAY.y} z={MAP_Z} w={TAXIWAY.w} d={TAXIWAY.d} r={4} tone="ghost" dashed />
      <Plate x={APRON.x} y={APRON.y} z={MAP_Z} w={APRON.w} d={APRON.d} r={6} tone="ghost" dashed />
      <Beads route={TAXI_ROUTE.map(([x, y]) => [x, y, MAP_Z] as Vec3)} count={6} speed={70} tone="brand" active={active} />
      {PINS.map((pin, i) => (
        <g key={i}>
          <IsoLine
            ink="hair"
            points={[
              pin.at,
              [pin.at[0], pin.at[1], PIN_H],
            ]}
          />
          <Beacon at={[pin.at[0], pin.at[1], PIN_H]} size={2.6} tone={pin.tone} period={1.8} delay={i * 0.25} />
          <Pulse at={pin.at} r={12} tone={pin.tone === 'signal' ? 'signal' : pin.tone === 'ok' ? 'ok' : 'brand'} active={active} rings={1} delay={i * 0.4} />
        </g>
      ))}
      {/* Птицы над ВПП */}
      <Mover path={BIRD_PATH} duration={16} active={active}>
        {() => (
          <g>
            {BIRDS.map((b, i) => (
              <path key={i} className={cls.bird} d={birdPath(b)} />
            ))}
          </g>
        )}
      </Mover>
      <Pulse at={[760, RUNWAY_CENTER_Y, 0]} r={70} tone="alert" active={active} period={3} />
      <Rise delay={0.5}>
        <IsoTag at={[760, RUNWAY.y + RUNWAY.d, 0]} tone="signal" lift={20}>
          {labels.gis.birds}
        </IsoTag>
      </Rise>
      <Rise delay={0.3}>
        <IsoTag at={[APRON.x + 60, APRON.y, MAP_Z]} tone="brand" lift={14}>
          {labels.gis.layer}
        </IsoTag>
      </Rise>
    </Layer>
  );
}

/** Самолёт, рулящий со стоянки к ВПП (в зоне ГИС) */
export function TaxiingAircraft({ active }: { active: boolean }) {
  return (
    <Layer active={active}>
      <Mover path={TAXI_ROUTE} duration={26} active={active} dwell={0.1}>
        {(pose: MoverPose) => <Aircraft pose={pose} tail="brand" />}
      </Mover>
    </Layer>
  );
}

// ===================
// РОСА: метеособытие над ВПП, чек-лист, оповещение служб
// ===================

const CLOUD = { x: 1010, y: 760, z: 160 } as const;
const RAIN: readonly Vec2[] = [
  [1030, 790],
  [1060, 775],
  [1090, 800],
  [1120, 785],
  [1150, 805],
  [1075, 820],
  [1045, 812],
];
const INCIDENT: Vec3 = [1090, RUNWAY_CENTER_Y, 0];
const TOWER_CAB: Vec3 = [TOWER.x + 15, TOWER.y + 15, TOWER.h + 10];
const NOTIFY_TARGETS: readonly Vec3[] = [
  [HANGAR.x + 80, HANGAR.y + 70, HANGAR.h + 12],
  [DEPOT.x + 75, DEPOT.y + 26, 10],
  [STANDS[2], STAND_CENTER_Y, 20],
  INCIDENT,
];
const CHECKLIST = { x: 820, y: 590, z: 130, w: 120, d: 70 } as const;
const CHECK_ROWS = 4;

function boltPath(): string {
  const p = (x: number, y: number, z: number) => project(x, y, z);
  const pts = [p(1080, 790, 150), p(1072, 792, 110), p(1084, 790, 104), p(1074, 795, 60), p(1094, 788, 112), p(1082, 790, 118)];
  return toPath(pts);
}

export function RosaLayer({ active, labels }: { active: boolean; labels: SceneLabels }) {
  return (
    <Layer active={active}>
      {RAIN.map(([x, y], i) => (
        <IsoLine
          key={i}
          className={cls.rain}
          ink="none"
          points={[
            [x, y, CLOUD.z - 4],
            [x, y, 0],
          ]}
        />
      ))}
      <path className={classNames(cls.bolt, cls.flash)} d={boltPath()} />
      <Prism x={CLOUD.x} y={CLOUD.y + 10} z={CLOUD.z} w={110} d={56} h={16} r={24} tone="paper" />
      <Prism x={CLOUD.x + 30} y={CLOUD.y - 8} z={CLOUD.z + 10} w={90} d={50} h={16} r={24} tone="paper" />
      <Prism x={CLOUD.x + 60} y={CLOUD.y + 26} z={CLOUD.z + 6} w={96} d={46} h={14} r={22} tone="paper" />
      <Pulse at={INCIDENT} r={40} tone="alert" active={active} rings={3} period={2} />
      {NOTIFY_TARGETS.map((target, i) => (
        <Beads key={i} route={[TOWER_CAB, [TOWER_CAB[0], TOWER_CAB[1], TOWER_CAB[2] + 30], [target[0], target[1], TOWER_CAB[2] + 30], target]} count={2} speed={150} tone="signal" active={active} phase={i * 0.22} />
      ))}
      {/* Чек-лист действий, пункты закрываются по очереди */}
      <Rise delay={0.2}>
        <Prism x={CHECKLIST.x} y={CHECKLIST.y} z={CHECKLIST.z} w={CHECKLIST.w} d={CHECKLIST.d} h={4} r={6} tone="paper" />
        <IsoLabel at={[CHECKLIST.x + 10, CHECKLIST.y + 14, CHECKLIST.z + 4]} face="top" size={8}>
          {labels.rosa.checklist}
        </IsoLabel>
      </Rise>
      {Array.from({ length: CHECK_ROWS }, (_, i) => {
        const y = CHECKLIST.y + 24 + i * 11;
        const [cx, cy] = project(CHECKLIST.x + 14, y, CHECKLIST.z + 4);
        return (
          <Rise key={i} delay={0.6 + i * 0.45}>
            <Plate x={CHECKLIST.x + 26} y={y - 4} z={CHECKLIST.z + 4} w={CHECKLIST.w - 40} d={5} r={2} tone="mark" ink="hair" />
            <path className={cls.check} d={`M${round2(cx - 4)} ${round2(cy)}l3 3l6 -6`} />
          </Rise>
        );
      })}
      <Rise delay={0.4}>
        <IsoTag at={INCIDENT} tone="signal" lift={26}>
          {labels.rosa.event}
        </IsoTag>
      </Rise>
      <Rise delay={0.2}>
        <IsoTag at={[TOWER_CAB[0], TOWER_CAB[1], TOWER_CAB[2] + 30]} tone="brand" lift={14}>
          РОСА
        </IsoTag>
      </Rise>
    </Layer>
  );
}

// ===================
// Копаркинг: свободные места, въезд, распознавание номера
// ===================

/** Занятость мест: true — занято. Индекс = ряд * PARKING_COLS + колонка */
export const PARKING_OCCUPIED: readonly boolean[] = [
  true, false, true, true, false, true, true, false,
  true, true, false, true, true, false, true, true,
];
/** Место, куда заезжает машина в анимации (свободно в статике) */
export const PARKING_TARGET = { row: 0, col: 4 } as const;
const VIOLATOR = { row: 1, col: 4 } as const;

export const spotCenter = (row: number, col: number): Vec2 => [
  PARKING.x + 14 + col * (PARKING_SPOT.w + PARKING_SPOT.gap) + PARKING_SPOT.w / 2,
  PARKING_ROWS[row] + PARKING_SPOT.d / 2,
];

const AISLE_Y = (PARKING_ROWS[0] + PARKING_SPOT.d + PARKING_ROWS[1]) / 2;
const [targetX, targetY] = spotCenter(PARKING_TARGET.row, PARKING_TARGET.col);
const ENTRY_PATH: Vec3[] = [
  [ROAD.x + ROAD.w + 40, ROAD.y + ROAD.d - 8, 0],
  [PARKING_GATE[0], ROAD.y + ROAD.d - 8, 0],
  [PARKING_GATE[0], AISLE_Y, 0],
  [targetX, AISLE_Y, 0],
  [targetX, targetY, 0],
];

/** Разметка занятости — под машинами, поэтому отдельным слоем */
export function ParkingMarks({ active }: { active: boolean }) {
  const [vx, vy] = spotCenter(VIOLATOR.row, VIOLATOR.col);
  return (
    <Layer active={active}>
      {PARKING_OCCUPIED.map((occupied, i) => {
        if (occupied) return null;
        const row = Math.floor(i / PARKING_COLS);
        const col = i % PARKING_COLS;
        const [x, y] = spotCenter(row, col);
        return (
          <Rise key={i} delay={0.2 + col * 0.06}>
            <Plate x={x - PARKING_SPOT.w / 2 + 3} y={y - PARKING_SPOT.d / 2 + 3} w={PARKING_SPOT.w - 6} d={PARKING_SPOT.d - 6} r={3} tone="ok" ink="hair" />
          </Rise>
        );
      })}
      <Rise delay={0.5}>
        <Plate x={vx - PARKING_SPOT.w / 2 - 6} y={vy - PARKING_SPOT.d / 2} w={PARKING_SPOT.w + 30} d={PARKING_SPOT.d} r={4} tone="signalSoft" ink="bold" dashed />
      </Rise>
    </Layer>
  );
}

export function ParkingLayer({ active, labels }: { active: boolean; labels: SceneLabels }) {
  const free = PARKING_OCCUPIED.filter((o) => !o).length;
  const [cx, cy] = project(PARKING_CAMERA[0], PARKING_CAMERA[1], 30);
  const beam = [
    project(PARKING_CAMERA[0], PARKING_CAMERA[1], 0),
    project(PARKING_GATE[0] - 24, PARKING_GATE[1] - 30, 0),
    project(PARKING_GATE[0] + 24, PARKING_GATE[1] + 10, 0),
  ];
  const [vx, vy] = spotCenter(VIOLATOR.row, VIOLATOR.col);

  return (
    <Layer active={active}>
      <path className={cls.beam} d={toPath(beam)} />
      <Mover path={ENTRY_PATH} duration={13} active={active} dwell={0.3}>
        {(pose: MoverPose) => <Vehicle kind="car" pose={pose} tone="signal" />}
      </Mover>
      {/* Камера на столбе */}
      <IsoLine
        points={[
          PARKING_CAMERA,
          [PARKING_CAMERA[0], PARKING_CAMERA[1], 30],
        ]}
      />
      <Prism x={PARKING_CAMERA[0] - 5} y={PARKING_CAMERA[1] - 3} z={28} w={10} d={6} h={5} r={2} tone="navy" ink="hair" hatch={false} />
      <line className={cls.scan} x1={round2(cx - 30)} y1={round2(cy + 40)} x2={round2(cx - 6)} y2={round2(cy + 52)} />
      <Rise delay={0.4}>
        <IsoTag at={[PARKING_GATE[0], PARKING_GATE[1], 8]} tone="signal" lift={26}>
          {labels.parking.plate}
        </IsoTag>
      </Rise>
      <Rise delay={0.7}>
        <IsoTag at={[PARKING.x + 60, PARKING.y, 0]} tone="paper" lift={18}>
          {`${labels.parking.free}: ${free}`}
        </IsoTag>
      </Rise>
      <Rise delay={0.9}>
        <IsoTag at={[vx + 30, vy + PARKING_SPOT.d / 2, 0]} tone="signal" lift={30}>
          {labels.parking.violation}
        </IsoTag>
      </Rise>
    </Layer>
  );
}

/** Статичные машины на парковке (кроме места, куда заезжает анимация) */
export function ParkedCars({ showTarget }: { showTarget: boolean }) {
  const tones = ['paper', 'brand', 'navy', 'paper', 'signalSoft'] as const;
  return (
    <g aria-hidden="true">
      {PARKING_OCCUPIED.map((occupied, i) => {
        const row = Math.floor(i / PARKING_COLS);
        const col = i % PARKING_COLS;
        const isTarget = row === PARKING_TARGET.row && col === PARKING_TARGET.col;
        if (!occupied && !(isTarget && showTarget)) return null;
        const [x, y] = spotCenter(row, col);
        const shift = row === VIOLATOR.row && col === VIOLATOR.col ? 8 : 0;
        const [px, py] = project(x + shift, y, 0);
        return (
          <g key={i} transform={`translate(${round2(px)} ${round2(py)})`}>
            <Vehicle kind="car" pose={{ axis: 'y', sign: row === 0 ? -1 : 1 }} tone={tones[i % tones.length]} />
          </g>
        );
      })}
    </g>
  );
}

// ===================
// Бэк-офис: документы между этажами и шина в AODB
// ===================

export function ErpLayer({ active, labels }: { active: boolean; labels: SceneLabels }) {
  const top = OFFICE_FLOORS * OFFICE_FLOOR_H;
  const fx = OFFICE.x + OFFICE.w + 10;
  const fy = OFFICE.y + OFFICE.d - 20;
  return (
    <Layer active={active}>
      <Beads
        route={[
          [fx, fy, 6],
          [fx, fy, top - 6],
        ]}
        count={4}
        speed={40}
        tone="signal"
        active={active}
      />
      <Beads
        route={[
          [fx + 8, fy - 30, top - 6],
          [fx + 8, fy - 30, 6],
        ]}
        count={4}
        speed={34}
        tone="brand"
        active={active}
        phase={0.3}
      />
      <Pulse at={[OFFICE.x + OFFICE.w / 2, OFFICE.y + OFFICE.d / 2, 0]} r={64} tone="brand" active={active} />
      <Rise delay={0.3}>
        <IsoTag at={[OFFICE.x + OFFICE.w / 2, OFFICE.y + OFFICE.d / 2, top + 12]} tone="signal" lift={22}>
          {labels.departments.erp}
        </IsoTag>
      </Rise>
    </Layer>
  );
}

// ===================
// Финал / обзор: бирки всех «отделений»
// ===================

export function DepartmentTags({ active, labels }: { active: boolean; labels: SceneLabels }) {
  const d = labels.departments;
  const tags: { at: Vec3; text: string }[] = [
    { at: [HUB.x + 55, HUB.y + 50, HUB.h + 10], text: d.aodb },
    { at: [TERMINAL.x + 300, TERMINAL.y + 60, TERMINAL.h + 6], text: d.informing },
    { at: [STANDS[1], STAND_CENTER_Y, 20], text: d.coreon },
    { at: [TOWER.x + 15, TOWER.y + 15, TOWER.h + 40], text: d.rosa },
    { at: [700, RUNWAY_CENTER_Y, 0], text: d.gis },
    { at: [PARKING.x + PARKING.w / 2, PARKING.y + PARKING.d / 2, 0], text: d.parking },
    { at: [OFFICE.x + 55, OFFICE.y + 50, OFFICE_FLOORS * OFFICE_FLOOR_H + 8], text: d.erp },
    { at: [FORECAST_YARD.x + 100, FORECAST_YARD.y + 80, 0], text: d.forecast },
  ];
  return (
    <Layer active={active}>
      {tags.map((tag, i) => (
        <Rise key={tag.text} delay={0.2 + i * 0.1}>
          <IsoTag at={tag.at} tone={i % 2 === 0 ? 'signal' : 'brand'} lift={22}>
            {tag.text}
          </IsoTag>
        </Rise>
      ))}
    </Layer>
  );
}
