'use client';

import { FC } from 'react';
import cls from './LegalDocument.module.scss';

interface PrintButtonProps {
  label: string;
}

/**
 * PrintButton - печать или сохранение документа в PDF средствами браузера
 */
export const PrintButton: FC<PrintButtonProps> = ({ label }) => (
  <button type="button" className={cls.metaButton} onClick={() => window.print()}>
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <path d="M6 14h12v8H6z" />
    </svg>
    {label}
  </button>
);
