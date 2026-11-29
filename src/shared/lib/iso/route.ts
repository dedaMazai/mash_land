import { projectVec, toPath, type Vec2, type Vec3 } from './projection';

/**
 * Маршрут в экранных координатах с предрасчитанной длиной —
 * для «бусин»-частиц и движущихся машин/самолётов.
 */
export interface Route {
  points: Vec2[];
  /** Накопленная длина до каждой вершины */
  lengths: number[];
  total: number;
  d: string;
}

export function createRoute(world: readonly Vec3[], closed = false): Route {
  const points = world.map(projectVec);
  if (closed && points.length > 1) points.push(points[0]);
  const lengths = [0];
  for (let i = 1; i < points.length; i += 1) {
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i];
    lengths.push(lengths[i - 1] + Math.hypot(bx - ax, by - ay));
  }
  return { points, lengths, total: lengths[lengths.length - 1] ?? 0, d: toPath(points, false) };
}

export interface RouteSample {
  x: number;
  y: number;
  /** Угол касательной в градусах (экранный) */
  angle: number;
}

/** Точка на маршруте по доле t ∈ [0, 1] */
export function sampleRoute(route: Route, t: number): RouteSample {
  const { points, lengths, total } = route;
  if (points.length === 0) return { x: 0, y: 0, angle: 0 };
  if (points.length === 1 || total === 0) return { x: points[0][0], y: points[0][1], angle: 0 };

  const target = Math.min(Math.max(t, 0), 1) * total;
  let i = 1;
  while (i < lengths.length - 1 && lengths[i] < target) i += 1;
  const segStart = lengths[i - 1];
  const segLength = lengths[i] - segStart || 1;
  const k = (target - segStart) / segLength;
  const [ax, ay] = points[i - 1];
  const [bx, by] = points[i];
  return {
    x: ax + (bx - ax) * k,
    y: ay + (by - ay) * k,
    angle: (Math.atan2(by - ay, bx - ax) * 180) / Math.PI,
  };
}

/** Мировая интерполяция вдоль ломаной (для объектов, которым нужна глубина/направление в мире) */
export interface WorldPath {
  points: Vec3[];
  lengths: number[];
  total: number;
}

export function createWorldPath(points: readonly Vec3[]): WorldPath {
  const lengths = [0];
  for (let i = 1; i < points.length; i += 1) {
    const a = points[i - 1];
    const b = points[i];
    lengths.push(lengths[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
  }
  return { points: [...points], lengths, total: lengths[lengths.length - 1] ?? 0 };
}

export interface WorldSample {
  point: Vec3;
  /** Направление движения в плане (радианы, от оси +x к +y) */
  heading: number;
}

export function sampleWorldPath(path: WorldPath, t: number): WorldSample {
  const { points, lengths, total } = path;
  if (points.length < 2 || total === 0) return { point: points[0] ?? [0, 0, 0], heading: 0 };
  const target = Math.min(Math.max(t, 0), 1) * total;
  let i = 1;
  while (i < lengths.length - 1 && lengths[i] < target) i += 1;
  const segStart = lengths[i - 1];
  const k = (target - segStart) / (lengths[i] - segStart || 1);
  const a = points[i - 1];
  const b = points[i];
  return {
    point: [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k],
    heading: Math.atan2(b[1] - a[1], b[0] - a[0]),
  };
}
