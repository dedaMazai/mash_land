import { CSSProperties, FC, ReactNode } from 'react';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import cls from './Marquee.module.scss';

interface MarqueeProps {
  className?: string;
  children: ReactNode;
  /** Длительность полного цикла в секундах */
  speed?: number;
  direction?: 'left' | 'right';
}

/**
 * Marquee - бегущая строка на чистом CSS (transform-only).
 * Контент дублируется для бесшовного цикла;
 * при prefers-reduced-motion анимация отключается.
 */
export const Marquee: FC<MarqueeProps> = (props) => {
  const { className, children, speed = 30, direction = 'left' } = props;

  const style = { '--marquee-duration': `${speed}s` } as CSSProperties;

  return (
    <div className={classNames(cls.Marquee, {}, [className])} style={style}>
      <div className={classNames(cls.track, { [cls.reverse]: direction === 'right' })}>
        <div className={cls.group}>{children}</div>
        <div className={cls.group} aria-hidden="true">{children}</div>
      </div>
    </div>
  );
};
