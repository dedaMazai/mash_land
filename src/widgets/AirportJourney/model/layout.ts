/**
 * Раскладка аэропорта в мировых координатах (единица ≈ экранный пиксель при масштабе 1).
 * Порядок отрисовки объектов подобран под эту раскладку: дальние (меньшие x + y) — раньше.
 *
 *   y ↓   0 ─ landside: парковка, административный корпус
 *       220 ─ подъездная дорога
 *       280 ─ дата-хаб, терминал, КДП
 *       400 ─ перрон со стоянками, ангар
 *       650 ─ рулёжная дорожка
 *       760 ─ ВПП
 */

import type { Vec3 } from '@/src/shared/lib/iso';

export interface Box {
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
}

export const WORLD = { x: 0, y: 0, w: 1400, d: 920 } as const;

export const PARKING = { x: 300, y: 40, w: 340, d: 160 } as const;
export const PARKING_SPOT = { w: 34, d: 56, gap: 6 } as const;
export const PARKING_ROWS = [PARKING.y + 12, PARKING.y + PARKING.d - 12 - PARKING_SPOT.d] as const;
export const PARKING_COLS = 8;
export const PARKING_GATE: Vec3 = [PARKING.x + PARKING.w - 30, PARKING.y + PARKING.d + 8, 0];
/** Место напротив ворот не размечено: через него машины проезжают с въезда в проход */
export const PARKING_ENTRY_SPOT = { row: 1, col: PARKING_COLS - 1 } as const;
/**
 * Круг машины, заезжающей на парковку, с. Попутный поток дороги (на запад) идёт
 * с периодом вдвое больше и той же скоростью, так что машина въезда едет в потоке
 * посередине между двумя попутными и не проезжает сквозь них.
 */
export const PARKING_ENTRY_PERIOD = 13;

export const OFFICE: Box = { x: 1040, y: 60, w: 110, d: 100, h: 0 };
export const OFFICE_FLOORS = 5;
export const OFFICE_FLOOR_H = 24;
/** Кровля бэк-офиса: плита и блок оборудования строго по центру (под меткой и вводом AODB) */
export const OFFICE_ROOF_H = 3;
export const OFFICE_UNIT = { w: 26, d: 20, h: 7 } as const;

export const ROAD = { x: 0, y: 218, w: 1320, d: 42 } as const;
/** Въезд на парковку: полоса от дороги до ворот */
export const DRIVEWAY = { x: PARKING.x + PARKING.w - 46, y: PARKING.y + PARKING.d, w: 32, d: ROAD.y - PARKING.y - PARKING.d } as const;
/** Камера распознавания номеров — на столбе у правой кромки въезда */
export const PARKING_CAMERA: Vec3 = [DRIVEWAY.x + DRIVEWAY.w + 5, DRIVEWAY.y + 4, 0];

export const HUB: Box = { x: 140, y: 290, w: 110, d: 100, h: 40 };
export const TERMINAL: Box = { x: 300, y: 280, w: 600, d: 120, h: 44 };
export const TERMINAL_ROOF_H = 6;
export const TOWER = { x: 955, y: 305, w: 30, d: 30, h: 110, cabH: 16 } as const;

export const APRON = { x: 270, y: 400, w: 740, d: 210 } as const;
/** Центры стоянок по x; самолёты стоят носом к терминалу */
export const STANDS = [390, 550, 710] as const;
export const STAND_NOSE_Y = 452;
export const AIRCRAFT_HALF = 55;
export const STAND_CENTER_Y = STAND_NOSE_Y + AIRCRAFT_HALF;

export const HANGAR: Box = { x: 1060, y: 380, w: 160, d: 140, h: 46 };
export const DEPOT = { x: 1060, y: 548, w: 150, d: 52 } as const;

export const SERVICE_ROAD_Y = 625;
export const TAXIWAY = { x: 100, y: 650, w: 1200, d: 30 } as const;
export const RUNWAY = { x: 0, y: 760, w: 1400, d: 70 } as const;
export const RUNWAY_CENTER_Y = RUNWAY.y + RUNWAY.d / 2;
/** Полоса травы за ВПП (ближе к зрителю) */
export const FAR_GRASS = { x: -40, y: RUNWAY.y + RUNWAY.d + 10, w: 1480, d: 70 } as const;

export const FORECAST_YARD = { x: 30, y: 430, w: 210, d: 170 } as const;

/** Экранная область пола с запасом под любой ракурс камеры */
export const FLOOR_RECT = { x: -1300, y: -300, w: 3000, h: 1700 } as const;
