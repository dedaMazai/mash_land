import type { IsoTone } from '@/src/shared/ui/Iso';
import { FRAME_FLOORS, SECTION_COLS, SECTION_FLOORS } from './layout';
import type { ViewId } from './zones';

/**
 * Состояние «общих» объектов сцены на шаге: кромки этажей корпуса и ячейки шахматки.
 * Эти объекты видны в нескольких участках, поэтому их статусы считает модель, а не слой участка.
 */

const PLANNED: IsoTone = 'signalSoft';

/** Кромки перекрытий возводимого корпуса, снизу вверх */
export function frameTones(view: ViewId, step: number): readonly IsoTone[] {
  const floors = Array.from({ length: FRAME_FLOORS }, (_, i) => i);
  if (view === 'planning') {
    if (step === 0) return floors.map(() => 'paper');
    if (step < 3) return floors.map(() => PLANNED);
    // План/факт: нижние захватки приняты, две в работе, остальные по плану
    return floors.map((i) => (i < 4 ? 'okSoft' : i < 6 ? 'warnSoft' : PLANNED));
  }
  if (view === 'works') {
    const top = FRAME_FLOORS - 1;
    const topTone: IsoTone = step === 0 ? PLANNED : step < 4 ? 'warnSoft' : 'okSoft';
    return floors.map((i) => (i === top ? topTone : i < 4 ? 'okSoft' : 'paper'));
  }
  return floors.map(() => 'paper');
}

type Cells = readonly (readonly IsoTone[])[];

const grid = (pick: (floor: number, col: number) => IsoTone): Cells =>
  Array.from({ length: SECTION_FLOORS }, (_, f) => Array.from({ length: SECTION_COLS }, (_, c) => pick(f, c)));

/** Помещения, по которым массово создают приёмки (два этажа) */
const SELECTED = (floor: number) => floor === 3 || floor === 4;
/** Квартира с критическим дефектом */
const CRITICAL = { floor: 4, col: 2 } as const;

/** Детерминированная «пёстрая» шахматка: часть помещений уже готова, часть с замечаниями */
const baseStatus = (floor: number, col: number): IsoTone => {
  const k = (floor * 7 + col * 3) % 10;
  if (k < 5) return 'okSoft';
  if (k < 7) return 'warnSoft';
  return 'glass';
};

/** Окна-ячейки готовой секции [этаж][колонка] */
export function sectionCells(view: ViewId, step: number): Cells {
  if (view !== 'readiness') return grid(() => 'glass');
  if (step === 0) return grid(baseStatus);
  if (step === 1) return grid((f, c) => (SELECTED(f) ? 'signalSoft' : baseStatus(f, c)));
  if (step === 2) {
    return grid((f, c) => {
      if (f === CRITICAL.floor && c === CRITICAL.col) return 'alert';
      return SELECTED(f) ? 'warnSoft' : baseStatus(f, c);
    });
  }
  return grid((f, c) => (SELECTED(f) ? 'ok' : baseStatus(f, c)));
}

export { CRITICAL as CRITICAL_CELL };
