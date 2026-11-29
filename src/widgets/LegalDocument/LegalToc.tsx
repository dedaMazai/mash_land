'use client';

import { FC, useEffect, useState } from 'react';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import cls from './LegalDocument.module.scss';

export interface LegalTocItem {
  id: string;
  number: string;
  title: string;
}

interface LegalTocProps {
  items: readonly LegalTocItem[];
  label: string;
}

// Раздел текущий, когда его верх поднялся выше этой линии (шапка + запас)
const ACTIVE_LINE_PX = 140;

/**
 * LegalToc - sticky-оглавление с подсветкой текущего раздела (desktop)
 */
export const LegalToc: FC<LegalTocProps> = ({ items, label }) => {
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const sections = items
      .map((item) => document.getElementById(item.id))
      .filter((element): element is HTMLElement => element !== null);

    if (sections.length === 0) return;

    let frame = 0;
    // Последний раздел, чей верх выше линии: надёжнее IntersectionObserver
    // на стыке коротких разделов и при переходе по якорю
    const update = () => {
      frame = 0;
      let current: string | null = null;
      for (const section of sections) {
        if (section.getBoundingClientRect().top - ACTIVE_LINE_PX <= 0) current = section.id;
        else break;
      }
      // В самом конце страницы последний короткий раздел может не дойти до линии
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      setActiveId(atBottom ? sections[sections.length - 1].id : current);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [items]);

  return (
    <nav className={cls.toc} aria-label={label}>
      <p className={cls.tocLabel}>{label}</p>
      <ol className={cls.tocList}>
        {items.map((item) => {
          const isActive = item.id === activeId;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className={classNames(cls.tocLink, { [cls.tocLinkActive]: isActive })}
                aria-current={isActive ? 'location' : undefined}
              >
                <span className={cls.tocNumber} aria-hidden="true">{item.number}</span>
                <span>{item.title}</span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
