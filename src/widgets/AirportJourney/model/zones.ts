import type { WorldBounds } from '@/src/shared/lib/iso';

/**
 * Шаги путешествия по аэропорту. Единый источник для сцены (камера, подсветка),
 * карточек продуктов и ленты шагов. Тексты — в i18n `journey.zones.<id>`.
 */

export type ZoneId =
  | 'overview'
  | 'aodb'
  | 'rms'
  | 'coreon'
  | 'informing'
  | 'twin'
  | 'forecast'
  | 'gis'
  | 'rosa'
  | 'parking'
  | 'erp'
  | 'finale';

/** Теги объектов сцены — по ним решается, что подсвечено, а что погашено */
export type SceneTag =
  | 'hub'
  | 'terminal'
  | 'tower'
  | 'apron'
  | 'aircraft'
  | 'vehicles'
  | 'hangar'
  | 'airfield'
  | 'parking'
  | 'road'
  | 'office'
  | 'forecast';

export type ZoneKind = 'intro' | 'product' | 'outro';

export interface ZoneDocs {
  href: string;
}

export interface Zone {
  id: ZoneId;
  kind: ZoneKind;
  /** Мировой объём, который показывает камера */
  camera: WorldBounds;
  /** 'all' — ничего не гасим */
  focus: readonly SceneTag[] | 'all';
  /** Количество фич и метрик в i18n */
  features: number;
  metrics: number;
  docs?: ZoneDocs;
}

const DOCS_BASE = 'https://cd-it.ru/documents';

export const ZONES: readonly Zone[] = [
  {
    id: 'overview',
    kind: 'intro',
    camera: { x: 180, y: 60, w: 1100, d: 700, h: 60 },
    focus: 'all',
    features: 0,
    metrics: 3,
  },
  {
    id: 'aodb',
    kind: 'product',
    camera: { x: 80, y: 180, w: 1080, d: 330, h: 120 },
    focus: ['hub', 'terminal', 'tower', 'hangar', 'parking', 'office'],
    features: 5,
    metrics: 2,
    docs: { href: `${DOCS_BASE}/aos` },
  },
  {
    id: 'rms',
    kind: 'product',
    camera: { x: 250, y: 400, w: 960, d: 240, h: 60 },
    focus: ['apron', 'aircraft', 'vehicles', 'hangar'],
    features: 4,
    metrics: 2,
    docs: { href: `${DOCS_BASE}/aos` },
  },
  {
    id: 'coreon',
    kind: 'product',
    camera: { x: 300, y: 380, w: 760, d: 260, h: 190 },
    focus: ['apron', 'aircraft', 'vehicles'],
    features: 6,
    metrics: 2,
    docs: { href: `${DOCS_BASE}/coreon` },
  },
  {
    id: 'informing',
    kind: 'product',
    camera: { x: 290, y: 270, w: 620, d: 150, h: 250 },
    focus: ['terminal'],
    features: 4,
    metrics: 2,
    docs: { href: `${DOCS_BASE}/aos` },
  },
  {
    id: 'twin',
    kind: 'product',
    camera: { x: 260, y: 260, w: 760, d: 400, h: 240 },
    focus: ['terminal'],
    features: 4,
    metrics: 2,
    docs: { href: `${DOCS_BASE}/aos` },
  },
  {
    id: 'forecast',
    kind: 'product',
    camera: { x: 0, y: 400, w: 300, d: 230, h: 150 },
    focus: ['forecast', 'hub'],
    features: 4,
    metrics: 2,
    docs: { href: `${DOCS_BASE}/aos` },
  },
  {
    id: 'gis',
    kind: 'product',
    camera: { x: 160, y: 420, w: 1060, d: 400, h: 90 },
    focus: ['airfield', 'aircraft', 'apron', 'vehicles', 'hangar'],
    features: 5,
    metrics: 2,
    docs: { href: `${DOCS_BASE}/gis` },
  },
  {
    id: 'rosa',
    kind: 'product',
    camera: { x: 760, y: 300, w: 560, d: 560, h: 200 },
    focus: ['airfield', 'tower', 'aircraft'],
    features: 3,
    metrics: 2,
    docs: { href: `${DOCS_BASE}/rosa` },
  },
  {
    id: 'parking',
    kind: 'product',
    camera: { x: 280, y: 20, w: 420, d: 250, h: 40 },
    focus: ['parking', 'road'],
    features: 6,
    metrics: 2,
  },
  {
    id: 'erp',
    kind: 'product',
    camera: { x: 990, y: 30, w: 220, d: 190, h: 150 },
    focus: ['office'],
    features: 6,
    metrics: 2,
  },
  {
    id: 'finale',
    kind: 'outro',
    camera: { x: 120, y: 40, w: 1200, d: 760, h: 60 },
    focus: 'all',
    features: 0,
    metrics: 0,
  },
];

export const PRODUCT_ZONES = ZONES.filter((zone) => zone.kind === 'product');

export function isDimmed(zone: Zone, tag: SceneTag): boolean {
  return zone.focus !== 'all' && !zone.focus.includes(tag);
}
