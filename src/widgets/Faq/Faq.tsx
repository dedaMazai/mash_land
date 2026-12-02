"use client";

import { useTranslations } from 'next-intl';
import { Container } from '@/src/shared/ui/Container';
import { TreeScatter, type ScatterTree } from '@/src/shared/ui/TreeScatter';
import { Section } from '@/src/shared/ui/Section';
import { SectionHeading } from '@/src/shared/ui/SectionHeading';
import { Accordion } from '@/src/shared/ui/Accordion';
import cls from './Faq.module.scss';


/** Редкие деревья фоном — продолжение леса со схемы */
const FAQ_TREES: readonly ScatterTree[] = [
  { side: 'left', x: 46, y: '58%', kind: 'spruce', size: 0.95 },
  { side: 'right', x: 54, y: '22%', kind: 'spruce', size: 0.8 },
  { side: 'right', x: 32, y: '27%', kind: 'round', size: 0.7 },
];
interface FaqEntry {
  q: string;
  a: string;
}

interface FaqProps {
  /** Номер секции: зависит от того, показан ли перед ней блок новостей */
  number: string;
}

/**
 * Faq — частые вопросы на главной. Те же данные уходят в JSON-LD FAQPage
 */
export function Faq({ number }: FaqProps) {
  const t = useTranslations('homeFaq');
  const items = t.raw('items') as FaqEntry[];

  return (
    <Section id="faq" className={cls.faq} padding="lg">
      <TreeScatter trees={FAQ_TREES} />
      <Container maxWidth="xxxl">
        <div className={cls.grid}>
          <SectionHeading number={number} kicker={t('subtitle')} title={t('title')} className={cls.heading} />
          <Accordion items={items.map((item, index) => ({ id: `faq-${index}`, title: item.q, content: item.a }))} />
        </div>
      </Container>
    </Section>
  );
}
