"use client";

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { AnchorLink } from '@/src/shared/ui/AnchorLink';
import { Button } from '@/src/shared/ui/Button';
import { Container } from '@/src/shared/ui/Container';
import { Section } from '@/src/shared/ui/Section';
import { AnimatedNumber } from '@/src/shared/ui/AnimatedNumber';
import { Magnetic } from '@/src/shared/ui/Magnetic';
import { Marquee } from '@/src/shared/ui/Marquee';
import { TextReveal } from '@/src/shared/ui/TextReveal';
import { EASE_EDITORIAL } from '@/src/shared/lib/motion';
import cls from './Hero.module.scss';

interface HeroMetric {
  key: string;
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
}

// TODO: заменить на реальные показатели компании
const METRICS: HeroMetric[] = [
  { key: 'consultations', value: 10, suffix: '+' },
  { key: 'conversion', value: 99.9, decimals: 1, suffix: '%' },
  { key: 'routine', value: 24, suffix: '/7' },
  { key: 'nps', value: 10, suffix: '+' },
];

const TICKER_KEYS = ['web', 'mobile', 'design', 'ai', 'consulting', 'outsourcing'] as const;

/**
 * Hero - редакционный главный экран:
 * кинетический заголовок, строка метрик и бегущая строка услуг
 */
export function Hero() {
  const t = useTranslations('hero');

  return (
    <Section id="home" className={cls.hero} padding="none" background="primary">
      <Container maxWidth="xxxl" className={cls.container}>
        {/* Meta row */}
        <motion.div
          className={cls.metaRow}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <span className={cls.kicker}>{t('kicker')}</span>
          <span className={cls.availability}>
            <span className={cls.availabilityDot} aria-hidden="true" />
            {t('availability')}
          </span>
        </motion.div>

        {/* Kinetic headline */}
        <TextReveal
          as="h1"
          mode="mount"
          lines={[t('line1'), t('line2'), t('line3')]}
          accentLines={[2]}
          delay={0.2}
          className={cls.title}
        />

        {/* Description + CTA */}
        <div className={cls.subRow}>
          <motion.p
            className={cls.description}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.55, ease: EASE_EDITORIAL }}
          >
            {t('description')}
          </motion.p>

          <motion.div
            className={cls.actions}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7, ease: EASE_EDITORIAL }}
          >
            <Magnetic>
              <Button as="link" href="/#contact" variant="filled" size="l" strong>
                {t('cta.primary')}
              </Button>
            </Magnetic>
            <AnchorLink href="/#about" className={cls.secondaryLink}>
              {t('cta.secondary')}
              <span className={cls.arrow} aria-hidden="true">→</span>
            </AnchorLink>
          </motion.div>
        </div>

        {/* Metrics strip */}
        <motion.div
          className={cls.metrics}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.85 }}
        >
          {METRICS.map((metric) => (
            <div key={metric.key} className={cls.metric}>
              <AnimatedNumber
                className={cls.metricValue}
                value={metric.value}
                prefix={metric.prefix}
                suffix={metric.suffix}
                decimals={metric.decimals}
              />
              <span className={cls.metricLabel}>{t(`metrics.${metric.key}`)}</span>
            </div>
          ))}
        </motion.div>
      </Container>

      {/* Services ticker — переход к секции услуг */}
      <div className={cls.ticker}>
        <Marquee speed={32}>
          {TICKER_KEYS.map((key) => (
            <span key={key} className={cls.tickerItem}>
              {t(`ticker.${key}`)}
              <span className={cls.tickerSep} aria-hidden="true">·</span>
            </span>
          ))}
        </Marquee>
      </div>
    </Section>
  );
}
