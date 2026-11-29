'use client';

import { useEffect, type ReactNode } from 'react';
import Lenis from 'lenis';
import { registerSmoothScroller } from '@/src/shared/lib/scroll';

const LENIS_LERP = 0.1;

/**
 * Плавный инерционный скролл для сцены аэропорта. При prefers-reduced-motion
 * не включается — остаётся нативная прокрутка.
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const lenis = new Lenis({ lerp: LENIS_LERP, anchors: false, autoRaf: true });
    registerSmoothScroller({
      scrollTo: (y, options) => lenis.scrollTo(y, { duration: options?.duration, immediate: options?.immediate }),
    });

    return () => {
      registerSmoothScroller(null);
      lenis.destroy();
    };
  }, []);

  return children;
}
