/**
 * Реестр плавного скролла (Lenis). Провайдер регистрирует инстанс,
 * остальной код прокручивает через scrollToY и не зависит от того, включён ли Lenis.
 */

export interface SmoothScroller {
  scrollTo: (y: number, options?: { duration?: number; immediate?: boolean }) => void;
}

let scroller: SmoothScroller | null = null;

export function registerSmoothScroller(instance: SmoothScroller | null): void {
  scroller = instance;
}

export function scrollToY(y: number, immediate = false): void {
  if (scroller) {
    scroller.scrollTo(y, { immediate });
    return;
  }
  window.scrollTo({ top: y, behavior: immediate ? 'auto' : 'smooth' });
}
