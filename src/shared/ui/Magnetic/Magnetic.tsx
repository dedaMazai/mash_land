'use client';

import { FC, PointerEvent, ReactNode, useCallback } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import cls from './Magnetic.module.scss';

interface MagneticProps {
  className?: string;
  children: ReactNode;
  /** Сила притяжения: доля смещения курсора от центра */
  strength?: number;
}

/**
 * Magnetic - «магнитная» обёртка для CTA:
 * элемент тянется за курсором внутри своей области.
 * Не активируется на touch-устройствах и при prefers-reduced-motion.
 */
export const Magnetic: FC<MagneticProps> = (props) => {
  const { className, children, strength = 0.25 } = props;

  const reducedMotion = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 200, damping: 15, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 200, damping: 15, mass: 0.4 });

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (reducedMotion || event.pointerType !== 'mouse') return;
      const rect = event.currentTarget.getBoundingClientRect();
      x.set((event.clientX - rect.left - rect.width / 2) * strength);
      y.set((event.clientY - rect.top - rect.height / 2) * strength);
    },
    [reducedMotion, strength, x, y],
  );

  const handlePointerLeave = useCallback(() => {
    x.set(0);
    y.set(0);
  }, [x, y]);

  return (
    <motion.div
      className={classNames(cls.Magnetic, {}, [className])}
      style={{ x: springX, y: springY }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {children}
    </motion.div>
  );
};
