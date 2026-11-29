/**
 * Единый rAF-тикер для всех анимаций сцены: один кадр — один проход
 * по подписчикам. Останавливается, когда подписчиков нет, вкладка скрыта
 * или сцена вне экрана (setTickerVisible(false)).
 */

export type TickHandler = (time: number, dt: number) => void;

const handlers = new Set<TickHandler>();
let frame = 0;
let last = 0;
let elapsed = 0;
let visible = true;
let paused = false;

function canRun(): boolean {
  return handlers.size > 0 && visible && !paused && (typeof document === 'undefined' || !document.hidden);
}

function loop(now: number): void {
  // dt ограничен, чтобы после паузы объекты не «телепортировались»
  const dt = last === 0 ? 0 : Math.min((now - last) / 1000, 0.05);
  last = now;
  elapsed += dt;
  handlers.forEach((handler) => handler(elapsed, dt));
  frame = canRun() ? requestAnimationFrame(loop) : 0;
  if (frame === 0) last = 0;
}

function start(): void {
  if (frame !== 0 || typeof window === 'undefined' || !canRun()) return;
  frame = requestAnimationFrame(loop);
}

function stop(): void {
  if (frame !== 0) cancelAnimationFrame(frame);
  frame = 0;
  last = 0;
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
}

export function subscribeTicker(handler: TickHandler): () => void {
  handlers.add(handler);
  start();
  return () => {
    handlers.delete(handler);
    if (handlers.size === 0) stop();
  };
}

/** Сцена сообщает, видна ли она — вне экрана кадры не считаются */
export function setTickerVisible(value: boolean): void {
  visible = value;
  if (value) start();
  else stop();
}

/** Пауза на время тяжёлых переходов (перелёт камеры) */
export function setTickerPaused(value: boolean): void {
  paused = value;
  if (value) stop();
  else start();
}

/** Общее «время сцены» — продолжает идти с места паузы */
export function getTickerTime(): number {
  return elapsed;
}
