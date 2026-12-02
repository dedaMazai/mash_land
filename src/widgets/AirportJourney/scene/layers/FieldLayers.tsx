'use client';

import { useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Beacon, Beads, IsoLabel, IsoLine, IsoTag, Mover, Plate, Prism, Pulse, type MoverPose } from '@/src/shared/ui/Iso';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import { onFace, project, round2, toPath, useTicker, type Vec2, type Vec3 } from '@/src/shared/lib/iso';
import {
  APRON,
  DEPOT,
  DRIVEWAY,
  FAR_GRASS,
  FORECAST_YARD,
  OFFICE,
  OFFICE_FLOORS,
  OFFICE_FLOOR_H,
  OFFICE_ROOF_H,
  OFFICE_UNIT,
  PARKING,
  PARKING_CAMERA,
  PARKING_COLS,
  PARKING_ENTRY_PERIOD,
  PARKING_ENTRY_SPOT,
  PARKING_GATE,
  PARKING_ROWS,
  PARKING_SPOT,
  ROAD,
  RUNWAY,
  RUNWAY_CENTER_Y,
  STANDS,
  STAND_CENTER_Y,
  TAXIWAY,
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

const BAR = { w: 20, d: 30, step: 27, y: FORECAST_YARD.y + 70 } as const;
/** Первые столбцы — факт, остальные — прогноз */
const FACT_COUNT = 4;
const FORECAST = [44, 60, 54, 78, 92, 86, 108] as const;
const FACT_RATIO = [0.99, 1.01, 0.995, 0.99, 1.0, 0.985, 0.99] as const;

export function ForecastLayer({ active, labels }: { active: boolean; labels: SceneLabels }) {
  const grow = useGrow(active);
  const x0 = FORECAST_YARD.x + 16;
  const tops: Vec3[] = FORECAST.map((h, i) => [x0 + i * BAR.step + BAR.w / 2, BAR.y + BAR.d / 2, h]);

  return (
    <g>
      {/* «Факт» виден всегда */}
      {FORECAST.slice(0, FACT_COUNT).map((h, i) => (
        <Prism key={i} x={x0 + i * BAR.step} y={BAR.y} w={BAR.w} d={BAR.d} h={h * FACT_RATIO[i]} r={2} tone="paper" ink="hair" />
      ))}
      <IsoLabel at={[FORECAST_YARD.x + 12, FORECAST_YARD.y + FORECAST_YARD.d - 12, 0]} face="top" size={12}>
        {labels.buildings.forecastYard}
      </IsoLabel>
      <Layer active={active}>
        {/* Прогноз вырастает справа и гаснет вместе со слоем — без «выскакиваний» */}
        {FORECAST.slice(FACT_COUNT).map((h, k) => {
          const i = FACT_COUNT + k;
          return (
            <Prism
              key={i}
              x={x0 + i * BAR.step}
              y={BAR.y}
              w={BAR.w}
              d={BAR.d}
              h={Math.max(1, h * grow)}
              r={2}
              tone="signalSoft"
              ink="hair"
              dashed
              hatch={false}
            />
          );
        })}
        <IsoLine points={tops} ink="bold" dashed className={cls.forecastLine} />
        <Rise delay={0.3}>
          <IsoTag at={tops[1]} lift={16}>
            {labels.forecast.fact}
          </IsoTag>
        </Rise>
        <Rise delay={1.2}>
          <IsoTag at={tops[5]} tone="signal" lift={18}>
            {`${labels.forecast.forecast} ${labels.forecast.accuracy}`}
          </IsoTag>
        </Rise>
      </Layer>
    </g>
  );
}

// ===================
// ГИС: слой-карта над полем, руление по маршруту, орнитология
// ===================

const MAP_Z = 70;
/** Посадка → руление на стоянку (в кадре крупного плана) */
const TAXI_ROUTE: Vec3[] = [
  [TAXIWAY.x + TAXIWAY.w - 35, RUNWAY_CENTER_Y, 0],
  [TAXIWAY.x + TAXIWAY.w - 35, TAXIWAY.y + TAXIWAY.d / 2, 0],
  [APRON.x + APRON.w - 65, TAXIWAY.y + TAXIWAY.d / 2, 0],
  [APRON.x + APRON.w - 65, APRON.y + APRON.d - 20, 0],
];

/**
 * Точка, где замечена стая: центр кольца тревоги на траве за ВПП. По x — не у левого края кадра ГИС:
 * на ноутбуках там лежит карточка отделения и закрывала бы кольцо.
 */
const BIRD_ALERT: Vec3 = [920, FAR_GRASS.y + FAR_GRASS.d / 2, 0];
const BIRD_ALERT_R = 34;
/**
 * Стая летит от леса за полем к ВПП низко над травой и растворяется в кольце тревоги, не долетая
 * до полосы: конец пути правее кольца, чтобы птицы не прятались за ножкой бирки.
 */
const BIRD_PATH: Vec3[] = [
  [BIRD_ALERT[0] + 90, FAR_GRASS.y + 250, 34],
  [BIRD_ALERT[0] + 60, FAR_GRASS.y + 40, 24],
];
const BIRD_DURATION = 11;
const BIRD_FADE = { in: 0.15, out: 0.4 } as const;
const BIRDS: readonly Vec2[] = [
  [0, 0],
  [18, -8],
  [-16, -10],
  [32, 4],
  [8, 13],
  [-6, -22],
  [22, 18],
];
const BIRD_WING = 6;

const birdPath = ([bx, by]: Vec2) =>
  `M${bx - BIRD_WING} ${by - 2}Q${bx - BIRD_WING / 2} ${by - 4} ${bx} ${by}Q${bx + BIRD_WING / 2} ${by - 4} ${bx + BIRD_WING} ${by - 2}`;

interface Pin {
  at: Vec3;
  tone: 'ok' | 'signal' | 'brand';
}

const PINS: readonly Pin[] = [
  { at: [STANDS[2], STAND_CENTER_Y + 60, 0], tone: 'signal' },
  { at: [900, RUNWAY.y, 0], tone: 'ok' },
];
const PIN_H = 34;

export function GisLayer({ active, labels }: { active: boolean; labels: SceneLabels }) {
  const leaders: Vec2[] = [
    [TAXIWAY.x + TAXIWAY.w, TAXIWAY.y],
    [TAXIWAY.x + TAXIWAY.w, TAXIWAY.y + TAXIWAY.d],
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
      <Plate x={TAXIWAY.x} y={TAXIWAY.y} z={MAP_Z} w={TAXIWAY.w} d={TAXIWAY.d} r={4} tone="ghost" dashed />
      <Beads route={TAXI_ROUTE.map(([x, y]) => [x, y, MAP_Z] as Vec3)} count={2} speed={40} tone="signal" active={active} />
      {/* Стая над травой за ВПП */}
      <Mover path={BIRD_PATH} duration={BIRD_DURATION} active={active} fade={BIRD_FADE}>
        {() => (
          <g>
            {BIRDS.map((b, i) => (
              <path key={i} className={cls.bird} d={birdPath(b)} />
            ))}
          </g>
        )}
      </Mover>
      <Pulse at={BIRD_ALERT} r={BIRD_ALERT_R} tone="alert" active={active} />
      {/* Бирка стоит в центре кольца тревоги — ножка указывает на точку, где замечена стая */}
      <Rise delay={0.5}>
        <IsoTag at={BIRD_ALERT} tone="signal" lift={34}>
          {labels.gis.birds}
        </IsoTag>
      </Rise>
      <Rise delay={0.3}>
        <IsoTag at={[TAXIWAY.x + TAXIWAY.w - 160, TAXIWAY.y, MAP_Z]} tone="paper" lift={16}>
          {labels.gis.layer}
        </IsoTag>
      </Rise>
    </Layer>
  );
}

/**
 * Геометки ГИС стоят на земле, поэтому рисуются отдельным слоем до техники и самолётов:
 * проезжающий борт закрывает стойку метки, а не «нанизывается» на неё.
 */
export function GisPins({ active }: { active: boolean }) {
  return (
    <Layer active={active}>
      {PINS.map((pin, i) => (
        <g key={i}>
          <IsoLine
            ink="hair"
            points={[
              pin.at,
              [pin.at[0], pin.at[1], PIN_H],
            ]}
          />
          <Beacon at={[pin.at[0], pin.at[1], PIN_H]} size={4} tone={pin.tone} delay={i * 0.6} />
        </g>
      ))}
    </Layer>
  );
}

/** Самолёт, рулящий со стоянки к ВПП (в зоне ГИС) */
export function TaxiingAircraft({ active }: { active: boolean }) {
  return (
    <Layer active={active}>
      <Mover path={TAXI_ROUTE} duration={22} active={active} dwell={0.2} fade={0.08}>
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
  [1040, 790],
  [1080, 780],
  [1120, 800],
  [1060, 815],
];
const INCIDENT: Vec3 = [1090, RUNWAY_CENTER_Y, 0];
/** Оповещения стартуют с кровли КДП (кровля на h + cabH + 8), а не изнутри кабины — трасса не перечёркивает её */
const TOWER_CAB: Vec3 = [TOWER.x + 15, TOWER.y + 15, TOWER.h + TOWER.cabH + 8];
const RELAY_Z = TOWER.h + 40;
/** Бирка «РОСА» — над маяком антенны КДП (маяк на h + cabH + 36), чтобы не закрывать его */
const ROSA_TAG: Vec3 = [TOWER_CAB[0], TOWER_CAB[1], TOWER.h + TOWER.cabH + 46];
/** Галочка в плоскости листа: ось X — вдоль листа, Y — «вниз» по листу */
const CHECK_MARK = 'M-6 -1l4 4l8 -8';
const NOTIFY_TARGETS: readonly Vec3[] = [[DEPOT.x + 75, DEPOT.y + 26, 10], INCIDENT];
const CHECKLIST = { x: 840, y: 600, z: 130, w: 150, d: 86 } as const;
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
      <Pulse at={INCIDENT} r={44} tone="alert" active={active} />
      {NOTIFY_TARGETS.map((target, i) => (
        <Beads key={i} route={[TOWER_CAB, [TOWER_CAB[0], TOWER_CAB[1], RELAY_Z], [target[0], target[1], RELAY_Z], target]} count={1} speed={80} tone="signal" active={active} phase={i * 0.5} />
      ))}
      {/* Чек-лист действий, пункты закрываются по очереди */}
      <Rise delay={0.2}>
        <Prism x={CHECKLIST.x} y={CHECKLIST.y} z={CHECKLIST.z} w={CHECKLIST.w} d={CHECKLIST.d} h={4} r={6} tone="paper" />
        <IsoLabel at={[CHECKLIST.x + 12, CHECKLIST.y + 17, CHECKLIST.z + 4]} face="top" size={12}>
          {labels.rosa.checklist}
        </IsoLabel>
      </Rise>
      {Array.from({ length: CHECK_ROWS }, (_, i) => {
        const y = CHECKLIST.y + 30 + i * 14;
        // Галочка лежит на листе: та же матрица грани, что и у надписи «ЧЕК-ЛИСТ»
        const mark = onFace.top(project(CHECKLIST.x + 15, y, CHECKLIST.z + 4));
        return (
          <Rise key={i} delay={0.6 + i * 0.45}>
            <Plate x={CHECKLIST.x + 28} y={y - 4} z={CHECKLIST.z + 4} w={CHECKLIST.w - 44} d={6} r={3} tone="mark" ink="hair" />
            <path className={cls.check} d={CHECK_MARK} transform={mark} />
          </Rise>
        );
      })}
      <Rise delay={0.4}>
        <IsoTag at={INCIDENT} tone="signal" lift={26}>
          {labels.rosa.event}
        </IsoTag>
      </Rise>
      <Rise delay={0.2}>
        <IsoTag at={ROSA_TAG} tone="brand" lift={12}>
          {labels.rosa.tag}
        </IsoTag>
      </Rise>
    </Layer>
  );
}

