import type { Vec3, WorldBounds } from '@/src/shared/lib/iso';
import type { FlowId } from './flows';
import {
  CHECKPOINT,
  CONTROL,
  FRAME,
  FRAME_TOP,
  NEXT_PHASE,
  PTO_OFFICE,
  SALES,
  SECTION,
  SECTION_TOP,
  SHOWROOM,
  TENDER_OFFICE,
  UK_OFFICE,
  WAREHOUSE,
} from './layout';

/**
 * Участки стройплощадки = блоки PDP. Единый источник для карты (метки и области клика),
 * камеры (крупный план участка и отдельных шагов), карточек и навигации.
 * Порядок — маршрут обхода по циклу строительства: от выбора подрядчика до эксплуатации.
 * Тексты — в i18n `journey.zones.<id>` (шаги — массив `steps` той же длины, что здесь).
 */

export type ZoneId =
  | 'tenders'
  | 'planning'
  | 'materials'
  | 'works'
  | 'mobile'
  | 'readiness'
  | 'sales'
  | 'handover'
  | 'operation'
  | 'control'
  | 'bim';

export type ViewId = 'map' | ZoneId;

/** Фаза цикла — группа в легенде общего плана */
export type PhaseId = 'procurement' | 'construction' | 'handover' | 'operation' | 'management';

/** Теги объектов сцены — по ним решается, что подсвечено, а что погашено */
export type SceneTag =
  | 'fence'
  | 'gate'
  | 'tenders'
  | 'warehouse'
  | 'pto'
  | 'frame'
  | 'crane'
  | 'section'
  | 'uk'
  | 'backyard'
  | 'control'
  | 'ghost'
  | 'plaza'
  | 'sales'
  | 'showroom';

export interface StepSpec {
  /** Полоса статусов в карточке: какой жизненный цикл и где мы в нём сейчас */
  lifecycle?: { flow: FlowId; at: number; alert?: boolean };
  /** Свой кадр камеры на шаге; без него — кадр участка */
  camera?: WorldBounds;
}

export interface View {
  id: ViewId;
  /** Мировой объём, который показывает камера */
  camera: WorldBounds;
  /** 'all' — ничего не гасим */
  focus: readonly SceneTag[] | 'all';
}

export interface Zone extends View {
  id: ZoneId;
  phase: PhaseId;
  /** Код модуля в лицензии (раздел 4 описания) */
  module: 'base' | 'construction' | 'acceptance' | 'deals' | 'tenders' | 'ai_agent' | 'warranty' | 'mobile' | 'bim';
  /** Область клика на карте */
  hotspot: WorldBounds;
  /** Точка метки с номером */
  pin: Vec3;
  steps: readonly StepSpec[];
  /** Блок в разработке — помечается «скоро» */
  soon?: boolean;
}

export const MAP_VIEW: View = {
  id: 'map',
  camera: { x: -20, y: 0, w: 1010, d: 810, h: 150 },
  focus: 'all',
};

const at = (flow: FlowId, index: number, alert = false): StepSpec => ({ lifecycle: { flow, at: index, alert } });

/** Общий кадр «этаж корпуса — серверная»: очередь из приложения улетает в контур */
const SYNC_SHOT: WorldBounds = { x: 300, y: 60, w: 670, d: 470, h: 200 };

