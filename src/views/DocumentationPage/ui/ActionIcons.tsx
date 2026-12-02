import { FC } from 'react';

/** Иконка «запросить документы»: лист с загнутым углом и стрелкой «к себе» */
export const RequestIcon: FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8z" />
    <path d="M14 3v5h5M12 11v6M9.5 14.5 12 17l2.5-2.5" />
  </svg>
);

/** Иконка «показать на схеме»: изометрический план с меткой */
export const SchemeIcon: FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 21 3 16.5 12 12l9 4.5z" />
    <path d="M12 12V8.5" />
    <circle cx="12" cy="6" r="2.5" />
  </svg>
);
