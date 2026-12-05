'use client';

import type { ReactNode } from 'react';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import { IsoActor } from '@/src/shared/ui/Iso';
import cls from '../SiteScene.module.scss';

/** Тексты, которые слой участка рисует внутри SVG: i18n `journey.scene.<участок>` */
export type SceneText = Readonly<Record<string, string>>;

/** Подпись по ключу; пустая строка, если ключа нет (паритет ключей проверяет скрипт i18n) */
export const tx = (text: SceneText, key: string): string => text[key] ?? '';

export interface ZoneLayerProps {
  active: boolean;
  /** Шаг истории участка, с нуля */
  step: number;
  text: SceneText;
}

interface LayerProps {
  active: boolean;
  children: ReactNode;
}

/** Слой участка: проявляется, когда участок показан, и гаснет в остальное время */
export function Layer({ active, children }: LayerProps) {
  return (
    <g className={classNames(cls.layer, { [cls.layerOn]: active })} aria-hidden={!active}>
      {children}
    </g>
  );
}

interface ShowProps {
  /** Виден ли элемент на текущем шаге */
  on: boolean;
  delay?: number;
  children: ReactNode;
}

/**
 * Элемент в абсолютных координатах (бирка, трасса), который проявляется и гаснет по шагам.
 * Без переноса: бирки масштабируются вокруг своей точки и не должны сидеть внутри translate.
 */
export function Show({ on, delay = 0, children }: ShowProps) {
  return (
    <IsoActor to={{ x: 0, y: 0, o: on ? 1 : 0 }} delay={on ? delay : 0} dur={on ? 420 : 240}>
      {children}
    </IsoActor>
  );
}

/** Шаг входит в диапазон [from, to] включительно */
export const between = (step: number, from: number, to = Number.POSITIVE_INFINITY): boolean => step >= from && step <= to;