// ===================
// Копаркинг: свободные места, въезд, распознавание номера
// ===================

const spotIndex = (row: number, col: number) => row * PARKING_COLS + col;
const ENTRY_INDEX = spotIndex(PARKING_ENTRY_SPOT.row, PARKING_ENTRY_SPOT.col);

/** Занятость мест: true — занято. Индекс = ряд * PARKING_COLS + колонка; место въезда не размечено */
export const PARKING_OCCUPIED: readonly boolean[] = [
  true, false, true, true, false, true, true, false,
  true, true, false, true, true, true, true, false,
];
/** Место, куда заезжает машина в анимации (свободно в статике) */
export const PARKING_TARGET = { row: 0, col: 4 } as const;
/**
 * Нарушитель встал поперёк разметки: занимает места 4 и 5 второго ряда.
 * Машина стоит на разделительной линии, место 5 поэтому не свободно и без своей машины.
 */
const VIOLATOR = { row: 1, col: 4 } as const;
const VIOLATOR_SPILL = spotIndex(VIOLATOR.row, VIOLATOR.col + 1);
const SPOT_PITCH = PARKING_SPOT.w + PARKING_SPOT.gap;
/** Габарит легковой машины на плане (см. `Vehicle`): ширина × длина */
const CAR = { w: 15, d: 30 } as const;

