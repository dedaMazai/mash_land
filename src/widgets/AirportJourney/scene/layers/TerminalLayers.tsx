'use client';

import { useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import { Beads, IsoLabel, IsoLine, IsoTag, Mover, Plate, Prism, Pulse, Wall } from '@/src/shared/ui/Iso';
import { useTicker, type Vec3 } from '@/src/shared/lib/iso';
import { STANDS, TERMINAL } from '../../model/layout';
import type { SceneLabels } from '../../model/labels';
import { Layer, Rise, useStepper } from './common';
import cls from '../AirportScene.module.scss';

// ===================
// Информирование: разнесённый «срез» зала с табло и громкоговорителями
// ===================

const SLICE_Z = TERMINAL.h + 20;
const BOARD_H = 54;
const BOARD_ROWS = 4;
const ROW_STEP = 10;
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

// Два крупных табло в кадре крупного плана
const BOARDS = [
  { x0: TERMINAL.x + 60, x1: TERMINAL.x + 200, y: TERMINAL.y + 50 },
  { x0: TERMINAL.x + 230, x1: TERMINAL.x + 370, y: TERMINAL.y + 50 },
] as const;

const SPEAKERS: readonly Vec3[] = [
  [TERMINAL.x + 130, TERMINAL.y + 92, SLICE_Z],
  [TERMINAL.x + 300, TERMINAL.y + 92, SLICE_Z],
];

const PAX_ROUTES: readonly (readonly Vec3[])[] = [
  [
    [TERMINAL.x + 30, TERMINAL.y + 14, SLICE_Z + 1],
    [TERMINAL.x + 30, TERMINAL.y + 100, SLICE_Z + 1],
    [TERMINAL.x + 290, TERMINAL.y + 100, SLICE_Z + 1],
  ],
  [
    [TERMINAL.x + 215, TERMINAL.y + 14, SLICE_Z + 1],
    [TERMINAL.x + 215, TERMINAL.y + 108, SLICE_Z + 1],
    [TERMINAL.x + 380, TERMINAL.y + 108, SLICE_Z + 1],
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
          <IsoLabel at={[board.x0 + 8, board.y, SLICE_Z + BOARD_H - 8]} face="left" size={9} className={cls.boardText}>
            {labels.informing.departures}
          </IsoLabel>
          {Array.from({ length: BOARD_ROWS }, (_, r) => {
            const flight = FLIGHTS[(tick + r + b * 2) % FLIGHTS.length];
            const status = statuses[(tick + r + b) % statuses.length];
            return (
              <IsoLabel
                key={`${tick}-${r}`}
                at={[board.x0 + 8, board.y, SLICE_Z + BOARD_H - 19 - r * ROW_STEP]}
                face="left"
                size={7.5}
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
          <Pulse at={[at[0], at[1], SLICE_Z + 1]} r={34} tone="signal" active={active} delay={i * 1.2} />
        </g>
      ))}
      {PAX_ROUTES.map((route, i) => (
        <Beads key={i} route={route} count={3} speed={28} size={3.6} tone="paper" active={active} track={false} phase={i * 0.4} />
      ))}
    </Layer>
  );
}

/**
 * Бирка «обновление» над табло. Интерьер рисуется под поднятой кровлей, и на узких экранах
 * кровля закрывала бирку — поэтому она отдельным слоем поверх зданий.
 */
export function InformingTag({ active, labels }: { active: boolean; labels: SceneLabels }) {
  return (
    <Layer active={active}>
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
const TIMELINE = { x: TERMINAL.x, y: TERMINAL.y + TERMINAL.d + 14, w: TERMINAL.w, d: 18 } as const;

/**
 * Модель зала на «полу» двойника повторяет реальный терминал: вход и регистрация со стороны
 * города (малые y), выходы на посадку — напротив телетрапов реальных стоянок (большие y).
 * Бусины — смоделированные потоки пассажиров от входа через регистрацию к выходам.
 */
const TWIN_ENTRY_X = TERMINAL.x + TERMINAL.w / 2;
const TWIN_CHECKIN_Y = TERMINAL.y + 24;
const TWIN_AISLE_Y = TERMINAL.y + 54;
const TWIN_GATE_Y = TERMINAL.y + TERMINAL.d - 16;
const TWIN_GATES = STANDS.map((x) => x - 22);
const TWIN_CHECKIN: readonly number[] = [-150, -90, -30, 30, 90, 150].map((dx) => TWIN_ENTRY_X + dx);
const TWIN_FLOWS: readonly (readonly Vec3[])[] = TWIN_GATES.map((gx) => [
  [TWIN_ENTRY_X, TERMINAL.y + 6, TWIN_Z],
  [TWIN_ENTRY_X, TWIN_AISLE_Y, TWIN_Z],
  [gx, TWIN_AISLE_Y, TWIN_Z],
  [gx, TWIN_GATE_Y, TWIN_Z],
]);

/**
 * Модельный пассажиропоток по месяцам, млн: зимний спад, летний пик.
 * Индекс = месяц на шкале (январь — 0).
 */
const MONTH_FLOW = [3.0, 2.7, 3.1, 3.2, 3.6, 4.1, 4.4, 4.5, 3.9, 3.4, 2.9, 3.3] as const;
const MONTH_COUNT = MONTH_FLOW.length;

type TwinLoad = 'low' | 'mid' | 'high';

/** Загруженность месяца по пассажиропотоку: от неё цвет бегунка и густота потоков */
const loadOf = (flow: number): TwinLoad => (flow < 3.3 ? 'low' : flow < 4 ? 'mid' : 'high');
/** Светофор загруженности: спокойный месяц — зелёный, обычный — янтарный, пик — красный */
const LOAD_TONE = { low: 'ok', mid: 'signal', high: 'alert' } as const;
/** Пассажиров на каждом потоке одновременно: в пик (красный бегунок) поток заметно гуще */
const LOAD_BEADS = { low: 1, mid: 3, high: 6 } as const;
const MAX_BEADS = LOAD_BEADS.high;
/**
 * Сдвиг фазы k-го пассажира на потоке. Порядок подобран так, что видимые первые 1, 3 и 6
 * всегда идут равномерно: 0 → 0, ⅓, ⅔ → шаг ⅙.
 */
const BEAD_PHASE = [0, 1 / 3, 2 / 3, 1 / 6, 1 / 2, 5 / 6] as const;

const MONTH_STEP = TIMELINE.w / MONTH_COUNT;
const THUMB = { w: 6, from: TIMELINE.x + 4, to: TIMELINE.x + TIMELINE.w - 8 } as const;
const THUMB_DURATION = 16;
const THUMB_PATH: Vec3[] = [
  [THUMB.from, 0, 0],
  [THUMB.to, 0, 0],
];

/**
 * Месяц под бегунком. Время тикера общее со сценой, поэтому положение совпадает с `Mover`;
 * состояние меняется только при переходе в следующий месяц — 12 раз за проход.
 */
function useTwinMonth(active: boolean): number {
  const reduced = useReducedMotion();
  const [month, setMonth] = useState(0);
  const last = useRef(0);
  useTicker((time) => {
    const raw = (time / THUMB_DURATION) % 1;
    const center = THUMB.from + (THUMB.to - THUMB.from) * raw + THUMB.w / 2;
    const next = Math.min(MONTH_COUNT - 1, Math.max(0, Math.floor((center - TIMELINE.x) / MONTH_STEP)));
    if (next === last.current) return;
    last.current = next;
    setMonth(next);
  }, active && !reduced);
  return reduced ? 0 : month;
}

export function TwinLayer({ active, labels }: { active: boolean; labels: SceneLabels }) {
  const months = labels.twin.months;
  const month = useTwinMonth(active);
  const flow = MONTH_FLOW[month];
  const load = loadOf(flow);
  const corners: Vec3[] = [
    [TERMINAL.x, TERMINAL.y + TERMINAL.d, 0],
    [TERMINAL.x + TERMINAL.w, TERMINAL.y + TERMINAL.d, 0],
    [TERMINAL.x + TERMINAL.w, TERMINAL.y, 0],
  ];

  return (
    <Layer active={active}>
      {/* Пол модели закрывает фон: за прозрачной коробкой не мелькают машины парковки */}
      <Plate x={TERMINAL.x} y={TERMINAL.y} z={TWIN_Z} w={TERMINAL.w} d={TERMINAL.d} r={3} tone="paper" ink="hair" dashed />
      {TWIN_CHECKIN.map((x) => (
        <Prism key={x} x={x - 15} y={TWIN_CHECKIN_Y - 5} z={TWIN_Z} w={30} d={10} h={4} r={1} tone="ghost" ink="hair" dashed hatch={false} />
      ))}
      {TWIN_GATES.map((x) => (
        <Plate key={x} x={x - 12} y={TWIN_GATE_Y - 6} z={TWIN_Z} w={24} d={14} r={3} tone="signalSoft" ink="hair" />
      ))}
      {/*
        Густота потоков следует за месяцем на шкале: в пик пассажиров больше. На каждом потоке всегда
        MAX_BEADS пассажиров с постоянным сдвигом фазы, лишние плавно гаснут — смена месяца не переставляет
        остальных (при смене count у Beads все бусины перескакивали бы на новые места).
      */}
      {TWIN_FLOWS.map((route, i) =>
        Array.from({ length: MAX_BEADS }, (_, k) => (
          <g key={`${i}-${k}`} className={classNames(cls.fadeable, { [cls.faded]: k >= LOAD_BEADS[load] })}>
            <Beads
              route={route}
              count={1}
              speed={34}
              size={3.6}
              tone="signal"
              active={active}
              track={k === 0}
              phase={i / TWIN_FLOWS.length + BEAD_PHASE[k]}
            />
          </g>
        )),
      )}
      <Prism x={TERMINAL.x} y={TERMINAL.y} z={TWIN_Z} w={TERMINAL.w} d={TERMINAL.d} h={TERMINAL.h} r={3} tone="ghost" dashed hatch={false} />
      {/* Шкала горизонта моделирования */}
      <Plate x={TIMELINE.x} y={TIMELINE.y} z={TWIN_Z} w={TIMELINE.w} d={TIMELINE.d} r={3} tone="paper" />
      {months.map((name, i) => (
        <IsoLabel key={name} at={[TIMELINE.x + i * MONTH_STEP + 8, TIMELINE.y + TIMELINE.d - 5, TWIN_Z]} face="top" size={10}>
          {name}
        </IsoLabel>
      ))}
      {/* Бегунок: цвет — загруженность месяца под ним */}
      <Mover path={THUMB_PATH} duration={THUMB_DURATION} active={active} fade={0.05}>
        {() => <Prism x={0} y={TIMELINE.y - 3} z={TWIN_Z} w={THUMB.w} d={TIMELINE.d + 6} h={12} r={3} tone={LOAD_TONE[load]} hatch={false} />}
      </Mover>
      {/* Стойки «реальный терминал → модель» — поверх шкалы, чтобы пунктир не обрывался на ней */}
      {corners.map(([x, y], i) => (
        <IsoLine
          key={i}
          ink="hair"
          dashed
          points={[
            [x, y, TERMINAL.h + 6],
            [x, y, TWIN_Z],
          ]}
        />
      ))}
      <Rise delay={0.4}>
        <IsoTag at={[TERMINAL.x + TERMINAL.w - 60, TERMINAL.y, TWIN_Z + TERMINAL.h]} tone="brand" lift={16}>
          {labels.departments.twin}
        </IsoTag>
      </Rise>
      <Rise delay={0.6}>
        {/*
          Пассажиропоток месяца под бегунком — в той же бирке, что и подпись потоков: отдельная бирка
          на бегунке на узких экранах налезала на «Цифровой двойник» и «+12 мес»
        */}
        <IsoTag at={[TWIN_ENTRY_X, TERMINAL.y + 6, TWIN_Z]} tone="paper" lift={14}>
          {`${labels.twin.flows} · ${labels.twin.flowValue(flow)}`}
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
