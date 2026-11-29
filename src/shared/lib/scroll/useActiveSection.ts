"use client";

import { useEffect, useState } from 'react';

/**
 * Scroll-spy: возвращает id секции, которая сейчас занимает
 * верхнюю часть экрана (под шапкой). Пустая строка — ни одна.
 */
export function useActiveSection(ids: readonly string[], enabled = true): string {
  const [active, setActive] = useState('');
  const key = ids.join('|');

  useEffect(() => {
    if (!enabled) return;

    const elements = key
      .split('|')
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const visible = new Map<string, boolean>();

    // Узкая полоса в верхней трети экрана: секция активна, когда пересекает её
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => visible.set(entry.target.id, entry.isIntersecting));
        const current = elements.find((el) => visible.get(el.id));
        setActive(current ? current.id : '');
      },
      { rootMargin: '-30% 0px -65% 0px' },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [key, enabled]);

  return enabled ? active : '';
}