export const ZONES: readonly Zone[] = [
  {
    id: 'tenders',
    phase: 'procurement',
    module: 'tenders',
    camera: { x: 150, y: 520, w: 260, d: 190, h: 90 },
    focus: ['tenders', 'gate', 'plaza'],
    hotspot: { x: CHECKPOINT.x, y: CHECKPOINT.y, w: TENDER_OFFICE.x + TENDER_OFFICE.w - CHECKPOINT.x, d: 40, h: TENDER_OFFICE.h },
    pin: [TENDER_OFFICE.x + TENDER_OFFICE.w / 2, TENDER_OFFICE.y + TENDER_OFFICE.d / 2, TENDER_OFFICE.h + 34],
    steps: [at('tender', 0), at('tender', 1), at('tender', 2), at('tender', 3), at('tender', 4), at('tender', 6)],
  },
  {
    id: 'planning',
    phase: 'construction',
    module: 'construction',
    camera: { x: 220, y: 50, w: 310, d: 300, h: 220 },
    focus: ['pto', 'frame'],
    hotspot: { ...PTO_OFFICE },
    pin: [PTO_OFFICE.x + PTO_OFFICE.w / 2, PTO_OFFICE.y + PTO_OFFICE.d / 2, PTO_OFFICE.h + 30],
    steps: [at('plan', 0), at('plan', 1), at('plan', 1, true), at('plan', 3)],
  },
  {
    id: 'materials',
    phase: 'construction',
    module: 'construction',
    camera: { x: 10, y: 320, w: 260, d: 300, h: 60 },
    focus: ['warehouse', 'gate'],
    hotspot: { x: WAREHOUSE.x, y: WAREHOUSE.y, w: 220, d: WAREHOUSE.d, h: WAREHOUSE.h },
    pin: [WAREHOUSE.x + WAREHOUSE.w / 2, WAREHOUSE.y + WAREHOUSE.d / 2, WAREHOUSE.h + 30],
    steps: [at('procedure', 0), at('procedure', 1), at('procedure', 3, true), at('procedure', 4)],
  },
  {
    id: 'works',
    phase: 'construction',
    module: 'construction',
    camera: { x: 290, y: 50, w: 250, d: 200, h: FRAME_TOP + 20 },
    focus: ['frame', 'crane'],
    hotspot: { ...FRAME, h: FRAME_TOP },
    pin: [FRAME.x + FRAME.w / 2, FRAME.y + FRAME.d / 2, FRAME_TOP + 30],
    steps: [
      at('procedure', 2),
      at('remark', 1, true),
      at('remark', 2),
      at('remark', 3),
      at('remark', 4),
      { lifecycle: { flow: 'nonconformance', at: 2 }, camera: { x: 300, y: 60, w: 670, d: 470, h: FRAME_TOP } },
    ],
  },
  {
    id: 'mobile',
    phase: 'construction',
    module: 'mobile',
    camera: { x: 290, y: 140, w: 160, d: 110, z: FRAME_TOP - 10, h: 90 },
    focus: ['frame'],
    hotspot: { x: FRAME.x + 10, y: FRAME.y + FRAME.d - 60, w: 90, d: 60, z: FRAME_TOP, h: 24 },
    pin: [FRAME.x + 44, FRAME.y + FRAME.d - 24, FRAME_TOP + 20],
    steps: [
      {},
      at('sync', 0),
      at('sync', 1, true),
      { lifecycle: { flow: 'sync', at: 3 }, camera: SYNC_SHOT },
      { camera: SYNC_SHOT },
    ],
  },
  {
    id: 'readiness',
    phase: 'handover',
    module: 'acceptance',
    camera: { x: 610, y: 30, w: 260, d: 210, h: SECTION_TOP + 10 },
    focus: ['section'],
    hotspot: { ...SECTION, h: SECTION_TOP },
    pin: [SECTION.x + SECTION.w / 2, SECTION.y + SECTION.d / 2, SECTION_TOP + 30],
    steps: [at('procedure', 0), at('procedure', 2), at('procedure', 3, true), at('procedure', 4)],
  },
  {
    id: 'sales',
    phase: 'handover',
    module: 'deals',
    camera: { x: 380, y: 600, w: 230, d: 170, h: 70 },
    focus: ['sales', 'plaza'],
    hotspot: { ...SALES },
    pin: [SALES.x + SALES.w / 2, SALES.y + SALES.d / 2, SALES.h + 30],
    steps: [at('deal', 0), at('deal', 1), at('deal', 2), at('deal', 3), at('deal', 4)],
  },
  {
    id: 'handover',
    phase: 'handover',
    module: 'acceptance',
    camera: { x: 610, y: 600, w: 230, d: 170, h: 70 },
    focus: ['showroom', 'plaza'],
    hotspot: { ...SHOWROOM },
    pin: [SHOWROOM.x + SHOWROOM.w / 2, SHOWROOM.y + SHOWROOM.d / 2, SHOWROOM.h + 30],
    steps: [at('client', 0), at('client', 2), at('client', 3), at('client', 4)],
  },
  {
    id: 'operation',
    phase: 'operation',
    module: 'warranty',
    camera: { x: 600, y: 280, w: 240, d: 150, h: 80 },
    focus: ['uk', 'section'],
    hotspot: { ...UK_OFFICE },
    pin: [UK_OFFICE.x + UK_OFFICE.w / 2, UK_OFFICE.y + UK_OFFICE.d / 2, UK_OFFICE.h + 30],
    steps: [at('procedure', 4), {}, at('ticket', 2), at('ticket', 3)],
  },
  {
    id: 'control',
    phase: 'management',
    module: 'ai_agent',
    camera: { x: 740, y: 420, w: 230, d: 120, h: 90 },
    focus: ['control', 'backyard'],
    hotspot: { ...CONTROL },
    pin: [CONTROL.x + CONTROL.w / 2, CONTROL.y + CONTROL.d / 2, CONTROL.h + 30],
    steps: [
      { camera: { x: -20, y: 0, w: 1010, d: 810, h: 150 } },
      {},
      at('approval', 2),
      {},
    ],
  },
  {
    id: 'bim',
    phase: 'management',
    module: 'bim',
    soon: true,
    camera: { x: 30, y: 100, w: 160, d: 140, h: 170 },
    focus: ['ghost'],
    hotspot: { ...NEXT_PHASE, h: 150 },
    pin: [NEXT_PHASE.x + NEXT_PHASE.w / 2, NEXT_PHASE.y + NEXT_PHASE.d / 2, 190],
    steps: [{}],
  },
];

export function isZone(view: View): view is Zone {
  return view.id !== 'map';
}

/** Кадр, который показывает камера на шаге участка */
export function stepCamera(zone: Zone, step: number): WorldBounds {
  return zone.steps[step]?.camera ?? zone.camera;
}

export function findZone(id: string): Zone | undefined {
  return ZONES.find((zone) => zone.id === id);
}

/** Адрес вида `#works/3` (шаг с единицы) → участок и шаг с нуля */
export function parseZoneHash(hash: string): { zone: Zone; step: number } | null {
  const [id, raw] = hash.replace(/^#/, '').split('/');
  const zone = findZone(id ?? '');
  if (!zone) return null;
  const n = Number.parseInt(raw ?? '1', 10);
  const step = Number.isFinite(n) ? Math.min(Math.max(n - 1, 0), zone.steps.length - 1) : 0;
  return { zone, step };
}

export function zoneHash(id: ZoneId, step: number): string {
  return step > 0 ? `#${id}/${step + 1}` : `#${id}`;
}

export function isDimmed(view: View, tag: SceneTag): boolean {
  return view.focus !== 'all' && !view.focus.includes(tag);
}

export const PHASES: readonly PhaseId[] = ['procurement', 'construction', 'handover', 'operation', 'management'];
