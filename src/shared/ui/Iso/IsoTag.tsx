'use client';

import { memo, useRef, type CSSProperties } from 'react';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import { useFitText } from '@/src/shared/lib/hooks';
import { project, round2, type Vec3 } from '@/src/shared/lib/iso';
import cls from './Iso.module.scss';

export interface IsoTagProps {
  at: Vec3;
  children: string;
  tone?: 'paper' | 'signal' | 'brand' | 'ok' | 'warn' | 'alert';
  /** Смещение бирки вверх в экранных пикселях */
  lift?: number;
  /** `end` — плашка уходит влево от ножки (ножка у правого края): бирка не заходит на объект справа */
  align?: 'center' | 'end';
  className?: string;
}

/** Оценка ширины символа до замера (с запасом под кириллицу) */
const TAG_CHAR_W = 8.4;
const TAG_PAD_X = 10;
const TAG_H = 24;

/** Экранная бирка на «ножке» — читается при любом ракурсе */
function IsoTagBase({ at, children, tone = 'paper', lift = 18, align = 'center', className }: IsoTagProps) {
  const [px, py] = project(at[0], at[1], at[2]);
  const width = children.length * TAG_CHAR_W + TAG_PAD_X * 2;
  const top = py - lift - TAG_H;
  /** Левый край плашки по её ширине: по центру ножки или так, чтобы ножка была у правого скругления */
  const boxX = (w: number) => (align === 'end' ? px + TAG_H / 2 - w : px - w / 2);
  const textRef = useRef<SVGTextElement>(null);
  const boxRef = useRef<SVGRectElement>(null);

  // Плашка по фактической ширине текста — поля одинаковые на любом языке
  useFitText(
    textRef,
    (length) => {
      const box = boxRef.current;
      if (!box) return;
      const fitted = length + TAG_PAD_X * 2;
      box.setAttribute('width', String(round2(fitted)));
      box.setAttribute('x', String(round2(boxX(fitted))));
    },
    [children, px, align],
  );

  // Бирка масштабируется обратно зуму камеры (--zoom) вокруг точки привязки:
  // на экране она всегда одного размера, как подпись на карте
  const origin = { '--ox': `${round2(px)}px`, '--oy': `${round2(py)}px` } as CSSProperties;
  return (
    <g
      className={classNames(
        cls.tag,
        {
          [cls.tagSignal]: tone === 'signal',
          [cls.tagBrand]: tone === 'brand',
          [cls.tagOk]: tone === 'ok',
          [cls.tagWarn]: tone === 'warn',
          [cls.tagAlert]: tone === 'alert',
        },
        className,
      )}
      style={origin}
    >
      <path className={cls.ink} d={`M${round2(px)} ${round2(py)}V${round2(top + TAG_H)}`} />
      <rect ref={boxRef} className={cls.tagBox} x={round2(boxX(width))} y={round2(top)} width={round2(width)} height={TAG_H} rx={TAG_H / 2} />
      <text
        ref={textRef}
        className={cls.tagText}
        x={round2(align === 'end' ? px + TAG_H / 2 - TAG_PAD_X : px)}
        y={round2(top + TAG_H / 2 + 4.5)}
        textAnchor={align === 'end' ? 'end' : 'middle'}
      >
        {children}
      </text>
    </g>
  );
}

export const IsoTag = memo(IsoTagBase);