export const spotCenter = (row: number, col: number): Vec2 => [
  PARKING.x + 14 + col * SPOT_PITCH + PARKING_SPOT.w / 2,
  PARKING_ROWS[row] + PARKING_SPOT.d / 2,
];

/** Центр машины-нарушителя — на линии между её двумя местами */
const violatorCenter = (): Vec2 => {
  const [x, y] = spotCenter(VIOLATOR.row, VIOLATOR.col);
  return [x + SPOT_PITCH / 2, y];
};

/** Отступ ножки бирки «Нарушение» от левого угла зоны — за скругление (r = 4) */
const VIOLATION_TAG_INSET = 9;

const isEntry = (i: number) => i === ENTRY_INDEX;
const FREE_SPOTS = PARKING_OCCUPIED.filter((o, i) => !o && !isEntry(i)).length;

const AISLE_Y = (PARKING_ROWS[0] + PARKING_SPOT.d + PARKING_ROWS[1]) / 2;
const [targetX, targetY] = spotCenter(PARKING_TARGET.row, PARKING_TARGET.col);
/** Машина едет на запад по своей полосе — дальней, у парковки (как поток ROAD_WEST), и сворачивает направо */
const ENTRY_LANE_Y = ROAD.y + 11;
const ENTRY_PATH: Vec3[] = [
  [PARKING_GATE[0] + 280, ENTRY_LANE_Y, 0],
  [PARKING_GATE[0], ENTRY_LANE_Y, 0],
  [PARKING_GATE[0], AISLE_Y, 0],
  [targetX, AISLE_Y, 0],
  [targetX, targetY, 0],
];
const ENTRY_DURATION = PARKING_ENTRY_PERIOD;
/** Машина появляется уже в движении, а на месте стоит заметное время */
const ENTRY_DWELL = [0, 0.24] as const;
const ENTRY_FADE = { in: 0.06, out: 0.07 } as const;

