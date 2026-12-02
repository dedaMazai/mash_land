'use client';

import { useMemo, useRef, type CSSProperties } from 'react';
import { useInView } from 'framer-motion';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import { plate, project, round2 } from '@/src/shared/lib/iso';
import { IsoTree, type TreeKind } from '@/src/shared/ui/Iso';
import cls from './Grove.module.scss';

export type GroveVariant = 'wide' | 'pair' | 'compact';

interface GroveTree {
  x: number;
  y: number;
  kind: TreeKind;
  size: number;
}

interface GroveSpec {
  /** Лужайка под рощей (мир) */
  lawn: { x: number; y: number; w: number; d: number };
  trees: readonly GroveTree[];
}

/** Те же деревья, что вокруг аэропорта на схеме, — маленькими островками между секциями */
const GROVES: Record<GroveVariant, GroveSpec> = {
  wide: {
    lawn: { x: 0, y: 0, w: 150, d: 64 },
    trees: [
      { x: 22, y: 18, kind: 'spruce', size: 1.2 },
      { x: 46, y: 12, kind: 'spruce', size: 1.45 },
      { x: 70, y: 22, kind: 'round', size: 1.1 },
      { x: 30, y: 44, kind: 'spruce', size: 1 },
      { x: 98, y: 16, kind: 'spruce', size: 1.25 },
      { x: 60, y: 48, kind: 'spruce', size: 0.9 },
      { x: 124, y: 30, kind: 'round', size: 0.95 },
      { x: 104, y: 46, kind: 'spruce', size: 1.05 },
    ],
  },
  pair: {
    lawn: { x: 0, y: 0, w: 76, d: 56 },
    trees: [
      { x: 24, y: 18, kind: 'round', size: 1.35 },
      { x: 52, y: 22, kind: 'round', size: 1.05 },
      { x: 30, y: 42, kind: 'spruce', size: 0.85 },
    ],
  },
  compact: {
    lawn: { x: 0, y: 0, w: 96, d: 60 },
    trees: [
      { x: 22, y: 16, kind: 'spruce', size: 1.3 },
      { x: 50, y: 14, kind: 'spruce', size: 1.05 },
      { x: 74, y: 24, kind: 'round', size: 1 },
      { x: 36, y: 40, kind: 'spruce', size: 1.15 },
      { x: 64, y: 44, kind: 'spruce', size: 0.9 },
    ],
  },
};

/** Запас вокруг деревьев: крона шире ствола, а верхушка ели — выше всего */
const PAD = { side: 22, top: 50, bottom: 8 } as const;
const STAGGER_S = 0.09;

function viewBoxOf({ lawn, trees }: GroveSpec): string {
  const corners = [
    project(lawn.x, lawn.y),
    project(lawn.x + lawn.w, lawn.y),
    project(lawn.x, lawn.y + lawn.d),
    project(lawn.x + lawn.w, lawn.y + lawn.d),
  ];
  const tops = trees.map((t) => project(t.x, t.y, 0)).map(([px, py], i) => [px, py - PAD.top * trees[i].size] as const);
  const xs = [...corners, ...tops].map(([px]) => px);
  const ys = [...corners, ...tops].map(([, py]) => py);
  const minX = Math.min(...xs) - PAD.side;
  const minY = Math.min(...ys);
  const w = Math.max(...xs) + PAD.side - minX;
  const h = Math.max(...ys) + PAD.bottom - minY;
  return [minX, minY, w, h].map(round2).join(' ');
}

interface GroveProps {
  variant?: GroveVariant;
  className?: string;
}

/**
 * Декоративная рощица: появляется, когда доходит до экрана, — деревья по очереди
 * «вырастают» от основания. Порядок отрисовки — от дальних к ближним, как на схеме.
 */
export function Grove({ variant = 'compact', className }: GroveProps) {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -12% 0px' });
  const spec = GROVES[variant];
  const viewBox = useMemo(() => viewBoxOf(spec), [spec]);
  const trees = useMemo(() => [...spec.trees].sort((a, b) => a.x + a.y - (b.x + b.y)), [spec]);

  return (
    <svg
      ref={ref}
      className={classNames(cls.grove, { [cls.grown]: inView }, className)}
      viewBox={viewBox}
      aria-hidden="true"
      focusable="false"
    >
      <path className={cls.lawn} d={plate({ ...spec.lawn, r: 18 })} />
      {trees.map((tree, index) => (
        <g
          key={`${tree.x}:${tree.y}`}
          className={cls.sprout}
          style={{ '--sprout-delay': `${round2(index * STAGGER_S)}s` } as CSSProperties}
        >
          <IsoTree at={[tree.x, tree.y]} kind={tree.kind} size={tree.size} />
        </g>
      ))}
    </svg>
  );
}
