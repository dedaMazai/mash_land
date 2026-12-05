import { project, type Vec2 } from './projection';

/** Прямоугольник в координатах viewBox */
export interface ViewBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Мировой объём, который должна показать камера */
export interface WorldBounds {
  x: number;
  y: number;
  w: number;
  d: number;
  /** Нижняя отметка кадра: снимать верх здания, а не его основание */
  z?: number;
  /** Высота самого высокого объекта в кадре (от z) */
  h?: number;
}

/** Зона экрана (в долях), куда надо вписать цель: остальное занимает UI */
export interface FocusRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const FULL_FOCUS: FocusRect = { x: 0, y: 0, w: 1, h: 1 };

/** Экранный bbox мирового объёма */
export function boundsToBox({ x, y, w, d, z = 0, h = 0 }: WorldBounds, padding = 0): ViewBox {
  const corners: Vec2[] = [];
  for (const cx of [x, x + w]) {
    for (const cy of [y, y + d]) {
      corners.push(project(cx, cy, z), project(cx, cy, z + h));
    }
  }
  const xs = corners.map((c) => c[0]);
  const ys = corners.map((c) => c[1]);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  return {
    x: minX - padding,
    y: minY - padding,
    w: Math.max(...xs) - minX + padding * 2,
    h: Math.max(...ys) - minY + padding * 2,
  };
}

/**
 * viewBox, при котором цель вписывается (meet) в focus-область
 * вьюпорта заданного размера. Вьюпорт отображается без искажения
 * (preserveAspectRatio="none" + совпадающее соотношение сторон).
 */
export function fitViewBox(target: ViewBox, viewportW: number, viewportH: number, focus: FocusRect = FULL_FOCUS): ViewBox {
  const safeW = Math.max(viewportW, 1);
  const safeH = Math.max(viewportH, 1);
  const scale = Math.min((focus.w * safeW) / target.w, (focus.h * safeH) / target.h);
  const w = safeW / scale;
  const h = safeH / scale;
  const centerX = target.x + target.w / 2;
  const centerY = target.y + target.h / 2;
  return {
    x: centerX - (focus.x + focus.w / 2) * w,
    y: centerY - (focus.y + focus.h / 2) * h,
    w,
    h,
  };
}

export function lerpViewBox(a: ViewBox, b: ViewBox, t: number): ViewBox {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    w: a.w + (b.w - a.w) * t,
    h: a.h + (b.h - a.h) * t,
  };
}

export function viewBoxToString({ x, y, w, h }: ViewBox): string {
  return `${Math.round(x * 100) / 100} ${Math.round(y * 100) / 100} ${Math.round(w * 100) / 100} ${Math.round(h * 100) / 100}`;
}
