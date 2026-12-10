'use client';

import { useState, type MouseEvent, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import cls from './FileDownload.module.scss';

interface FileDownloadProps {
  /** Адрес обработчика скачивания: /download/… */
  href: string;
  /** Имя сохраняемого файла */
  fileName: string;
  className?: string;
  'aria-label'?: string;
  children: ReactNode;
}

type DownloadState = 'idle' | 'loading' | 'error';

/** Обычный клик: Ctrl/Cmd/Shift-клик и средняя кнопка остаются за браузером */
const isPlainClick = (event: MouseEvent<HTMLAnchorElement>) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

/**
 * FileDownload — скачивание файла через fetch: пока файл загружается, ссылка показывает
 * индикатор и не принимает повторных нажатий, при ошибке — сообщение рядом.
 * Без JS это обычная ссылка на тот же обработчик с атрибутом download.
 */
export function FileDownload({ href, fileName, className, children, ...rest }: FileDownloadProps) {
  const t = useTranslations('common.download');
  const [state, setState] = useState<DownloadState>('idle');

  const handleClick = async (event: MouseEvent<HTMLAnchorElement>) => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    if (state === 'loading') return;

    setState('loading');
    try {
      const response = await fetch(href);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const blob = await response.blob();

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.append(link);
      link.click();
      link.remove();
      // Освобождаем память, когда браузер уже забрал файл
      window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
      setState('idle');
    } catch {
      setState('error');
    }
  };

  return (
    <span className={cls.wrap}>
      <a
        href={href}
        download={fileName}
        className={classNames(className, { [cls.loading]: state === 'loading' })}
        aria-busy={state === 'loading'}
        aria-label={rest['aria-label']}
        onClick={handleClick}
      >
        {state === 'loading' ? (
          <>
            {t('loading')}
            <span className={cls.spinner} aria-hidden="true" />
          </>
        ) : (
          children
        )}
      </a>
      <span className={cls.error} role="status">
        {state === 'error' ? t('error') : ''}
      </span>
    </span>
  );
}
