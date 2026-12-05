import { FC } from 'react';
import cls from '../Documentation.module.scss';

/**
 * Иконки кнопок в изометрии 25°, как схема стройплощадки и стопка документов в шапке.
 * При наведении на кнопку стрелка «опускается» в стопку, а метка подпрыгивает над планом.
 */

/** «Запросить комплект»: стопка листов в изометрии и стрелка, указывающая в стопку */
export const RequestIcon: FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 16.1 12 20.3 21 16.1" />
    <path d="M3 18.8 12 23 21 18.8" />
    <path d="M12 9.2 21 13.4 12 17.6 3 13.4z" />
    <path className={cls.iconArrow} d="M12 1.5v5.6M9.6 4.8 12 7.2l2.4-2.4" />
  </svg>
);

/**
 * «Показать на схеме»: плита плана в изометрии и крупная метка геолокации над ней.
 * Метка контурная, с «окном» в центре, как привычный значок геолокации; кромки плиты
 * обрываются у её боков, чтобы линии не сливались. Под остриём тень — при наведении
 * метка поднимается, а тень остаётся на плане.
 */
export const SchemeIcon: FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7.4 15.4 2 17.9 12 22.6 22 17.9 16.6 15.4" />
    <ellipse cx="12" cy="18.2" rx="2.6" ry="1.15" fill="currentColor" stroke="none" opacity="0.4" />
    <g className={cls.iconPin}>
      <path d="M17.6 8.6c0 3.9-4 7.8-5 8.6a1 1 0 0 1-1.2 0c-1-.8-5-4.7-5-8.6a5.6 5.6 0 0 1 11.2 0z" />
      <circle cx="12" cy="8.6" r="2" />
    </g>
  </svg>
);
