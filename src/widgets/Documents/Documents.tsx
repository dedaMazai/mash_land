"use client";

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Container } from '@/src/shared/ui/Container';
import { TreeScatter, type ScatterTree } from '@/src/shared/ui/TreeScatter';
import { Section } from '@/src/shared/ui/Section';
import { SectionHeading } from '@/src/shared/ui/SectionHeading';
import { EASE_EDITORIAL, viewportOnce } from '@/src/shared/lib/motion';
import { DOCS_PATH, docsPath, isDocSystem, type DocSystemSlug } from '@/src/shared/config';
import cls from './Documents.module.scss';
import { ArrowGlyph } from '@/src/shared/ui/ArrowGlyph';


/** Редкие деревья фоном — продолжение леса со схемы */
const DOCUMENT_TREES: readonly ScatterTree[] = [
  { side: 'right', x: 46, y: '30%', kind: 'spruce', size: 0.9 },
  { side: 'left', x: 44, y: '86%', kind: 'round', size: 0.8 },
];
interface DocumentEntry {
  code: string;
  title: string;
  docs: string;
  slug: DocSystemSlug;
}

const isEntry = (value: unknown): value is DocumentEntry =>
  typeof value === 'object' &&
  value !== null &&
  ['code', 'title', 'docs', 'slug'].every((key) => typeof (value as Record<string, unknown>)[key] === 'string') &&
  isDocSystem((value as Record<string, string>).slug);

interface DocumentsProps {
  number: string;
}

/**
 * Documents — документация к системам: описания функциональных характеристик
 * и руководства пользователя; карточки ведут на страницы /documents/{slug}
 */
export function Documents({ number }: DocumentsProps) {
  const t = useTranslations('documents');
  const raw: unknown = t.raw('items');
  const items = Array.isArray(raw) ? raw.filter(isEntry) : [];

  return (
    <Section id="documents" className={cls.documents} padding="lg">
      <TreeScatter trees={DOCUMENT_TREES} />
      <Container maxWidth="xxxl">
        <div className={cls.head}>
          <SectionHeading number={number} kicker={t('subtitle')} title={t('title')} />
          <p className={cls.lead}>{t('lead')}</p>
        </div>

        <ul className={cls.grid}>
          {items.map((item, index) => (
            <motion.li
              key={item.code}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportOnce}
              transition={{ duration: 0.5, delay: index * 0.06, ease: EASE_EDITORIAL }}
            >
              <Link className={cls.card} href={docsPath(item.slug)}>
                <span className={cls.code}>{item.code}</span>
                <span className={cls.title}>{item.title}</span>
                <span className={cls.docs}>{item.docs}</span>
                <span className={cls.open}>
                  {t('open')}
                  <ArrowGlyph />
                </span>
              </Link>
            </motion.li>
          ))}
        </ul>

        <div className={cls.footer}>
          <Link className={cls.procurement} href={`${DOCS_PATH}#procurement`}>
            <span className={cls.procurementLabel}>{t('procurement')}</span>
            {/* Стрелка привязана к последнему слову и не уезжает на отдельную строку */}
            <span>
              {t('procurementText')}
              {'\u00a0'}
              <ArrowGlyph />
            </span>
          </Link>
          <Link className={cls.all} href={DOCS_PATH}>
            {t('all')}
            <ArrowGlyph />
          </Link>
        </div>
      </Container>
    </Section>
  );
}
