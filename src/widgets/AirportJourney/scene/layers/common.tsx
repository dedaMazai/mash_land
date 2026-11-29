'use client';

import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import { easeOutCubic } from '@/src/shared/lib/iso';
import cls from '../AirportScene.module.scss';

interface LayerProps {
  active: boolean;
  children: ReactNode;
}

/** Слой зоны: проявляется, когда зона активна, и скрыт (без отрисовки) в остальное время */
export function Layer({ active, children }: LayerProps) {
  return (
    <g className={classNames(cls.layer, { [cls.layerOn]: active })} aria-hidden={!active}>
      {children}
    </g>
  );
}

interface RiseProps {
  delay?: number;
  children: ReactNode;
}

/** Элемент слоя, который «всплывает» с задержкой после активации зоны */
export function Rise({ delay = 0, children }: RiseProps) {
  return (
    <g className={cls.rise} style={{ '--rise-delay': `${delay}s` } as CSSProperties}>
      {children}
    </g>
  );
}

/**
 * Прогресс 0 → 1 после активации (для роста столбцов и т. п.).
 * Значение обновляется кадрами только во время роста; вне зоны держится последнее.
 */
export function useGrow(active: boolean, durationMs = 1600, delayMs = 300): number {
  const reduced = useReducedMotion();
  const [value, setValue] = useState(0);
  const animate = active && !reduced;

  useEffect(() => {
    if (!animate) return undefined;
    let frame = 0;
    const started = performance.now() + delayMs;
    const step = (now: number) => {
      const t = Math.max(0, (now - started) / durationMs);
      setValue(easeOutCubic(t));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    // Значение не сбрасываем при уходе: элементы гаснут вместе со слоем, а не исчезают.
    // При следующем входе первый кадр роста вернёт 0, пока слой ещё прозрачен.
    return () => cancelAnimationFrame(frame);
  }, [animate, durationMs, delayMs]);

  return reduced ? 1 : value;
}

/** Дискретный счётчик-«тик» (перелистывание табло, подсветка этажей) */
export function useStepper(active: boolean, intervalMs: number, steps: number): number {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!active) return undefined;
    const id = window.setInterval(() => setStep((s) => (s + 1) % steps), intervalMs);
    return () => window.clearInterval(id);
  }, [active, intervalMs, steps]);
  return step;
}
