import type { TreeKind } from '@/src/shared/ui/Iso';

/**
 * Лес вокруг аэропорта — поодаль от построек, на свободном «полу» сцены.
 * Деревья внутри куртин раскиданы детерминированно
 * (сид), чтобы раскладка не менялась между рендерами и не расходилась на сервере и клиенте.
 *
 * Слой 'back' рисуется сразу после земли (за зданиями и техникой),
 * 'front' — после лётного поля: эти рощи стоят ближе к зрителю, за ВПП.
 */

export interface ForestTree {
  x: number;
  y: number;
  kind: TreeKind;
  size: number;
}

/** Куртина: деревья в круге радиуса r вокруг центра */
interface Grove {
  x: number;
  y: number;
  r: number;
  count: number;
  /** Доля елей, остальное — лиственные */
  spruce: number;
  layer: 'back' | 'front';
}

const MIN_GAP = 15;
const SIZE_MIN = 0.85;
const SIZE_SPREAD = 0.45;
const MAX_TRIES = 40;

/**
 * Куртины выстроены поясами по периметру: север — за парковкой и офисом, восток — за ангаром,
 * запад — за хабом, юг — за ВПП. Круги широкие, деревья в них редкие — лес читается россыпью,
 * без «проплешин» между плотными рощами. Внутри периметра аэропорта деревьев нет.
 */
const GROVES: readonly Grove[] = [
  // Север
  { x: -150, y: -120, r: 90, count: 7, spruce: 0.8, layer: 'back' },
  { x: 120, y: -170, r: 110, count: 10, spruce: 0.75, layer: 'back' },
  { x: 420, y: -150, r: 100, count: 9, spruce: 0.7, layer: 'back' },
  { x: 700, y: -190, r: 120, count: 11, spruce: 0.8, layer: 'back' },
  { x: 980, y: -140, r: 100, count: 9, spruce: 0.7, layer: 'back' },
  { x: 1250, y: -170, r: 110, count: 10, spruce: 0.75, layer: 'back' },
  { x: 1480, y: -60, r: 90, count: 7, spruce: 0.8, layer: 'back' },
  // Северо-восток: за концом дороги (не вплотную к офису — на его крупном плане не теснит здание)
  { x: 1410, y: 60, r: 45, count: 4, spruce: 0.5, layer: 'back' },
  // Восток
  { x: 1560, y: 300, r: 90, count: 7, spruce: 0.7, layer: 'back' },
  { x: 1530, y: 560, r: 100, count: 8, spruce: 0.75, layer: 'back' },
  // Запад и landside слева от парковки
  { x: -80, y: 100, r: 70, count: 5, spruce: 0.6, layer: 'back' },
  { x: 150, y: 110, r: 60, count: 5, spruce: 0.4, layer: 'back' },
  { x: -170, y: 360, r: 90, count: 8, spruce: 0.75, layer: 'back' },
  { x: -140, y: 620, r: 80, count: 6, spruce: 0.7, layer: 'back' },
  // Юг: за ВПП
  { x: 100, y: 1040, r: 90, count: 7, spruce: 0.75, layer: 'front' },
  { x: 400, y: 1050, r: 100, count: 9, spruce: 0.7, layer: 'front' },
  { x: 720, y: 1060, r: 110, count: 10, spruce: 0.8, layer: 'front' },
  { x: 1050, y: 1040, r: 100, count: 9, spruce: 0.7, layer: 'front' },
  { x: 1350, y: 1060, r: 110, count: 9, spruce: 0.75, layer: 'front' },
  { x: 1640, y: 950, r: 100, count: 8, spruce: 0.7, layer: 'front' },
];

/** mulberry32: короткий детерминированный генератор */
function random(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function plant(grove: Grove, index: number): ForestTree[] {
  const next = random(index * 7919 + 17);
  const trees: ForestTree[] = [];
  for (let i = 0; i < grove.count; i += 1) {
    for (let attempt = 0; attempt < MAX_TRIES; attempt += 1) {
      // sqrt — равномерно по площади круга, без сгущения к центру
      const angle = next() * Math.PI * 2;
      const radius = Math.sqrt(next()) * grove.r;
      const x = grove.x + Math.cos(angle) * radius;
      const y = grove.y + Math.sin(angle) * radius;
      if (trees.some((t) => Math.hypot(t.x - x, t.y - y) < MIN_GAP)) continue;
      trees.push({
        x: Math.round(x),
        y: Math.round(y),
        kind: next() < grove.spruce ? 'spruce' : 'round',
        size: Math.round((SIZE_MIN + next() * SIZE_SPREAD) * 100) / 100,
      });
      break;
    }
  }
  return trees;
}

/** Порядок «художника»: дальние (меньше x + y) — раньше */
const byDepth = (a: ForestTree, b: ForestTree): number => a.x + a.y - (b.x + b.y);

const planted = GROVES.map((grove, index) => ({ layer: grove.layer, trees: plant(grove, index) }));
const layer = (name: Grove['layer']): ForestTree[] =>
  planted.filter((g) => g.layer === name).flatMap((g) => g.trees).sort(byDepth);

export const FOREST_BACK: readonly ForestTree[] = layer('back');
export const FOREST_FRONT: readonly ForestTree[] = layer('front');
