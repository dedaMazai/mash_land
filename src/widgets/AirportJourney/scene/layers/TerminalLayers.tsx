'use client';

import { classNames } from '@/src/shared/lib/classNames/classNames';
import { Beads, IsoLabel, IsoLine, IsoTag, Mover, Plate, Prism, Pulse, Wall } from '@/src/shared/ui/Iso';
import type { Vec3 } from '@/src/shared/lib/iso';
import { APRON, STANDS, STAND_CENTER_Y, TERMINAL } from '../../model/layout';
import type { SceneLabels } from '../../model/labels';
import { Layer, Rise, useStepper } from './common';
import cls from '../AirportScene.module.scss';

// ===================
// Информирование: разнесённый «срез» зала с табло и громкоговорителями
// ===================

const SLICE_Z = TERMINAL.h + 20;
const BOARD_H = 34;
const BOARD_ROWS = 4;
const ROW_STEP = 7;
const FLIP_MS = 3000;

const FLIGHTS = [
  ['SU 1402', 'KZN', '10:40'],
  ['SU 6153', 'LED', '10:55'],
  ['SU 1230', 'AER', '11:05'],
  ['SU 2134', 'IST', '11:20'],
  ['SU 1702', 'KGD', '11:35'],
  ['SU 1480', 'OVB', '11:50'],
  ['SU 1812', 'MRV', '12:05'],
] as const;

const BOARDS = [
  { x0: TERMINAL.x + 50, x1: TERMINAL.x + 170, y: TERMINAL.y + 54 },
  { x0: TERMINAL.x + 240, x1: TERMINAL.x + 360, y: TERMINAL.y + 54 },
  { x0: TERMINAL.x + 430, x1: TERMINAL.x + 550, y: TERMINAL.y + 54 },
] as const;

const SPEAKERS: readonly Vec3[] = [
  [TERMINAL.x + 205, TERMINAL.y + 90, SLICE_Z],
  [TERMINAL.x + 395, TERMINAL.y + 90, SLICE_Z],
];

const PAX_ROUTES: readonly (readonly Vec3[])[] = [
  [
    [TERMINAL.x + 30, TERMINAL.y + 14, SLICE_Z + 1],
    [TERMINAL.x + 30, TERMINAL.y + 100, SLICE_Z + 1],
    [TERMINAL.x + 290, TERMINAL.y + 100, SLICE_Z + 1],
  ],
  [
    [TERMINAL.x + 320, TERMINAL.y + 14, SLICE_Z + 1],
    [TERMINAL.x + 320, TERMINAL.y + 108, SLICE_Z + 1],
    [TERMINAL.x + 570, TERMINAL.y + 108, SLICE_Z + 1],
  ],
];

export function InformingInterior({ active, labels }: { active: boolean; labels: SceneLabels }) {
  const tick = useStepper(active, FLIP_MS, FLIGHTS.length);
  const statuses = [labels.informing.boarding, labels.informing.gate, labels.informing.departures];

  return (
    <Layer active={active}>
      {/* Стойки, связывающие срез со стенами — подчёркивают «разнесённый» вид */}
      {[TERMINAL.x + 10, TERMINAL.x + TERMINAL.w - 10].map((x) => (
        <IsoLine
          key={x}
          ink="hair"
          dashed
          points={[
            [x, TERMINAL.y + TERMINAL.d, TERMINAL.h],
            [x, TERMINAL.y + TERMINAL.d, SLICE_Z],
          ]}
        />
      ))}
      <Plate x={TERMINAL.x + 4} y={TERMINAL.y + 4} z={SLICE_Z} w={TERMINAL.w - 8} d={TERMINAL.d - 8} r={4} tone="paper" />
      {/* Стойки регистрации */}
      {Array.from({ length: 8 }, (_, i) => (
        <Prism key={i} x={TERMINAL.x + 60 + i * 60} y={TERMINAL.y + 14} z={SLICE_Z} w={30} d={8} h={6} r={1} ink="hair" />
      ))}
      {BOARDS.map((board, b) => (
        <Rise key={b} delay={0.3 + b * 0.15}>
          <Wall from={[board.x0, board.y]} to={[board.x1, board.y]} z={SLICE_Z} h={BOARD_H} tone="screen" ink="normal" />
          <IsoLabel at={[board.x0 + 6, board.y, SLICE_Z + BOARD_H - 5]} face="left" size={6} className={cls.boardText}>
            {labels.informing.departures}
          </IsoLabel>
          {Array.from({ length: BOARD_ROWS }, (_, r) => {
            const flight = FLIGHTS[(tick + r + b * 2) % FLIGHTS.length];
            const status = statuses[(tick + r + b) % statuses.length];
            return (
              <IsoLabel
                key={`${tick}-${r}`}
                at={[board.x0 + 6, board.y, SLICE_Z + BOARD_H - 12 - r * ROW_STEP]}
                face="left"
                size={5.2}
                className={classNames(cls.boardText, cls.boardTextFresh)}
              >
                {`${flight[0]} ${flight[1]} ${flight[2]} ${status}`}
              </IsoLabel>
            );
          })}
        </Rise>
      ))}
      {SPEAKERS.map((at, i) => (
        <g key={i}>
          <Prism x={at[0] - 4} y={at[1] - 4} z={SLICE_Z} w={8} d={8} h={14} r={4} tone="brand" ink="hair" hatch={false} />
          <Pulse at={[at[0], at[1], SLICE_Z + 1]} r={36} tone="brand" active={active} rings={3} period={2.2} delay={i * 0.6} />
        </g>
      ))}
      {PAX_ROUTES.map((route, i) => (
        <Beads key={i} route={route} count={6} speed={36} size={2.4} tone={i === 0 ? 'paper' : 'brand'} active={active} track={false} phase={i * 0.4} />
      ))}
      <Rise delay={0.8}>
        <IsoTag at={[BOARDS[1].x1, BOARDS[1].y, SLICE_Z + BOARD_H]} tone="signal" lift={12}>
          {labels.informing.update}
        </IsoTag>
      </Rise>
    </Layer>
  );
}

