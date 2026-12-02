'use client';

import { useLayoutEffect, type RefObject } from 'react';

/**
 * Подгоняет SVG-плашку под фактическую ширину текста. Ширину символа заранее не угадать:
 * кириллица и латиница в одном шрифте отличаются на 15–20 %, поэтому до замера плашка
 * рисуется по оценке, а после — по `getComputedTextLength()`. Атрибуты пишутся через ref,
 * без state; повторный замер — после загрузки веб-шрифта.
 */
export function useFitText(
  textRef: RefObject<SVGTextElement | null>,
  fit: (textLength: number) => void,
  deps: readonly unknown[],
): void {
  useLayoutEffect(() => {
    let alive = true;
    const measure = () => {
      const text = textRef.current;
      if (!alive || !text) return;
      const length = text.getComputedTextLength();
      // 0 — элемент не отрисован (display: none): оставляем оценку
      if (length > 0) fit(length);
    };
    measure();
    void document.fonts?.ready.then(measure);
    return () => {
      alive = false;
    };
    // fit пересоздаётся на каждый рендер; пересчёт нужен только при смене текста и позиции
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
