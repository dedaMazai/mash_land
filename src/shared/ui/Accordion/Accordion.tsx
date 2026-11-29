"use client";

import { ReactNode, useId, useState } from 'react';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import cls from './Accordion.module.scss';

export interface AccordionItem {
  id: string;
  title: ReactNode;
  content: ReactNode;
}

interface AccordionProps {
  items: readonly AccordionItem[];
  className?: string;
  /** Нумеровать пункты моно-индексом 01, 02… */
  numbered?: boolean;
  /** id пункта, раскрытого по умолчанию */
  defaultOpenId?: string;
}

/**
 * Accordion — редакционный список вопросов: строки между линиями,
 * «плюс» превращается в «крест». Ответы всегда в DOM (SEO, поиск по странице),
 * закрытые — недоступны для фокуса через inert.
 */
export function Accordion({ items, className, numbered = true, defaultOpenId }: AccordionProps) {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId ?? null);
  const baseId = useId();

  return (
    <div className={classNames(cls.Accordion, {}, [className])}>
      {items.map((item, index) => {
        const isOpen = openId === item.id;
        const buttonId = `${baseId}-${item.id}-button`;
        const panelId = `${baseId}-${item.id}-panel`;

        return (
          <div key={item.id} className={classNames(cls.item, { [cls.open]: isOpen })}>
            <h3 className={cls.heading}>
              <button
                type="button"
                id={buttonId}
                className={cls.trigger}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId(isOpen ? null : item.id)}
              >
                {numbered && (
                  <span className={cls.index} aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                )}
                <span className={cls.title}>{item.title}</span>
                <span className={cls.icon} aria-hidden="true" />
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className={cls.panel}
              inert={!isOpen}
            >
              <div className={cls.panelInner}>
                <div className={cls.content}>{item.content}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
