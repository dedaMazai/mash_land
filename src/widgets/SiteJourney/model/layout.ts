/**
 * Раскладка стройплощадки в мировых координатах (единица ≈ экранный пиксель при масштабе 1).
 * x — вправо-вниз, y — влево-вниз, z — вверх. Порядок отрисовки — «художник»: меньшие x + y раньше.
 *
 * Высокое — у дальних сторон забора, низкое — ближе к зрителю: так ничто не прячется за корпусами.
 *
 *   y ↓    40 ─ дальний ряд: «призрак» следующей очереди, возводимый корпус, готовая секция
 *          20 ─ башенный кран за корпусами
 *         280 ─ штаб ПТО; пристройка управляющей компании
 *         330 ─ склад и паллеты входного контроля
 *         440 ─ диспетчерская, серверная и нормоконтроль у правого забора
 *         540 ─ КПП и тендерный офис у ворот
 *         600 ─ забор с воротами — граница контура заказчика
 *         640 ─ за забором, у улицы: офис продаж и шоурум (внешние кабинеты покупателя)
 *         760 ─ улица
 */

import type { Vec3 } from '@/src/shared/lib/iso';

export interface Box {
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
}

/** Огороженный участок — контур заказчика: данные и AI остаются внутри */
export const SITE = { x: 0, y: 0, w: 1000, d: 600 } as const;
export const FENCE_H = 22;

/** Ворота в переднем заборе (y = SITE.d) */
export const GATE = { x0: 70, x1: 170 } as const;
/** Будка КПП у ворот: пост охраны — аккредитация контрагентов */
export const CHECKPOINT: Box = { x: 186, y: 540, w: 40, d: 36, h: 30 };

/** Тендерный офис у ворот — два яруса бытовок; подрядчики подъезжают с улицы */
export const CABIN = { w: 64, d: 28, h: 26 } as const;
export const TENDER_OFFICE: Box = { x: 244, y: 548, w: CABIN.w * 2, d: CABIN.d, h: CABIN.h * 2 };
/** Где на площадке у улицы ждут подрядчики */
export const CONTRACTOR_SPOTS: readonly Vec3[] = [
  [180, 660, 0],
  [240, 660, 0],
  [300, 660, 0],
  [360, 660, 0],
];

/** Площадка входного контроля: навес склада и паллеты рядом */
export const WAREHOUSE: Box = { x: 20, y: 330, w: 120, d: 120, h: 48 };
export const PALLET_SPOTS: readonly Vec3[] = [
  [160, 380, 0],
  [200, 380, 0],
  [160, 416, 0],
  [200, 416, 0],
];
/** Где грузовик останавливается под разгрузку */
export const TRUCK_STOP: Vec3 = [120, 524, 0];

/** Штаб ПТО перед корпусом, левее его фасада: график производства работ, структура, накопительный отчёт */
export const PTO_OFFICE: Box = { x: 230, y: 300, w: CABIN.w * 2, d: CABIN.d, h: CABIN.h * 2 };
/** Диспетчерская с экранами — у правого забора, перед высокими корпусами (низкие постройки — вперёд) */
export const CONTROL: Box = { x: 760, y: 440, w: 110, d: 70, h: 44 };
/** Серверная — контур заказчика: сюда приходит очередь из мобильного приложения и работает AI */
export const SERVER: Box = { x: 890, y: 440, w: CABIN.w, d: CABIN.d, h: CABIN.h };
/** Нормоконтроль: утверждение отчётов о несоответствии */
export const NORM_OFFICE: Box = { x: 890, y: 494, w: CABIN.w, d: CABIN.d, h: CABIN.h };

/** Возводимый корпус у дальнего забора: каркас с захватками по этажам */
export const FRAME = { x: 300, y: 60, w: 220, d: 170 } as const;
export const FRAME_FLOORS = 8;
export const FLOOR_H = 26;
export const SLAB_H = 4;
/** Сколько нижних этажей уже со стенами; выше — голый каркас */
export const FRAME_WALLED = 4;
/** Шаг колонн каркаса по x и по y */
export const FRAME_GRID = { x: 4, y: 3 } as const;
export const FRAME_TOP = FRAME_FLOORS * FLOOR_H;

