import { Fragment, memo } from 'react';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import { ISO_CX, ISO_SY, prism, project, round2, type Vec2 } from '@/src/shared/lib/iso';
import cls from './Iso.module.scss';

export type TreeKind = 'spruce' | 'round';

export interface IsoTreeProps {
  /** Точка на земле (мир), где стоит ствол */
  at: Vec2;
  kind?: TreeKind;
  /** Множитель размера: 1 — дерево чуть ниже терминала */
  size?: number;
  className?: string;
}

const TRUNK = { w: 3, h: { spruce: 11, round: 11 } } as const;
/** Ярусы ели снизу вверх: радиус основания, высота основания, высота конуса */
const SPRUCE_TIERS = [
  // Нижний ярус поднят над землёй — из-под него виден короткий ствол, как у ели на референсе
  { r: 12, z: 9, h: 15 },
  { r: 9.5, z: 18, h: 14 },
  { r: 7, z: 27, h: 13 },
] as const;
const ROUND_CROWN = { r: 11, h: 30 } as const;
const SHADOW_R = 1.15;

const p = (x: number, y: number): string => `${round2(x)} ${round2(y)}`;

/** Ярус ели: основание — передняя половина изо-эллипса, бока чуть выпуклые */
function tierPaths([cx, cy]: Vec2, r: number, apexY: number): { body: string; shade: string } {
  const rx = r * Math.SQRT2 * ISO_CX;
  const ry = r * Math.SQRT2 * ISO_SY;
  const bulge = rx * 0.62;
  const midY = (cy + apexY) / 2 + ry * 0.2;
  const left = p(cx - rx, cy);
  const right = p(cx + rx, cy);
  const apex = p(cx, apexY);
  const bottom = p(cx, cy + ry);
  return {
    body: `M${left}A${round2(rx)} ${round2(ry)} 0 0 0 ${right}Q${p(cx + bulge, midY)} ${apex}Q${p(cx - bulge, midY)} ${left}Z`,
    // Теневая грань справа: от нижней точки по дуге к правому краю и вверх к вершине
    shade: `M${bottom}A${round2(rx)} ${round2(ry)} 0 0 0 ${right}Q${p(cx + bulge, midY)} ${apex}Z`,
  };
}

/** Крона лиственного дерева: «яйцо», сужающееся кверху */
function crownPaths([cx, cy]: Vec2, a: number, b: number): { body: string; shade: string } {
  const top = p(cx, cy - b);
  const bottom = p(cx, cy + b);
  const right = p(cx + a, cy + b * 0.12);
  const left = p(cx - a, cy + b * 0.12);
  const rightHalf = `C${p(cx + a * 0.62, cy - b)} ${p(cx + a, cy - b * 0.48)} ${right}C${p(cx + a, cy + b * 0.66)} ${p(cx + a * 0.56, cy + b)} ${bottom}`;
  return {
    body: `M${top}${rightHalf}C${p(cx - a * 0.56, cy + b)} ${p(cx - a, cy + b * 0.66)} ${left}C${p(cx - a, cy - b * 0.48)} ${p(cx - a * 0.62, cy - b)} ${top}Z`,
    shade: `M${top}${rightHalf}C${p(cx + a * 0.22, cy + b * 0.55)} ${p(cx + a * 0.3, cy - b * 0.45)} ${top}Z`,
  };
}

/**
 * Дерево в стиле сцены: плоские грани с тонкой обводкой, левая сторона светлее правой —
 * как у зданий. Статичное: лес вокруг аэропорта — фон, он не должен отвлекать.
 */
function IsoTreeBase({ at, kind = 'spruce', size = 1, className }: IsoTreeProps) {
  const [x, y] = at;
  const k = size;
  const trunkW = TRUNK.w * k;
  const trunkH = TRUNK.h[kind] * k;
  const trunk = prism({ x: x - trunkW / 2, y: y - trunkW / 2, w: trunkW, d: trunkW, h: trunkH });
  const [sx, sy] = project(x, y, 0);
  const shadowR = (kind === 'spruce' ? SPRUCE_TIERS[0].r : ROUND_CROWN.r) * k * SHADOW_R;

  const crowns =
    kind === 'spruce'
      ? SPRUCE_TIERS.map((tier) => {
          const base = project(x, y, tier.z * k);
          return tierPaths(base, tier.r * k, base[1] - tier.h * k);
        })
      : [crownPaths(project(x, y, trunkH + (ROUND_CROWN.h * k) / 2 - 2 * k), ROUND_CROWN.r * k * 1.05, (ROUND_CROWN.h * k) / 2)];

  return (
    <g className={classNames(cls.tree, className)}>
      <ellipse
        className={cls.treeShadow}
        cx={round2(sx + shadowR * 0.5)}
        cy={round2(sy + shadowR * 0.12)}
        rx={round2(shadowR * Math.SQRT2 * ISO_CX)}
        ry={round2(shadowR * Math.SQRT2 * ISO_SY)}
      />
      <path className={cls.trunk} d={trunk.silhouette} />
      {/* Ярус: заливка с обводкой, поверх — теневая половина; следующий ярус перекрывает предыдущий */}
      {crowns.map((crown, index) => (
        <Fragment key={index}>
          <path className={cls.crown} d={crown.body} />
          <path className={cls.crownShade} d={crown.shade} />
        </Fragment>
      ))}
    </g>
  );
}

export const IsoTree = memo(IsoTreeBase);
