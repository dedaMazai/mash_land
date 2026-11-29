/**
 * Изометрическая проекция (диметрия с углом 25°, как в «рисованных» схемах).
 *
 * Мировые координаты: x — вправо-вниз, y — влево-вниз, z — вверх.
 * Зритель смотрит со стороны +x, +y, +z, поэтому из боковых граней видны
 * «левая» (плоскость y = y + d) и «правая» (плоскость x = x + w).
 */

export type Vec2 = readonly [number, number];
export type Vec3 = readonly [number, number, number];

export const ISO_ANGLE_DEG = 25;
const DEG = Math.PI / 180;
const ARC_STEPS = 5;

export const ISO_CX = Math.cos(ISO_ANGLE_DEG * DEG);
export const ISO_SY = Math.sin(ISO_ANGLE_DEG * DEG);

/** Округление до сотых — короче строки путей, без видимой потери точности */
export const round2 = (value: number): number => Math.round(value * 100) / 100;

/** Мировая точка → экранная (координаты viewBox) */
export function project(x: number, y: number, z = 0): Vec2 {
  return [(x - y) * ISO_CX, (x + y) * ISO_SY - z];
}

export function projectVec(point: Vec3): Vec2 {
  return project(point[0], point[1], point[2]);
}

/** Глубина для сортировки «художника»: больше — ближе к зрителю */
export function depthOf(x: number, y: number, z = 0): number {
  return x + y + z * 0.01;
}

/** Экранные точки → строка пути SVG */
export function toPath(points: readonly Vec2[], closed = true): string {
  if (points.length === 0) return '';
  const body = points.map(([px, py]) => `${round2(px)} ${round2(py)}`).join('L');
  return `M${body}${closed ? 'Z' : ''}`;
}

export interface Footprint {
  x: number;
  y: number;
  w: number;
  d: number;
  /** Радиус скругления углов в плане */
  r?: number;
}

export interface PrismSpec extends Footprint {
  z?: number;
  h: number;
}

interface FootprintChains {
  /** Ближняя-левая кромка (по y = y + d), от угла xmin к углу xmax */
  left: Vec2[];
  /** Ближняя-правая кромка (по x = x + w), от угла ymax к углу ymin */
  right: Vec2[];
  /** Дальние кромки, замыкающие контур */
  back: Vec2[];
}

function arc(cx: number, cy: number, r: number, fromDeg: number, toDeg: number, steps: number): Vec2[] {
  if (r <= 0) return [[cx, cy]];
  const points: Vec2[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const angle = (fromDeg + ((toDeg - fromDeg) * i) / steps) * DEG;
    points.push([cx + r * Math.cos(angle), cy + r * Math.sin(angle)]);
  }
  return points;
}

/** Контур прямоугольника со скруглёнными углами, разбитый на видимые кромки */
function footprintChains({ x, y, w, d, r = 0 }: Footprint): FootprintChains {
  const radius = Math.max(0, Math.min(r, w / 2, d / 2));
  const x0 = x + radius;
  const x1 = x + w - radius;
  const y0 = y + radius;
  const y1 = y + d - radius;

  return {
    left: [...arc(x0, y1, radius, 135, 90, ARC_STEPS), ...arc(x1, y1, radius, 90, 45, ARC_STEPS)],
    right: [...arc(x1, y1, radius, 45, 0, ARC_STEPS), ...arc(x1, y0, radius, 0, -45, ARC_STEPS)],
    back: [
      ...arc(x1, y0, radius, -45, -90, ARC_STEPS),
      ...arc(x0, y0, radius, -90, -180, ARC_STEPS * 2),
      ...arc(x0, y1, radius, 180, 135, ARC_STEPS),
    ],
  };
}

const lift = (points: readonly Vec2[], z: number): Vec2[] => points.map(([px, py]) => project(px, py, z));

/** Плоская плашка (пол, разметка, тень) */
export function plate(spec: Footprint & { z?: number }): string {
  const chains = footprintChains(spec);
  return toPath(lift([...chains.left, ...chains.right, ...chains.back], spec.z ?? 0));
}

export interface PrismGeometry {
  top: string;
  left: string;
  right: string;
  /** Видимая нижняя кромка (для обводки) */
  base: string;
  /** Контур верхней грани (для обводки) */
  rim: string;
  edges: string;
  /** Полный силуэт — для тени и hit-area */
  silhouette: string;
  center: {
    top: Vec2;
    left: Vec2;
    right: Vec2;
  };
}

