"use client";

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Container } from '@/src/shared/ui/Container';
import { Section } from '@/src/shared/ui/Section';
import { SectionHeading } from '@/src/shared/ui/SectionHeading';
import { AnimatedNumber } from '@/src/shared/ui/AnimatedNumber';
import { Grove } from '@/src/shared/ui/Grove';
import { EASE_EDITORIAL, viewportOnce } from '@/src/shared/lib/motion';
import cls from './About.module.scss';

// Показатели продуктов с cd-it.ru
const STATS = [
  { key: 'modules', value: 10, suffix: '' },
  { key: 'refresh', value: 3, suffix: '' },
  { key: 'accuracy', value: 1, suffix: '%' },
  { key: 'support', value: 24, suffix: '/7' },
] as const;

interface AboutProps {
  number: string;
}

/**
 * About - о компании: описание, миссия крупной pull-quote
 * и композиция из анимированных цифр
 */
export function About({ number }: AboutProps) {
  const t = useTranslations('about');
  const details = t.raw('details') as string[];

  return (
    <Section id="about" className={cls.about} padding="lg">
      <Container maxWidth="xxxl">
        <div className={cls.head}>
          <SectionHeading number={number} kicker={t('subtitle')} title={t('title')} />
          <Grove variant="wide" className={cls.grove} />
        </div>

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

        <ul className={cls.details}>
          {details.map((item, index) => (
            <motion.li
              key={item}
              className={cls.detail}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportOnce}
              transition={{ duration: 0.5, delay: 0.05 * index, ease: EASE_EDITORIAL }}
            >
              <span className={cls.detailIndex}>{String(index + 1).padStart(2, '0')}</span>
              {item}
            </motion.li>
          ))}
        </ul>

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
