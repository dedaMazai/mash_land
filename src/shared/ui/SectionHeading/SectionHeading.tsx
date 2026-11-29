import { FC, ReactNode } from 'react';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import cls from './SectionHeading.module.scss';

interface SectionHeadingProps {
  className?: string;
  /** Номер секции в редакционной нумерации, например «01» */
  number: string;
  title: ReactNode;
  /** Моно-подпись рядом с номером */
  kicker?: string;
  align?: 'left' | 'right';
}

/**
 * SectionHeading - редакционный заголовок секции:
 * линия сверху, моно-номер, kicker и крупный h2
 */
export const SectionHeading: FC<SectionHeadingProps> = (props) => {
  const { className, number, title, kicker, align = 'left' } = props;

  return (
    <div className={classNames(cls.SectionHeading, {}, [className, cls[align]])}>
      <div className={cls.meta}>
        <span className={cls.number} aria-hidden="true">{number}</span>
        {kicker && <span className={cls.kicker}>{kicker}</span>}
      </div>
      <h2 className={cls.title}>{title}</h2>
    </div>
  );
};
