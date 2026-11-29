'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import {
  boundsToBox,
  easeInOutCubic,
  fitViewBox,
  lerpViewBox,
  setTickerVisible,
  viewBoxToString,
  type FocusRect,
  type ViewBox,
  type WorldBounds,
} from '@/src/shared/lib/iso';

const CAMERA_PADDING = 24;
const CAMERA_DURATION_MS = 1300;
/** Размер до первого замера: совпадает с типичным десктопом, чтобы SSR-кадр был близок к реальному */
const FALLBACK_SIZE = { w: 1440, h: 860 } as const;

/** Сколько экранных пикселей в единице viewBox — для бирок постоянного размера */
function applyView(svg: SVGSVGElement, box: ViewBox, viewportW: number): void {
  svg.setAttribute('viewBox', viewBoxToString(box));
  svg.style.setProperty('--zoom', String(Math.round((viewportW / box.w) * 1000) / 1000));
}

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

interface Size {
  w: number;
  h: number;
}

interface CameraOptions {
  containerRef: RefObject<HTMLElement | null>;
  svgRef: RefObject<SVGSVGElement | null>;
  bounds: WorldBounds;
  focus: FocusRect;
  /** Без анимации перелёта (prefers-reduced-motion) */
  instant: boolean;
}

/**
 * Камера сцены: вписывает мировой объём зоны в focus-область контейнера
 * и плавно «перелетает» между зонами, меняя viewBox напрямую (без ре-рендера React).
 */
export function useIsoCamera({ containerRef, svgRef, bounds, focus, instant }: CameraOptions): ViewBox {
  const [size, setSize] = useState<Size>(FALLBACK_SIZE);
  const current = useRef<ViewBox | null>(null);
  const frame = useRef(0);

  const target = useMemo(
    () => fitViewBox(boundsToBox(bounds, CAMERA_PADDING), size.w, size.h, focus),
    [bounds, size.w, size.h, focus],
  );

  // Замер контейнера
  useIsoLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) setSize({ w: rect.width, h: rect.height });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [containerRef]);

  // Сцена вне экрана — тикер анимаций на паузе
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(([entry]) => setTickerVisible(entry.isIntersecting), { threshold: 0 });
    observer.observe(el);
    return () => {
      observer.disconnect();
      setTickerVisible(true);
    };
  }, [containerRef]);

  // Перелёт камеры
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return undefined;
    const from = current.current;
    cancelAnimationFrame(frame.current);

    if (!from || instant) {
      current.current = target;
      applyView(svg, target, size.w);
      return undefined;
    }

    // Если соотношение сторон поменялось (ресайз), перелёт всё равно корректен:
    // промежуточные кадры совпадают по пропорциям с концами.
    const started = performance.now();
    const step = (now: number) => {
      const t = easeInOutCubic((now - started) / CAMERA_DURATION_MS);
      const box = lerpViewBox(from, target, t);
      current.current = box;
      applyView(svg, box, size.w);
      if (t < 1) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame.current);
  }, [target, svgRef, instant, size.w]);

  return target;
}