/** Башенный кран за корпусами, между каркасом и готовой секцией; стрела — над каркасом */
export const CRANE = { x: 566, y: 18, mast: 300, jib: 250, counter: 90 } as const;
/** Штабель плит у корпуса: отсюда кран берёт груз (между каркасом и готовой секцией, ничем не заслонён) */
export const STOCKPILE: Box = { x: 564, y: 252, w: 36, d: 22, h: 12 };
/** Куда кран опускает плиту — на верхнее перекрытие каркаса */
export const CRANE_DROP: Vec3 = [430, 150, 0];

/** Готовая секция: фасад — шахматка помещений */
export const SECTION = { x: 620, y: 40, w: 240, d: 180 } as const;
export const SECTION_FLOORS = 8;
export const SECTION_COLS = 6;
export const SECTION_TOP = SECTION_FLOORS * FLOOR_H;

/** Пристройка управляющей компании у готовой секции; под ней — щитовая */
export const UK_OFFICE: Box = { x: 650, y: 300, w: 180, d: 64, h: 30 };

/** Следующая очередь в дальнем углу — пунктирный «призрак» 3D-модели */
export const NEXT_PHASE = { x: 40, y: 110, w: 140, d: 120 } as const;
export const NEXT_PHASE_FLOORS = 6;

/** За забором: офис продаж и шоурум с выдачей ключей */
export const SALES: Box = { x: 420, y: 640, w: 150, d: 72, h: 34 };
export const SHOWROOM: Box = { x: 640, y: 640, w: 170, d: 72, h: 34 };

/**
 * Фоновое движение. Полосы улицы: `west` (ближе к забору) идёт к −x, `east` — к +x.
 * Бетоновоз: с полосы `east` в ворота, вдоль склада к фасаду корпуса (там стоит под разгрузкой),
 * обратно к воротам и на полосу `west` — ничего не задевая и никого не сбивая
 * (фазы потоков подобраны так, что на въезде и выезде полоса свободна).
 */
export const LANES = { west: 770, east: 810 } as const;
export const GATE_LANE_X = 104;
export const MIXER_STOP: Vec3 = [450, 282, 0];
const MIXER_YARD_Y = 476;
export const MIXER_ROUTE: readonly Vec3[] = [
  [-200, LANES.east, 0],
  [GATE_LANE_X, LANES.east, 0],
  [GATE_LANE_X, MIXER_YARD_Y, 0],
  [MIXER_STOP[0], MIXER_YARD_Y, 0],
  MIXER_STOP,
  [MIXER_STOP[0], MIXER_YARD_Y, 0],
  [GATE_LANE_X, MIXER_YARD_Y, 0],
  [GATE_LANE_X, LANES.west, 0],
  [-200, LANES.west, 0],
];
/** Тротуар перед павильонами: дорожки пешеходов */
export const WALKWAYS = { back: 726, front: 736 } as const;
/** Прораб ходит между штабом ПТО и корпусом — правее штаба, левее бетоновоза */
export const FOREMAN_ROUTE: readonly Vec3[] = [
  [372, 322, 0],
  [372, 262, 0],
  [412, 262, 0],
];

/** Улица вдоль фасада площадки */
export const STREET = { x: -140, y: 750, w: 1300, d: 80 } as const;
/** Тротуар-площадка между забором и улицей */
export const PLAZA = { x: -140, y: SITE.d + 12, w: 1300, d: 130 } as const;

/** Проезд от ворот вглубь площадки */
export const DRIVEWAY = { x: GATE.x0 + 10, y: 440, w: GATE.x1 - GATE.x0 - 20, d: SITE.d - 440 + 12 } as const;

/** Экранная область пола (с запасом под любые ракурсы камеры) */
export const FLOOR_RECT = { x: -1400, y: -700, w: 3200, h: 2200 } as const;
