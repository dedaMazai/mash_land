'use client';

import { useEffect, useRef, useState } from 'react';

interface StepKeyHandlers {
  onPrev: () => void;
  onNext: () => void;
  onBack: () => void;
}

/**
 * Клавиатура площадки: ←/→ — шаг истории (на краю — соседний участок), Esc — к общему плану.
 * Работает, пока карта на экране и фокус не в поле ввода.
 */
export function useStepKeys(enabled: boolean, handlers: StepKeyHandlers): void {
  const ref = useRef(handlers);

  useEffect(() => {
    ref.current = handlers;
  });

  useEffect(() => {
    if (!enabled) return undefined;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        ref.current.onNext();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        ref.current.onPrev();
      } else if (event.key === 'Escape') {
        ref.current.onBack();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enabled]);
}

/** true на ширине от lg — сцена и панель рядом */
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
