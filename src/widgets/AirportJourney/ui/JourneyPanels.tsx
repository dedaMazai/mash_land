'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { AnchorLink } from '@/src/shared/ui/AnchorLink';
import { Button } from '@/src/shared/ui/Button';
import { Magnetic } from '@/src/shared/ui/Magnetic';
import { TextReveal } from '@/src/shared/ui/TextReveal';
import { EASE_EDITORIAL } from '@/src/shared/lib/motion';
import type { Zone } from '../model/zones';
import { toStrings } from '../lib/useJourneyLabels';
import cls from '../AirportJourney.module.scss';

interface Metric {
  value: string;
  label: string;
}

const toMetrics = (value: unknown): Metric[] =>
  Array.isArray(value)
    ? value.filter(
        (m): m is Metric => typeof m === 'object' && m !== null && typeof (m as Metric).value === 'string' && typeof (m as Metric).label === 'string',
      )
    : [];

const SLIDE = 36;

export const panelMotion = {
  initial: (direction: number) => ({ opacity: 0, x: SLIDE * direction }),
  animate: { opacity: 1, x: 0, transition: { duration: 0.55, ease: EASE_EDITORIAL } },
  exit: (direction: number) => ({ opacity: 0, x: -SLIDE * direction, transition: { duration: 0.3, ease: EASE_EDITORIAL } }),
};

// ===================
// Шаг 0: главный экран поверх общего плана аэропорта
// ===================

export function JourneyIntro({ onStart }: { onStart: () => void }) {
  const t = useTranslations('journey.intro');
  const metrics = toMetrics(t.raw('metrics'));

  return (
    <div className={cls.intro}>
      <motion.div
        className={cls.metaRow}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.1 }}
      >
        <span className={cls.kicker}>{t('kicker')}</span>
        <span className={cls.badge}>
          <span className={cls.badgeDot} aria-hidden="true" />
          {t('badge')}
        </span>
      </motion.div>

      <TextReveal as="h1" mode="mount" lines={[t('line1'), t('line2'), t('line3')]} accentLines={[2]} delay={0.2} className={cls.title} />

      <motion.p
        className={cls.lead}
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
          <Button as="button" variant="filled" size="l" strong onClick={onStart}>
            {t('ctaPrimary')}
          </Button>
        </Magnetic>
        <AnchorLink href="/#contact" className={cls.textLink}>
          {t('ctaSecondary')}
          <span aria-hidden="true">→</span>
        </AnchorLink>
      </motion.div>

      <motion.dl
        className={cls.metrics}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.85 }}
      >
        {metrics.map((metric) => (
          <div key={metric.label} className={cls.metric}>
            <dt className={cls.metricLabel}>{metric.label}</dt>
            <dd className={cls.metricValue}>{metric.value}</dd>
          </div>
        ))}
      </motion.dl>
    </div>
  );
}

// ===================
// Карточка продукта
// ===================

interface ProductCardProps {
  zone: Zone;
  /** Порядковый номер среди продуктовых шагов (с 1) */
  number: number;
  total: number;
}

export function ProductCard({ zone, number, total }: ProductCardProps) {
  const t = useTranslations(`journey.zones.${zone.id}`);
  const tj = useTranslations('journey');
  const features = toStrings(t.raw('features'));
  const metrics = toMetrics(t.raw('metrics'));
  const counter = `${String(number).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;

  return (
    <article className={cls.card} aria-labelledby={`zone-${zone.id}-title`}>
      <header className={cls.cardHead}>
        <span className={cls.cardKicker}>{t('kicker')}</span>
        <span className={cls.cardCounter}>{counter}</span>
      </header>
      <h2 id={`zone-${zone.id}-title`} className={cls.cardTitle}>
        {t('title')}
      </h2>
      <p className={cls.cardLead}>{t('lead')}</p>

      {features.length > 0 && (
        <ul className={cls.features}>
          {features.map((feature, i) => (
            <motion.li
              key={feature}
              className={cls.feature}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.25 + i * 0.05, ease: EASE_EDITORIAL }}
            >
              {feature}
            </motion.li>
          ))}
        </ul>
      )}

      {metrics.length > 0 && (
        <dl className={cls.cardMetrics}>
          {metrics.map((metric) => (
            <div key={metric.label} className={cls.cardMetric}>
              <dt className={cls.cardMetricLabel}>{metric.label}</dt>
              <dd className={cls.cardMetricValue}>{metric.value}</dd>
            </div>
          ))}
        </dl>
      )}

      <footer className={cls.cardFoot}>
        <AnchorLink href="/#contact" className={cls.textLink}>
          {tj('discuss')}
          <span aria-hidden="true">→</span>
        </AnchorLink>
        {zone.docs && (
          <a className={cls.docsLink} href={zone.docs.href} target="_blank" rel="noopener noreferrer">
            {tj('docs')}
            <span aria-hidden="true">↗</span>
          </a>
        )}
      </footer>
    </article>
  );
}

// ===================
// Финальный шаг
// ===================

export function JourneyFinale() {
  const t = useTranslations('journey.finale');
  return (
    <div className={cls.finale}>
      <span className={cls.kicker}>{t('kicker')}</span>
      <h2 className={cls.finaleTitle}>{t('title')}</h2>
      <p className={cls.lead}>{t('lead')}</p>
      <div className={cls.actions}>
        <Magnetic>
          <Button as="link" href="/#contact" variant="filled" size="l" strong>
            {t('cta')}
          </Button>
        </Magnetic>
        <AnchorLink href="/#documents" className={cls.textLink}>
          {t('secondary')}
          <span aria-hidden="true">→</span>
        </AnchorLink>
      </div>
    </div>
  );
}
