import { FC } from 'react';
import cls from '../Documentation.module.scss';

/**
 * Иконки кнопок в изометрии 25°, как схема аэропорта и стопка документов в шапке.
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

/** «Показать на схеме»: плита плана в изометрии, кольцо на земле и метка-капля над ним */
export const SchemeIcon: FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 11.4 21.5 15.8 12 20.2 2.5 15.8z" />
    <ellipse cx="12" cy="15.8" rx="3.6" ry="1.7" strokeWidth="1.3" />
    <path
      className={cls.iconPin}
      fill="currentColor"
      fillRule="evenodd"
      stroke="none"
      d="M12 15.6c-.5-.5-4.8-4.6-4.8-8a4.8 4.8 0 0 1 9.6 0c0 3.4-4.3 7.5-4.8 8zM12 9.4a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6z"
    />
  </svg>
);
