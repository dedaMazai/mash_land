'use client';

import type { ComponentProps, MouseEvent } from 'react';
import { Link } from '@/i18n/navigation';
import { prefersReducedMotion } from '@/src/shared/lib/scroll';

type DocSwitchLinkProps = ComponentProps<typeof Link>;

/** Клик, который откроет ссылку в этой же вкладке (не новая вкладка, не скачивание и т. п.) */
export const isPlainClick = (event: MouseEvent<HTMLAnchorElement>) =>
  !event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

/**
 * Ссылка на документацию другой системы. Next.js после перехода мгновенно сбрасывает прокрутку
 * наверх (плавность при этом он отключает), и страница «дёргается». Здесь его прокрутка отключена
 * (`scroll={false}`), а наверх страница едет плавно одновременно с переходом — стопка документов
 * в шапке успевает показать смену высоты (см. DocStack).
 *
 * Для поисковиков и без JS это обычная ссылка `<a href>`: разметка, предзагрузка и статическая
 * генерация страниц не меняются.
 */
export function DocSwitchLink({ onClick, ...props }: DocSwitchLinkProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (!isPlainClick(event)) return;
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };

  return <Link {...props} scroll={false} onClick={handleClick} />;
}
