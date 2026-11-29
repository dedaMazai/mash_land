'use client';

import { FC, useEffect, useRef, useState } from 'react';
import { animate, useInView, useReducedMotion } from 'framer-motion';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import { EASE_EDITORIAL } from '@/src/shared/lib/motion';
import cls from './AnimatedNumber.module.scss';

interface AnimatedNumberProps {
  className?: string;
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  /** Длительность анимации счёта в секундах */
  duration?: number;
}

const formatValue = (val: number, decimals: number): string => {
  const fixed = val.toFixed(decimals);
  const [int, frac] = fixed.split('.');
  // Неразрывный тонкий пробел как разделитель тысяч (ru/en-нейтрально)
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return frac ? `${grouped}.${frac}` : grouped;
};

/**
 * AnimatedNumber - счётчик, анимирующий число при появлении в вьюпорте.
 * При prefers-reduced-motion сразу показывает финальное значение.
 */
export const AnimatedNumber: FC<AnimatedNumberProps> = (props) => {
  const { className, value, prefix = '', suffix = '', decimals = 0, duration = 1.4 } = props;

  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-40px' });
  const reducedMotion = useReducedMotion();
  const [display, setDisplay] = useState(() => formatValue(0, decimals));

  useEffect(() => {
    if (!isInView || reducedMotion) return;

    const controls = animate(0, value, {
      duration,
      ease: EASE_EDITORIAL,
      onUpdate: (latest) => setDisplay(formatValue(latest, decimals)),
    });

    return () => controls.stop();
  }, [isInView, reducedMotion, value, decimals, duration]);

  // При reduced-motion финальное значение вычисляется в рендере, без setState в эффекте
  const shownValue = reducedMotion && isInView ? formatValue(value, decimals) : display;

  return (
    <span ref={ref} className={classNames(cls.AnimatedNumber, {}, [className])}>
      {/* Итоговое значение есть в HTML сразу — для поисковиков, скринридеров и без JS */}
      <span className={cls.srOnly}>{prefix}{formatValue(value, decimals)}{suffix}</span>
      <span aria-hidden="true">
        {prefix}
        {shownValue}
        {suffix}
      </span>
    </span>
  );
};
