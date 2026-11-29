export const clamp01 = (t: number): number => Math.min(Math.max(t, 0), 1);

export const easeOutCubic = (t: number): number => 1 - (1 - clamp01(t)) ** 3;

export const easeInOutCubic = (t: number): number => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
};

const BACK_C1 = 1.70158;
const BACK_C3 = BACK_C1 + 1;
export const easeOutBack = (t: number): number => {
  const x = clamp01(t) - 1;
  return 1 + BACK_C3 * x ** 3 + BACK_C1 * x ** 2;
};

/** 0 → 1 → 0 на периоде, для «дыхания» и мигания */
export const pingPong = (time: number, period: number): number => {
  const phase = (time % period) / period;
  return phase < 0.5 ? phase * 2 : 2 - phase * 2;
};
