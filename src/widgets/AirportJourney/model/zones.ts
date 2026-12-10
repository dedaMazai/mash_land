import type { Vec3, WorldBounds } from '@/src/shared/lib/iso';
import { PARKING_PATH, latestDocsPath } from '@/src/shared/config';
import {
  DEPOT,
  FORECAST_YARD,
  HANGAR,
  HUB,
  OFFICE,
  OFFICE_FLOORS,
  OFFICE_FLOOR_H,
  PARKING,
  RUNWAY,
  TAXIWAY,
  TERMINAL,
  TOWER,
} from './layout';

/**
 * Отделения аэропорта = продукты. Единый источник для карты (метки и области клика),
 * камеры (крупный план), карточек и навигации. Тексты — в i18n `journey.zones.<id>`.
 */

export type ProductId =
  | 'aodb'
  | 'forecast'
  | 'informing'
  | 'twin'
  | 'rms'
  | 'coreon'
  | 'gis'
  | 'rosa'
  | 'erp'
  | 'parking';

export type ZoneId = 'map' | ProductId;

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
  | 'forecast'
  /** Лес вокруг аэропорта — фон, ни в одну зону не входит */
  | 'forest';

export interface Zone {
  id: ZoneId;
  /** Мировой объём, который показывает камера */
  camera: WorldBounds;
  /** 'all' — ничего не гасим */
  focus: readonly SceneTag[] | 'all';
  /** Документация на сайте: актуальная версия /documents/{slug}/{version}, у Копаркинга — его страница */
  docs?: string;
}

export interface Product extends Zone {
  id: ProductId;
  /** Область клика на карте (мировой объём здания или площадки) */
  hotspot: WorldBounds;
  /** Точка метки с номером над отделением */
  pin: Vec3;
}

const OFFICE_TOP = OFFICE_FLOORS * OFFICE_FLOOR_H;
const TERMINAL_SPLIT = TERMINAL.x + 330;

/** Coreon: ангар ТОиР вместе с депо техники перед ним — один блок */
const COREON_BLOCK = {
  x: HANGAR.x - 8,
  y: HANGAR.y - 8,
  w: Math.max(HANGAR.w, DEPOT.w) + 16,
  d: DEPOT.y + DEPOT.d - HANGAR.y + 16,
  h: HANGAR.h + 8,
};

/** ГИС: лётное поле целиком — рулёжка, полоса травы и ВПП во всю длину */
const AIRFIELD_BLOCK = {
  x: RUNWAY.x,
  y: TAXIWAY.y - 6,
  w: RUNWAY.w,
  d: RUNWAY.y + RUNWAY.d - TAXIWAY.y + 12,
  h: 0,
};

export const MAP_ZONE: Zone = {
  id: 'map',
  camera: { x: 190, y: 70, w: 1000, d: 640, h: 60 },
  focus: 'all',
};

/** Порядок — маршрут обхода «по соседству», чтобы камера летала недалеко */
export const PRODUCTS: readonly Product[] = [
  {
    id: 'aodb',
    camera: { x: 110, y: 250, w: 330, d: 190, h: 170 },
    focus: ['hub'],
    hotspot: { ...HUB, h: HUB.h + 14 },
    pin: [HUB.x + HUB.w / 2, HUB.y + HUB.d / 2, HUB.h + 40],
    docs: latestDocsPath('aos'),
  },
  {
    id: 'forecast',
    camera: { x: 20, y: 420, w: 230, d: 190, h: 120 },
    focus: ['forecast'],
    hotspot: { ...FORECAST_YARD, h: 40 },
    pin: [FORECAST_YARD.x + 105, FORECAST_YARD.y + 85, 70],
    docs: latestDocsPath('aos'),
  },
  {
    id: 'informing',
    camera: { x: 330, y: 270, w: 360, d: 140, h: 250 },
    focus: ['terminal'],
    hotspot: { x: TERMINAL.x, y: TERMINAL.y, w: TERMINAL_SPLIT - TERMINAL.x, d: TERMINAL.d, h: TERMINAL.h + 6 },
    pin: [TERMINAL.x + 165, TERMINAL.y + 60, TERMINAL.h + 30],
    docs: latestDocsPath('aos'),
  },
  {
    id: 'twin',
    camera: { x: 300, y: 270, w: 600, d: 140, h: 230 },
    focus: ['terminal'],
    hotspot: { x: TERMINAL_SPLIT, y: TERMINAL.y, w: TERMINAL.x + TERMINAL.w - TERMINAL_SPLIT, d: TERMINAL.d, h: TERMINAL.h + 6 },
    pin: [TERMINAL_SPLIT + 135, TERMINAL.y + 60, TERMINAL.h + 30],
    docs: latestDocsPath('aos'),
  },
  {
    id: 'rms',
    camera: { x: 450, y: 440, w: 380, d: 210, h: 40 },
    focus: ['apron', 'aircraft', 'vehicles'],
    hotspot: { x: 300, y: 430, w: 520, d: 180, h: 20 },
    pin: [470, 560, 30],
    docs: latestDocsPath('aos'),
  },
  {
    id: 'coreon',
    camera: { x: 470, y: 420, w: 760, d: 220, h: 170 },
    focus: ['apron', 'vehicles', 'hangar'],
    hotspot: COREON_BLOCK,
    pin: [DEPOT.x + DEPOT.w / 2, DEPOT.y + DEPOT.d / 2, 34],
    docs: latestDocsPath('coreon'),
  },
  {
    id: 'gis',
    camera: { x: 700, y: 560, w: 620, d: 300, h: 90 },
    focus: ['airfield', 'aircraft'],
    hotspot: AIRFIELD_BLOCK,
    pin: [520, 725, 20],
    docs: latestDocsPath('gis'),
  },
  {
    id: 'rosa',
    camera: { x: 820, y: 300, w: 400, d: 560, h: 170 },
    focus: ['airfield', 'tower'],
    hotspot: { x: TOWER.x - 12, y: TOWER.y - 12, w: TOWER.w + 24, d: TOWER.d + 24, h: TOWER.h + 24 },
    pin: [TOWER.x + TOWER.w / 2, TOWER.y + TOWER.d / 2, TOWER.h + 56],
    docs: latestDocsPath('rosa'),
  },
  {
    id: 'erp',
    camera: { x: 1010, y: 40, w: 175, d: 150, h: 150 },
    focus: ['office'],
    hotspot: { ...OFFICE, h: OFFICE_TOP + 12 },
    pin: [OFFICE.x + OFFICE.w / 2, OFFICE.y + OFFICE.d / 2, OFFICE_TOP + 34],
  },
  {
    id: 'parking',
    camera: { x: 290, y: 30, w: 370, d: 230, h: 30 },
    focus: ['parking', 'road'],
    hotspot: { ...PARKING, h: 10 },
    pin: [PARKING.x + PARKING.w / 2, PARKING.y + PARKING.d / 2, 24],
    docs: `${PARKING_PATH}#documents`,
  },
];

export function findProduct(id: string): Product | undefined {
  return PRODUCTS.find((product) => product.id === id);
}

export function isDimmed(zone: Zone, tag: SceneTag): boolean {
  return zone.focus !== 'all' && !zone.focus.includes(tag);
}
