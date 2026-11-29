import { FC, Fragment } from 'react';
import { Link } from '@/i18n/navigation';
import type { LegalInline, LegalRichText as LegalRichTextValue } from '@/src/shared/lib/legal';
import cls from './LegalDocument.module.scss';

interface LegalRichTextProps {
  value: LegalRichTextValue;
}

function renderInline(part: LegalInline, key: number) {
  if (typeof part === 'string') {
    return <Fragment key={key}>{part}</Fragment>;
  }

  if ('strong' in part) {
    return <strong key={key}>{part.strong}</strong>;
  }

  // Внутренние страницы — через локализованный Link, якоря и внешние — обычной ссылкой
  if (part.href.startsWith('/')) {
    return (
      <Link key={key} href={part.href} className={cls.link}>
        {part.text}
      </Link>
    );
  }

  const isExternal = /^https?:\/\//.test(part.href);
  return (
    <a
      key={key}
      href={part.href}
      className={cls.link}
      {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {part.text}
    </a>
  );
}

/**
 * LegalRichText - текст юридического документа со ссылками и выделением
 */
export const LegalRichText: FC<LegalRichTextProps> = ({ value }) => {
  if (typeof value === 'string') {
    return <>{value}</>;
  }

  return <>{value.map(renderInline)}</>;
};
