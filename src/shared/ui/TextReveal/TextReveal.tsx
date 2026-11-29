'use client';

import { FC, Fragment } from 'react';
import { motion } from 'framer-motion';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import { EASE_EDITORIAL, viewportOnce } from '@/src/shared/lib/motion';
import cls from './TextReveal.module.scss';

interface TextRevealProps {
  className?: string;
  /** Строки, раскрывающиеся по очереди */
  lines: string[];
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'div';
  /** Задержка перед первой строкой, сек */
  delay?: number;
  /** mount — анимация при монтировании (Hero), inView — при появлении в вьюпорте */
  mode?: 'mount' | 'inView';
  /** Индексы строк, выделяемых акцентным начертанием */
  accentLines?: number[];
}

/**
 * TextReveal - построчный clip-reveal заголовка:
 * каждая строка выезжает из-под линии среза (y: 110% → 0).
 * При prefers-reduced-motion сдвиг отключается глобальным MotionConfig, остаётся fade.
 */
export const TextReveal: FC<TextRevealProps> = (props) => {
  const { className, lines, as = 'h2', delay = 0, mode = 'inView', accentLines = [] } = props;

  const MotionTag = motion[as];

  // Одни и те же варианты на сервере и клиенте (иначе расходится гидрация):
  // при prefers-reduced-motion MotionConfig reducedMotion="user" отключает сдвиг,
  // и остаётся только проявление
  const lineVariants = {
    hidden: { y: '110%', opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.7, ease: EASE_EDITORIAL } },
  };

  const containerVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.1, delayChildren: delay } },
  };

  const animationProps =
    mode === 'mount'
      ? { initial: 'hidden' as const, animate: 'visible' as const }
      : { initial: 'hidden' as const, whileInView: 'visible' as const, viewport: viewportOnce };

  return (
    <MotionTag
      className={classNames(cls.TextReveal, {}, [className])}
      variants={containerVariants}
      {...animationProps}
    >
      {lines.map((line, index) => (
        <Fragment key={index}>
          <span className={cls.lineWrap}>
            <motion.span
              className={classNames(cls.line, { [cls.accent]: accentLines.includes(index) })}
              variants={lineVariants}
            >
              {line}
            </motion.span>
          </span>
          {/* Пробел между блочными строками — чтобы текст заголовка читался слитно для поисковиков и скринридеров */}
          {index < lines.length - 1 && ' '}
        </Fragment>
      ))}
    </MotionTag>
  );
};
