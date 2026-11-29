"use client";

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Container } from '@/src/shared/ui/Container';
import { Section } from '@/src/shared/ui/Section';
import { SectionHeading } from '@/src/shared/ui/SectionHeading';
import { AnimatedNumber } from '@/src/shared/ui/AnimatedNumber';
import { EASE_EDITORIAL, viewportOnce } from '@/src/shared/lib/motion';
import cls from './About.module.scss';

const STATS = [
  { key: 'years', value: 5, suffix: '+' },
  { key: 'projects', value: 50, suffix: '+' },
  { key: 'clients', value: 30, suffix: '+' },
  { key: 'experts', value: 15, suffix: '+' },
] as const;

/**
 * About - о компании: описание, миссия крупной pull-quote
 * и композиция из анимированных цифр
 */
export function About() {
  const t = useTranslations('about');

  return (
    <Section id="about" className={cls.about} padding="lg">
      <Container maxWidth="xxxl">
        <SectionHeading number="07" kicker={t('subtitle')} title={t('title')} />

        <div className={cls.grid}>
          <motion.p
            className={cls.description}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewportOnce}
            transition={{ duration: 0.6, ease: EASE_EDITORIAL }}
          >
            {t('description')}
          </motion.p>

          <motion.blockquote
            className={cls.mission}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewportOnce}
            transition={{ duration: 0.6, delay: 0.1, ease: EASE_EDITORIAL }}
          >
            {t('mission')}
          </motion.blockquote>
        </div>

        <div className={cls.stats}>
          {STATS.map((stat) => (
            <div key={stat.key} className={cls.statItem}>
              <AnimatedNumber
                className={cls.statValue}
                value={stat.value}
                suffix={stat.suffix}
              />
              <span className={cls.statLabel}>{t(`stats.${stat.key}.label`)}</span>
            </div>
          ))}
        </div>
      </Container>
    </Section>
  );
}
