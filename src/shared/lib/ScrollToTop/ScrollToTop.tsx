"use client";

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { scrollToSectionWhenReady } from '@/src/shared/lib/scroll';

function currentHash(): string {
  return decodeURIComponent(window.location.hash.slice(1));
}

/**
 * ScrollToTop — управляет скроллом при навигации:
 * - переход на страницу с #hash — ждёт появления секции и прокручивает к ней;
 * - переход без хеша — наверх;
 * - back/forward между якорями одной страницы — к нужной секции.
 */
export function ScrollToTop() {
  const pathname = usePathname();

  useEffect(() => {
    const hash = currentHash();
    if (hash) return scrollToSectionWhenReady(hash);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  useEffect(() => {
    let cleanup: () => void = () => {};
    const handlePop = () => {
      cleanup();
      const hash = currentHash();
      if (hash) cleanup = scrollToSectionWhenReady(hash);
    };
    window.addEventListener('popstate', handlePop);
    window.addEventListener('hashchange', handlePop);
    return () => {
      cleanup();
      window.removeEventListener('popstate', handlePop);
      window.removeEventListener('hashchange', handlePop);
    };
  }, []);

  return null;
}
