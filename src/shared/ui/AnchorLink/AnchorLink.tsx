"use client";

import { AnchorHTMLAttributes, ForwardedRef, forwardRef, MouseEvent } from 'react';
import { Link, usePathname } from '@/i18n/navigation';
import { scrollToSection, splitHref } from '@/src/shared/lib/scroll';

type AnchorAttrs = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'popover'>;

export interface AnchorLinkProps extends AnchorAttrs {
  /** Путь без локали, опционально с хешем: "/#services", "/#faq", "#contact" */
  href: string;
  /** Вызывается после клика по ссылке (например, закрыть меню). hash — id цели на этой странице */
  onNavigate?: (hash?: string) => void;
  /**
   * Не прокручивать сразу, а отдать hash в onNavigate — родитель прокрутит сам
   * (нужно мобильному меню: сначала закрыть оверлей, потом скроллить)
   */
  deferScroll?: boolean;
}

/**
 * AnchorLink — локализованная ссылка, умеющая прокручивать к секции.
 * Если цель на текущей странице — плавный скролл без перехода,
 * иначе — обычная клиентская навигация на /{locale}{path}#{hash}.
 */
export const AnchorLink = forwardRef(function AnchorLink(
  { href, onClick, onNavigate, deferScroll = false, children, ...rest }: AnchorLinkProps,
  ref: ForwardedRef<HTMLAnchorElement>,
) {
  const pathname = usePathname();
  const { path, hash } = splitHref(href);
  const isSamePage = href.startsWith('#') || path === pathname;
  const resolvedHref = href.startsWith('#') ? `${pathname}${href}` : href;

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    // Cmd/Ctrl/Shift-клик и средняя кнопка — открываем как обычную ссылку
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;

    if (isSamePage && hash && document.getElementById(hash)) {
      event.preventDefault();
      if (deferScroll) {
        onNavigate?.(hash);
        return;
      }
      scrollToSection(hash);
    }
    onNavigate?.();
  };

  return (
    <Link ref={ref} href={resolvedHref} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
});
