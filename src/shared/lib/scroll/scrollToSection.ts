/**
 * Утилиты якорной навигации.
 * Отступ под фиксированную шапку задаётся через `scroll-padding-top` у <html>,
 * поэтому scrollIntoView сам учитывает высоту шапки.
 */

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Разбирает href вида "/path?query#hash" на путь (без query) и id секции */
export function splitHref(href: string): { path: string; hash: string } {
  const [rawPath, hash = ''] = href.split('#');
  const path = rawPath.split('?')[0];
  return { path: path || '/', hash };
}

/**
 * Плавно прокручивает к секции по id и обновляет хеш в адресной строке
 * без добавления записи в историю на каждый клик.
 * Возвращает true, если элемент найден.
 */
export function scrollToSection(id: string, options: { updateHash?: boolean } = {}): boolean {
  const { updateHash = true } = options;
  const element = document.getElementById(id);
  if (!element) return false;

  element.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });

  if (updateHash && window.location.hash !== `#${id}`) {
    window.history.pushState(window.history.state, '', `#${id}`);
  }

  // Переносим фокус для клавиатуры и скринридеров, не вызывая повторный скролл
  if (!element.hasAttribute('tabindex')) element.setAttribute('tabindex', '-1');
  element.focus({ preventScroll: true });

  return true;
}

const USER_SCROLL_EVENTS = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;

/**
 * После перехода на другую страницу контент выше цели ещё может догружаться
 * (стриминг, шрифты, анимации) и сдвигать секцию. Пока страница меняет высоту,
 * подравниваем позицию — но сразу прекращаем, если пользователь начал скроллить сам.
 */
function keepAligned(id: string, durationMs: number): () => void {
  // Первый вызов ResizeObserver приходит сразу при observe — его пропускаем,
  // иначе он мгновенным скроллом оборвёт только что начатую плавную прокрутку
  let isInitialCallback = true;
  const resizeObserver = new ResizeObserver(() => {
    if (isInitialCallback) {
      isInitialCallback = false;
      return;
    }
    scrollToSection(id, { updateHash: false });
  });
  const stop = () => {
    resizeObserver.disconnect();
    window.clearTimeout(timer);
    USER_SCROLL_EVENTS.forEach((type) => window.removeEventListener(type, stop));
  };
  const timer = window.setTimeout(stop, durationMs);

  resizeObserver.observe(document.body);
  USER_SCROLL_EVENTS.forEach((type) => window.addEventListener(type, stop, { passive: true, once: true }));
  return stop;
}

/**
 * Ждёт появления элемента в DOM (например, после клиентской навигации),
 * прокручивает к нему и удерживает позицию, пока раскладка устаканивается.
 */
export function scrollToSectionWhenReady(id: string, timeoutMs = 2000): () => void {
  let stopAlign: () => void = () => {};

  const tryScroll = (): boolean => {
    if (!scrollToSection(id, { updateHash: false })) return false;
    stopAlign = keepAligned(id, 1500);
    return true;
  };

  if (tryScroll()) return () => stopAlign();

  const observer = new MutationObserver(() => {
    if (tryScroll()) cleanup();
  });
  const timer = window.setTimeout(() => cleanup(), timeoutMs);

  function cleanup() {
    observer.disconnect();
    window.clearTimeout(timer);
  }

  observer.observe(document.body, { childList: true, subtree: true });
  return () => {
    cleanup();
    stopAlign();
  };
}
