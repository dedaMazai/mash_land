"use client";

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Container } from '@/src/shared/ui/Container';
import { Section } from '@/src/shared/ui/Section';
import { SectionHeading } from '@/src/shared/ui/SectionHeading';
import { EASE_EDITORIAL, viewportOnce } from '@/src/shared/lib/motion';
import cls from './Documents.module.scss';

interface DocumentEntry {
  code: string;
  title: string;
  docs: string;
  href: string;
}

const isEntry = (value: unknown): value is DocumentEntry =>
  typeof value === 'object' &&
  value !== null &&
  ['code', 'title', 'docs', 'href'].every((key) => typeof (value as Record<string, unknown>)[key] === 'string');

interface DocumentsProps {
  number: string;
}

/**
 * Documents — документация к системам: описания функциональных характеристик
 * и руководства по эксплуатации (опубликованы на cd-it.ru)
 */
export function Documents({ number }: DocumentsProps) {
  const t = useTranslations('documents');
  const raw: unknown = t.raw('items');
  const items = Array.isArray(raw) ? raw.filter(isEntry) : [];

  return (
    <Section id="documents" className={cls.documents} padding="lg">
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
              <a className={cls.card} href={item.href} target="_blank" rel="noopener noreferrer">
                <span className={cls.code}>{item.code}</span>
                <span className={cls.title}>{item.title}</span>
                <span className={cls.docs}>{item.docs}</span>
                <span className={cls.open}>
                  {t('open')}
                  <span aria-hidden="true">↗</span>
                </span>
              </a>
            </motion.li>
          ))}
        </ul>

        <a className={cls.procurement} href={t('procurementHref')} target="_blank" rel="noopener noreferrer">
          <span className={cls.procurementLabel}>{t('procurement')}</span>
          <span>{t('procurementText')}</span>
          <span aria-hidden="true">↗</span>
        </a>
      </Container>
    </Section>
  );
}
