'use client';

import { useState, type FC } from 'react';
import type { DocSystemSlug } from '@/src/shared/config';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import { DocSwitchLink, isPlainClick } from './DocSwitchLink';
import cls from '../Documentation.module.scss';

export interface DocSystemTab {
  slug: DocSystemSlug;
  /** Актуальная версия документации системы */
  href: string;
  code: string;
  name: string;
  count: number;
}

interface DocSystemTabsProps {
  items: readonly DocSystemTab[];
  current: DocSystemSlug;
  label: string;
}

/**
 * DocSystemTabs — вкладки систем над названием в шапке документации.
 * Подчёркивание переезжает на выбранную вкладку сразу по клику, не дожидаясь ответа сервера:
 * страница новой системы приходит следом. После перехода страница монтируется заново,
 * и выбор снова берётся из адреса.
 */
export const DocSystemTabs: FC<DocSystemTabsProps> = ({ items, current, label }) => {
  const [chosen, setChosen] = useState<DocSystemSlug>(current);

  return (
    <nav className={cls.tabs} aria-label={label}>
      <ul>
        {items.map((item) => {
          const isCurrent = item.slug === current;
          return (
            <li key={item.slug}>
              <DocSwitchLink
                href={item.href}
                className={classNames(cls.tab, { [cls.tabActive]: item.slug === chosen })}
                aria-current={isCurrent ? 'page' : undefined}
                title={item.name}
                onClick={(event) => {
                  // Ctrl/Cmd-клик открывает новую вкладку — здесь выбор не меняется
                  if (isPlainClick(event)) setChosen(item.slug);
                }}
              >
                {item.code}
                <span className={cls.tabCount}>{item.count}</span>
              </DocSwitchLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
