'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import {
  boundsToBox,
  easeInOutCubic,
  fitViewBox,
  lerpViewBox,
  setTickerPaused,
  setTickerVisible,
  viewBoxToString,
  type FocusRect,
  type ViewBox,
  type WorldBounds,
} from '@/src/shared/lib/iso';

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const CAMERA_PADDING = 24;
const CAMERA_DURATION_MS = 1100;
/** Размер до первого замера: совпадает с типичным десктопом, чтобы SSR-кадр был близок к реальному */
const FALLBACK_SIZE = { w: 1440, h: 860 } as const;

/** Сколько экранных пикселей в единице viewBox — для бирок постоянного размера */
function applyView(svg: SVGSVGElement, box: ViewBox, viewportW: number): void {
  svg.setAttribute('viewBox', viewBoxToString(box));
  svg.style.setProperty('--zoom', String(Math.round((viewportW / box.w) * 1000) / 1000));
}

const round = (value: number): number => Math.round(value * 1000) / 1000;

/** Наименьший кадр с заданным соотношением сторон, охватывающий оба */
function unionBox(a: ViewBox, b: ViewBox, aspect: number): ViewBox {
  const x0 = Math.min(a.x, b.x);
  const y0 = Math.min(a.y, b.y);
  const x1 = Math.max(a.x + a.w, b.x + b.w);
  const y1 = Math.max(a.y + a.h, b.y + b.h);
  let w = x1 - x0;
  let h = y1 - y0;
  if (w / h > aspect) h = w / aspect;
  else w = h * aspect;
  return { x: (x0 + x1 - w) / 2, y: (y0 + y1 - h) / 2, w, h };
}


interface Size {
  w: number;
  h: number;
}

interface CameraOptions {
  containerRef: RefObject<HTMLElement | null>;
  svgRef: RefObject<SVGSVGElement | null>;
  bounds: WorldBounds;
  focus: FocusRect;
  /** Сверху перекрыто шапкой, px: focus отсчитывается от этой линии (мобильная раскладка) */
  insetTop?: number;
  /** Без анимации перелёта (prefers-reduced-motion) */
  instant: boolean;
  /** Класс на время перелёта — ставит CSS-анимации сцены на паузу */
  flyingClass: string;
  /** Камера приземлилась в новой зоне */
  onSettled: () => void;
}

/**
 * Камера сцены: вписывает мировой объём зоны в focus-область контейнера
 * и плавно «перелетает» между зонами, меняя viewBox напрямую (без ре-рендера React).
 */
export function useIsoCamera({
  containerRef,
  svgRef,
  bounds,
  focus,
  insetTop = 0,
  instant,
  flyingClass,
  onSettled,
}: CameraOptions): ViewBox {
  const [size, setSize] = useState<Size>(FALLBACK_SIZE);
  const current = useRef<ViewBox | null>(null);
  const flownBounds = useRef<WorldBounds | null>(null);
  const frame = useRef(0);
  const settled = useRef(onSettled);

  // Layout-эффект и раньше перелёта: при мгновенной посадке (reduced motion) finish() вызывается
  // в том же коммите, и обычный useEffect ещё не успел бы подставить свежий колбэк
  useIsoLayoutEffect(() => {
    settled.current = onSettled;
  });

  const target = useMemo(() => {
    const inset = Math.min(Math.max(insetTop, 0), size.h * 0.5) / size.h;
    const rect = inset > 0 ? { ...focus, y: inset + focus.y * (1 - inset), h: focus.h * (1 - inset) } : focus;
    return fitViewBox(boundsToBox(bounds, CAMERA_PADDING), size.w, size.h, rect);
  }, [bounds, size.w, size.h, focus, insetTop]);

  // viewBox в разметке задаётся один раз. Если отдавать React новый кадр на каждом рендере,
  // он успевает показать конечную точку до старта перелёта — кадр «моргает»
  const [initialView] = useState(target);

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

  // Перелёт камеры. viewBox на каждом кадре заставлял бы перерисовывать весь SVG,
  // поэтому сцена один раз растеризуется в охватывающем кадре (from ∪ to),
  // а полёт идёт CSS-трансформацией на композиторе. В конце — точный viewBox.
  // layout-эффект: стартовый кадр полёта ставится до отрисовки, без промежуточного кадра
  useIsoLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg) return undefined;
    const from = current.current;
    // Летим только к новой зоне. Замер контейнера, поворот экрана и смена раскладки
    // переставляют кадр сразу — иначе телефон при загрузке «перелетал» из десктопного кадра
    const zoneChanged = flownBounds.current !== null && flownBounds.current !== bounds;
    flownBounds.current = bounds;
    cancelAnimationFrame(frame.current);

    const finish = () => {
      svg.style.transform = '';
      svg.style.willChange = '';
      svg.classList.remove(flyingClass);
      setTickerPaused(false);
      current.current = target;
      applyView(svg, target, size.w);
      settled.current();
    };

    if (!from || instant || !zoneChanged) {
      finish();
      return undefined;
    }

    const base = unionBox(from, target, size.w / size.h);
    const place = (box: ViewBox) => {
      const k = size.w / box.w;
      const scale = base.w / box.w;
      svg.style.transform = `translate(${round((base.x - box.x) * k)}px, ${round((base.y - box.y) * k)}px) scale(${round(scale)})`;
    };

    // viewBox охватывающего кадра и трансформация первого кадра ставятся вместе,
    // в одном тике: иначе на кадр мелькает общий план (тот самый «прыжок»)
    svg.style.transformOrigin = '0 0';
    svg.style.willChange = 'transform';
    place(from);
    applyView(svg, base, size.w);
    svg.style.setProperty('--zoom', String(round(size.w / target.w)));
    svg.classList.add(flyingClass);
    setTickerPaused(true);

    const started = performance.now();
    const step = (now: number) => {
      const t = easeInOutCubic((now - started) / CAMERA_DURATION_MS);
      const box = lerpViewBox(from, target, t);
      current.current = box;
      place(box);
      if (t < 1) frame.current = requestAnimationFrame(step);
      else finish();
    };
    frame.current = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame.current);
      svg.classList.remove(flyingClass);
      setTickerPaused(false);
    };
  }, [target, bounds, svgRef, instant, size.w, size.h, flyingClass]);

  return initialView;
}