/**
 * Машина въезда стоит на месте и ещё видна. Время тикера общее для всей сцены,
 * поэтому фаза совпадает с `Mover`; состояние меняется дважды за круг.
 */
function useEntryParked(active: boolean): boolean {
  const reduced = useReducedMotion();
  const [parked, setParked] = useState(false);
  const last = useRef(false);
  useTicker((time) => {
    const raw = (time / ENTRY_DURATION) % 1;
    const next = raw >= 1 - ENTRY_DWELL[1] && raw < 1 - ENTRY_FADE.out;
    if (next === last.current) return;
    last.current = next;
    setParked(next);
  }, active && !reduced);
  return parked && active && !reduced;
}

/**
 * Непрозрачность зелёной разметки целевого места. Машина в конце пути тает за
 * ENTRY_FADE.out периода; разметка гаснет при её прибытии и проявляется при её угасании
 * за то же время, поэтому оба перехода одинаковые и идут в такт с машиной.
 */
function targetMarkOpacity(raw: number): number {
  const arrive = 1 - ENTRY_DWELL[1];
  const leave = 1 - ENTRY_FADE.out;
  if (raw < arrive) return 1;
  if (raw < leave) return 1 - Math.min(1, (raw - arrive) / ENTRY_FADE.out);
  return 1 - (1 - raw) / ENTRY_FADE.out;
}