/** Призма: верхняя грань + две видимые боковые + кромки для обводки */
export function prism(spec: PrismSpec): PrismGeometry {
  const { x, y, w, d, h } = spec;
  const z = spec.z ?? 0;
  const zt = z + h;
  const chains = footprintChains(spec);

  const leftBottom = lift(chains.left, z);
  const leftTop = lift(chains.left, zt);
  const rightBottom = lift(chains.right, z);
  const rightTop = lift(chains.right, zt);
  const topRing = lift([...chains.left, ...chains.right, ...chains.back], zt);

  const lastLeft = leftBottom.length - 1;
  const lastRight = rightBottom.length - 1;

  const edges = [
    toPath([leftTop[0], leftBottom[0]], false),
    toPath([leftTop[lastLeft], leftBottom[lastLeft]], false),
    toPath([rightTop[lastRight], rightBottom[lastRight]], false),
  ].join('');

  const backTop = lift(chains.back, zt);

  return {
    top: toPath(topRing),
    left: toPath([...leftBottom, ...[...leftTop].reverse()]),
    right: toPath([...rightBottom, ...[...rightTop].reverse()]),
    base: toPath([...leftBottom, ...rightBottom], false),
    rim: toPath(topRing),
    edges,
    silhouette: toPath([...leftBottom, ...rightBottom, ...backTop]),
    center: {
      top: project(x + w / 2, y + d / 2, zt),
      left: project(x + w / 2, y + d, z + h / 2),
      right: project(x + w, y + d / 2, z + h / 2),
    },
  };
}

export interface ExtrudeGeometry {
  top: string;
  /** Видимые боковые грани, уже отсортированные от дальней к ближней */
  sides: { d: string; facing: 'left' | 'right' }[];
  rim: string;
}

/**
 * Вытягивание произвольного плоского многоугольника по z
 * (крылья, кили, кровли сложной формы). Видимыми считаются грани,
 * чья внешняя нормаль смотрит в сторону зрителя (+x или +y).
 */
export function extrude(points: readonly Vec2[], z: number, h: number): ExtrudeGeometry {
  const n = points.length;
  // Ориентация контура: площадь > 0 — по часовой в экранном смысле мира
  let area = 0;
  for (let i = 0; i < n; i += 1) {
    const [ax, ay] = points[i];
    const [bx, by] = points[(i + 1) % n];
    area += ax * by - bx * ay;
  }
  const orientation = area >= 0 ? 1 : -1;

  const sides: { d: string; facing: 'left' | 'right'; depth: number }[] = [];
  for (let i = 0; i < n; i += 1) {
    const a = points[i];
    const b = points[(i + 1) % n];
    const ex = b[0] - a[0];
    const ey = b[1] - a[1];
    // Внешняя нормаль ребра
    const nx = ey * orientation;
    const ny = -ex * orientation;
    if (nx + ny <= 0.0001) continue;
    const quad = [project(a[0], a[1], z), project(b[0], b[1], z), project(b[0], b[1], z + h), project(a[0], a[1], z + h)];
    sides.push({
      d: toPath(quad),
      facing: ny >= nx ? 'left' : 'right',
      depth: (a[0] + b[0] + a[1] + b[1]) / 2,
    });
  }
  sides.sort((p, q) => p.depth - q.depth);

  const topRing = points.map(([px, py]) => project(px, py, z + h));
  return {
    top: toPath(topRing),
    sides: sides.map(({ d, facing }) => ({ d, facing })),
    rim: toPath(topRing),
  };
}

/** Вертикальная стенка между двумя точками плана (вывески, кили, табло) */
export function wall(a: Vec2, b: Vec2, z: number, h: number): string {
  return toPath([project(a[0], a[1], z), project(b[0], b[1], z), project(b[0], b[1], z + h), project(a[0], a[1], z + h)]);
}

/** Плоский многоугольник на высоте z */
export function flat(points: readonly Vec2[], z = 0): string {
  return toPath(points.map(([px, py]) => project(px, py, z)));
}

/** Ломаная в мире → путь */
export function polyline3(points: readonly Vec3[], closed = false): string {
  return toPath(points.map(projectVec), closed);
}

/**
 * Матрицы для нанесения текста/графики на грани.
 * Локальная ось X текста идёт вдоль грани, Y — вниз по грани.
 */
export const onFace = {
  /** Грань y = const (видна слева): ось X вдоль +x */
  left: ([ex, ey]: Vec2): string => `matrix(${round2(ISO_CX)} ${round2(ISO_SY)} 0 1 ${round2(ex)} ${round2(ey)})`,
  /** Грань x = const (видна справа): ось X вдоль −y */
  right: ([ex, ey]: Vec2): string => `matrix(${round2(ISO_CX)} ${round2(-ISO_SY)} 0 1 ${round2(ex)} ${round2(ey)})`,
  /** Горизонтальная поверхность: ось X вдоль +x, ось Y вдоль +y */
  top: ([ex, ey]: Vec2): string =>
    `matrix(${round2(ISO_CX)} ${round2(ISO_SY)} ${round2(-ISO_CX)} ${round2(ISO_SY)} ${round2(ex)} ${round2(ey)})`,
} as const;
