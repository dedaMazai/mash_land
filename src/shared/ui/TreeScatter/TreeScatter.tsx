'use client';

import { useRef, type CSSProperties } from 'react';
import { useInView } from 'framer-motion';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import { round2 } from '@/src/shared/lib/iso';
import { IsoTree, type TreeKind } from '@/src/shared/ui/Iso';
import cls from './TreeScatter.module.scss';

export interface ScatterTree {
  /** От какого края секции отсчитывается x */
  side: 'left' | 'right';
  /** Расстояние от края до ствола, px */
  x: number;
  /** Где стоит ствол по вертикали: CSS-длина от верха секции ('62%', '240px') */
  y: string;
  kind: TreeKind;
  size?: number;
}

/** Поле вокруг дерева в его же единицах (1 ед. = 1 px): крона шире ствола, тень — ниже */
const BOX = { half: 22, top: 46, bottom: 10 } as const;
const STAGGER_S = 0.12;

interface TreeScatterProps {
  trees: readonly ScatterTree[];
  className?: string;
}

/**
 * Редкие деревья фоном секции — тот же лес, что вокруг аэропорта на схеме, и в том же масштабе.
 * Слой лежит под контентом (секции нужен `isolation: isolate`), клики не перехватывает.
 * Когда секция доходит до экрана, деревья по одному проявляются.
 */
export function TreeScatter({ trees, className }: TreeScatterProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.15 });

  return (
    <div ref={ref} className={classNames(cls.scatter, { [cls.shown]: inView }, className)} aria-hidden="true">
      {trees.map((tree, index) => {
        const k = tree.size ?? 1;
        const w = round2(BOX.half * 2 * k);
        const h = round2((BOX.top + BOX.bottom) * k);
        const style = {
          '--tx': `${round2(tree.x - w / 2)}px`,
          '--ty': `calc(${tree.y} - ${round2(BOX.top * k)}px)`,
          '--tw': `${w}px`,
          '--delay': `${round2(index * STAGGER_S)}s`,
        } as CSSProperties;
        return (
          <svg
            key={`${tree.side}:${tree.x}:${tree.y}`}
            className={classNames(cls.tree, cls[tree.side])}
            style={style}
            viewBox={`${-w / 2} ${round2(-BOX.top * k)} ${w} ${h}`}
            focusable="false"
          >
            <IsoTree at={[0, 0]} kind={tree.kind} size={k} />
          </svg>
        );
      })}
    </div>
  );
}
