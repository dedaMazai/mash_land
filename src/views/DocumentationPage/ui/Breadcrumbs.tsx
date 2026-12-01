import { FC } from 'react';
import { Link } from '@/i18n/navigation';
import cls from '../Documentation.module.scss';

export interface BreadcrumbItem {
  label: string;
  /** Без href — текущая страница */
  href?: string;
}

interface BreadcrumbsProps {
  items: readonly BreadcrumbItem[];
  label: string;
}

/**
 * Breadcrumbs — навигационная цепочка «Главная / Документация / …»
 */
export const Breadcrumbs: FC<BreadcrumbsProps> = ({ items, label }) => (
  <nav className={cls.breadcrumbs} aria-label={label}>
    <ol>
      {items.map((item) => (
        <li key={item.label}>
          {item.href ? (
            <Link href={item.href} className={cls.crumbLink}>{item.label}</Link>
          ) : (
            <span aria-current="page">{item.label}</span>
          )}
        </li>
      ))}
    </ol>
  </nav>
);