/**
 * Сканер номеров: из головы камеры на столбе вниз идёт конус света на устье въезда
 * у дороги — туда, где машина сворачивает к воротам. Линия сканирования лежит
 * у основания конуса поперёк полосы и ходит вдоль неё.
 */
const CAMERA_Z = 28;
const CONE_Y = ROAD.y + 6;
const CONE: readonly Vec3[] = [
  [PARKING_CAMERA[0] - 4, PARKING_CAMERA[1], CAMERA_Z + 1],
  [DRIVEWAY.x, CONE_Y, 0],
  [DRIVEWAY.x + DRIVEWAY.w, CONE_Y, 0],
];
const BEAM_SCAN: readonly Vec3[] = [
  [DRIVEWAY.x + 2, CONE_Y - 4, 0],
  [DRIVEWAY.x + DRIVEWAY.w - 2, CONE_Y - 4, 0],
];
/** Бирка номера — над устьем въезда, где номер считывается, левее камеры */
const PLATE_TAG: Vec3 = [DRIVEWAY.x + 4, ROAD.y - 2, 8];

/** Разметка занятости — под машинами, поэтому отдельным слоем */
export function ParkingMarks({ active }: { active: boolean }) {
  const reduced = useReducedMotion();
  const targetRef = useRef<SVGGElement>(null);
  const [vx, vy] = violatorCenter();

  // Разметка целевого места следует за машиной покадрово — через атрибут, без state
  useTicker((time) => {
    targetRef.current?.setAttribute('opacity', String(round2(targetMarkOpacity((time / ENTRY_DURATION) % 1))));
  }, active && !reduced);

  return (
    <Layer active={active}>
      {PARKING_OCCUPIED.map((occupied, i) => {
        if (occupied || isEntry(i)) return null;
        const row = Math.floor(i / PARKING_COLS);
        const col = i % PARKING_COLS;
        const [x, y] = spotCenter(row, col);
        const isTarget = row === PARKING_TARGET.row && col === PARKING_TARGET.col;
        return (
          <Rise key={i} delay={0.2 + col * 0.06}>
            {/* Место, на которое встала машина, гаснет до серого — как остальные занятые */}
            <g ref={isTarget ? targetRef : undefined}>
              <Plate x={x - PARKING_SPOT.w / 2 + 3} y={y - PARKING_SPOT.d / 2 + 3} w={PARKING_SPOT.w - 6} d={PARKING_SPOT.d - 6} r={3} tone="ok" ink="hair" />
            </g>
          </Rise>
        );
      })}
      {/* Зона нарушения — ровно одно парковочное место по центру машины, вставшей поперёк разметки */}
      <Rise delay={0.5}>
        <Plate
          x={vx - PARKING_SPOT.w / 2}
          y={vy - PARKING_SPOT.d / 2}
          w={PARKING_SPOT.w}
          d={PARKING_SPOT.d}
          r={4}
          tone="signalSoft"
          ink="bold"
          dashed
        />
      </Rise>
    </Layer>
  );
}