// ===================
// Цифровой двойник: штриховая копия терминала и перрона над реальными
// ===================

const TWIN_Z = 172;
const TIMELINE = { x: APRON.x, y: APRON.y + APRON.d + 24, w: APRON.w, d: 14 } as const;

export function TwinLayer({ active, labels }: { active: boolean; labels: SceneLabels }) {
  const months = labels.twin.months;
  const monthStep = TIMELINE.w / months.length;
  const corners: Vec3[] = [
    [TERMINAL.x, TERMINAL.y + TERMINAL.d, 0],
    [TERMINAL.x + TERMINAL.w, TERMINAL.y + TERMINAL.d, 0],
    [APRON.x, APRON.y + APRON.d, 0],
    [APRON.x + APRON.w, APRON.y + APRON.d, 0],
  ];

  return (
    <Layer active={active}>
      {corners.map(([x, y], i) => (
        <IsoLine
          key={i}
          ink="hair"
          dashed
          points={[
            [x, y, i < 2 ? TERMINAL.h : 0],
            [x, y, TWIN_Z],
          ]}
        />
      ))}
      <Plate x={APRON.x} y={APRON.y} z={TWIN_Z} w={APRON.w} d={APRON.d} r={6} tone="ghost" dashed />
      {STANDS.map((sx) => (
        <Plate key={sx} x={sx - 50} y={STAND_CENTER_Y - 55} z={TWIN_Z} w={100} d={110} r={20} tone="ghost" ink="hair" dashed />
      ))}
      <Prism x={TERMINAL.x} y={TERMINAL.y} z={TWIN_Z} w={TERMINAL.w} d={TERMINAL.d} h={TERMINAL.h} r={3} tone="ghost" dashed hatch={false} />
      {/* Смоделированные потоки пассажиров и ресурсов */}
      <Beads
        route={[
          [TERMINAL.x + 40, TERMINAL.y + 60, TWIN_Z + TERMINAL.h],
          [TERMINAL.x + TERMINAL.w - 40, TERMINAL.y + 60, TWIN_Z + TERMINAL.h],
        ]}
        count={8}
        speed={60}
        tone="brand"
        active={active}
      />
      {STANDS.map((sx, i) => (
        <Beads
          key={sx}
          route={[
            [sx, TERMINAL.y + TERMINAL.d, TWIN_Z + TERMINAL.h / 2],
            [sx, STAND_CENTER_Y, TWIN_Z],
          ]}
          count={3}
          speed={40}
          tone="signal"
          active={active}
          phase={i * 0.25}
        />
      ))}
      {/* Шкала горизонта моделирования */}
      <Plate x={TIMELINE.x} y={TIMELINE.y} z={TWIN_Z} w={TIMELINE.w} d={TIMELINE.d} r={3} tone="paper" />
      {months.map((month, i) => (
        <IsoLabel key={month} at={[TIMELINE.x + i * monthStep + 8, TIMELINE.y + TIMELINE.d - 4, TWIN_Z]} face="top" size={7}>
          {month}
        </IsoLabel>
      ))}
      <Mover
        path={[
          [TIMELINE.x + 4, 0, 0],
          [TIMELINE.x + TIMELINE.w - 8, 0, 0],
        ]}
        duration={12}
        active={active}
      >
        {() => <Prism x={0} y={TIMELINE.y - 3} z={TWIN_Z} w={4} d={TIMELINE.d + 6} h={10} r={2} tone="signal" hatch={false} />}
      </Mover>
      <Rise delay={0.4}>
        <IsoTag at={[TERMINAL.x + TERMINAL.w - 60, TERMINAL.y, TWIN_Z + TERMINAL.h]} tone="brand" lift={16}>
          {labels.departments.twin}
        </IsoTag>
      </Rise>
      <Rise delay={0.8}>
        <IsoTag at={[TIMELINE.x + TIMELINE.w - 40, TIMELINE.y, TWIN_Z + 4]} tone="signal" lift={12}>
          {labels.twin.horizon}
        </IsoTag>
      </Rise>
    </Layer>
  );
}
