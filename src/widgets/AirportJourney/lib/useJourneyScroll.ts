'use client';

import { useCallback, useEffect, useState, type RefObject } from 'react';
import { useMotionValueEvent, useScroll } from 'framer-motion';
import { scrollToY } from '@/src/shared/lib/scroll';

interface JourneyScroll {
  index: number;
  /** Направление последней смены шага: 1 — вперёд, −1 — назад */
  direction: 1 | -1;
  goTo: (index: number) => void;
}

/**
 * Связывает прокрутку высокой секции с номером шага.
 * Каждый шаг занимает равную долю прокрутки; камера и карточки
 * переключаются дискретно, как в пошаговых схемах.
 */
export function useJourneyScroll(sectionRef: RefObject<HTMLElement | null>, steps: number): JourneyScroll {
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  const [state, setState] = useState<{ index: number; direction: 1 | -1 }>({ index: 0, direction: 1 });

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const next = Math.min(steps - 1, Math.max(0, Math.floor(p * steps)));
    setState((prev) => (prev.index === next ? prev : { index: next, direction: next > prev.index ? 1 : -1 }));
  });

  const goTo = useCallback(
    (target: number) => {
      const el = sectionRef.current;
      if (!el) return;
      const clamped = Math.min(steps - 1, Math.max(0, target));
      const top = el.getBoundingClientRect().top + window.scrollY;
      const travel = el.offsetHeight - window.innerHeight;
      scrollToY(top + ((clamped + 0.5) / steps) * travel);
    },
    [sectionRef, steps],
  );

  return { ...state, goTo };
}

/** Клавиши ←/→ переключают шаги, пока секция на экране и фокус не в поле ввода */
export function useStepKeys(enabled: boolean, onPrev: () => void, onNext: () => void): void {
  useEffect(() => {
    if (!enabled) return undefined;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        onNext();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        onPrev();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enabled, onPrev, onNext]);
}

/** true на ширине от lg — сцена и карточка рядом */
export function useIsDesktop(query = '(min-width: 1024px)'): boolean {
  const [matches, setMatches] = useState(true);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);
  return matches;
}
