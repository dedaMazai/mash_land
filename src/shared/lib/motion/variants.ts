import type { Variants } from 'framer-motion';

/**
 * Общие моушн-токены редакционной анимационной системы.
 * Все виджеты импортируют отсюда вместо инлайн-объектов.
 */

export const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export const viewportOnce = { once: true, margin: '-80px' } as const;

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.6, ease: EASE_EDITORIAL },
  },
};

export const revealLine: Variants = {
  hidden: { y: '110%' },
  visible: {
    y: 0,
    transition: { duration: 0.7, ease: EASE_EDITORIAL },
  },
};

export const revealUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: EASE_EDITORIAL },
  },
};

export const staggerChildren = (stagger = 0.08, delayChildren = 0): Variants => ({
  hidden: {},
  visible: {
    transition: { staggerChildren: stagger, delayChildren },
  },
});