export function ParkingLayer({ active }: { active: boolean }) {
  const beam = toPath(CONE.map(([x, y, z]) => project(x, y, z)));
  const scan = BEAM_SCAN.map(([x, y, z]) => project(x, y, z));

  return (
    <Layer active={active}>
      <path className={cls.beam} d={beam} />
      <Mover path={ENTRY_PATH} duration={ENTRY_DURATION} active={active} dwell={ENTRY_DWELL} fade={ENTRY_FADE}>
        {(pose: MoverPose) => <Vehicle kind="car" pose={pose} tone="signal" />}
      </Mover>
      {/* Камера на столбе */}
      <IsoLine
        points={[
          PARKING_CAMERA,
          [PARKING_CAMERA[0], PARKING_CAMERA[1], CAMERA_Z + 2],
        ]}
      />
      <Prism x={PARKING_CAMERA[0] - 5} y={PARKING_CAMERA[1] - 3} z={CAMERA_Z} w={10} d={6} h={5} r={2} tone="navy" ink="hair" hatch={false} />
      <line className={classNames(cls.scan, cls.scanAlongY)} x1={round2(scan[0][0])} y1={round2(scan[0][1])} x2={round2(scan[1][0])} y2={round2(scan[1][1])} />
    </Layer>
  );
}

/**
 * Бирки Копаркинга. Ряд зданий в этой зоне рисуется «рентгеном» поверх парковки,
 * и его полупрозрачный силуэт бледнил бирки — поэтому они отдельным слоем поверх зданий.
 */
export function ParkingTags({ active, labels }: { active: boolean; labels: SceneLabels }) {
  const parked = useEntryParked(active);
  const [vx, vy] = violatorCenter();

  return (
    <Layer active={active}>
      <Rise delay={0.4}>
        <IsoTag at={PLATE_TAG} tone="signal" lift={26}>
          {labels.parking.plate}
        </IsoTag>
      </Rise>
      <Rise delay={0.7}>
        <IsoTag at={[PARKING.x + 60, PARKING.y, 0]} tone="paper" lift={18}>
          {`${labels.parking.free}: ${FREE_SPOTS - (parked ? 1 : 0)}`}
        </IsoTag>
      </Rise>
      <Rise delay={0.9}>
        {/*
          Ножка стоит на нижней кромке зоны нарушения (за скруглением угла) — как у остальных бирок,
          доходит до земли. Плашка уходит влево и не перекрывает ни нарушителя, ни соседние машины.
        */}
        <IsoTag at={[vx - PARKING_SPOT.w / 2 + VIOLATION_TAG_INSET, vy + PARKING_SPOT.d / 2, 0]} tone="signal" lift={20} align="end">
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
        if ((!occupied && !isTarget) || isEntry(i) || i === VIOLATOR_SPILL) return null;
        const isViolator = row === VIOLATOR.row && col === VIOLATOR.col;
        const [x, y] = isViolator ? violatorCenter() : spotCenter(row, col);
        const [px, py] = project(x, y, 0);
        return (
          <g
            key={i}
            transform={`translate(${round2(px)} ${round2(py)})`}
            // Машина на месте «въезда» плавно гаснет, пока её место занимает анимация
            className={isTarget ? classNames(cls.fadeable, { [cls.faded]: !showTarget }) : undefined}
          >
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
  // Один стояк данных вдоль правого фасада вместо пунктиров с кругами
  const rx = OFFICE.x + OFFICE.w + 8;
  const ry = OFFICE.y + OFFICE.d / 2;
  const riser: Vec3[] = [
    [rx, ry, 2],
    [rx, ry, top - 4],
  ];
  return (
    <Layer active={active}>
      <IsoLine className={cls.dataLine} points={riser} />
      <Beads route={riser} count={2} speed={26} size={4} tone="signal" track={false} active={active} />
      <Rise delay={0.3}>
        <IsoTag at={[OFFICE.x + OFFICE.w / 2, OFFICE.y + OFFICE.d / 2, top + OFFICE_ROOF_H + OFFICE_UNIT.h]} tone="signal" lift={20}>
          {labels.departments.erp}
        </IsoTag>
      </Rise>
    </Layer>
  );
}
