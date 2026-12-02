"use client";

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Container } from '@/src/shared/ui/Container';
import { Grove } from '@/src/shared/ui/Grove';
import { Section } from '@/src/shared/ui/Section';
import { EASE_EDITORIAL, viewportOnce } from '@/src/shared/lib/motion';
import cls from './Advantages.module.scss';

const ADVANTAGE_KEYS = [
  'expertise',
  'fullCycle',
  'ai',
  'flexibleTeams',
  'custom',
  'transparency',
  'support',
] as const;

/**
 * Advantages - манифест: sticky-заголовок слева,
 * нумерованные тезисы с линиями-разделителями справа
 */
interface AdvantagesProps {
  number: string;
}

export function Advantages({ number }: AdvantagesProps) {
  const t = useTranslations('advantages');

  return (
    <Section id="advantages" className={cls.advantages} padding="lg">
      <Container maxWidth="xxxl">
        <div className={cls.layout}>
          <div className={cls.headerCol}>
            <motion.div
              className={cls.headerSticky}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportOnce}
              transition={{ duration: 0.6, ease: EASE_EDITORIAL }}
            >
              <div className={cls.meta}>
                <span className={cls.number}>{number}</span>
                <span className={cls.kicker}>{t('subtitle')}</span>
              </div>
              <h2 className={cls.title}>{t('title')}</h2>
              <Grove variant="pair" className={cls.grove} />
            </motion.div>
          </div>

          <div className={cls.list}>
            {ADVANTAGE_KEYS.map((key, index) => (
              <motion.div
                key={key}
                className={cls.item}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={viewportOnce}
                transition={{ duration: 0.5, delay: 0.05, ease: EASE_EDITORIAL }}
              >
                <span className={cls.itemIndex}>{`${number}.${index + 1}`}</span>
                <div className={cls.itemBody}>
                  <h3 className={cls.itemTitle}>{t(`items.${key}.title`)}</h3>
                  <p className={cls.itemDescription}>{t(`items.${key}.description`)}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </Container>
    </Section>
  );
}
