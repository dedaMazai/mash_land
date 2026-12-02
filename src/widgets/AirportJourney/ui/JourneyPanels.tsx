'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import { AnchorLink } from '@/src/shared/ui/AnchorLink';
import { EASE_EDITORIAL } from '@/src/shared/lib/motion';
import { PRODUCTS, type Product, type ProductId } from '../model/zones';
import { toStrings } from '../lib/useJourneyLabels';
import cls from '../AirportJourney.module.scss';
import { ArrowGlyph } from '@/src/shared/ui/ArrowGlyph';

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

const SLIDE = 28;
const pad = (n: number) => String(n).padStart(2, '0');

export const panelMotion = {
  initial: (direction: number) => ({ opacity: 0, x: SLIDE * direction }),
  animate: { opacity: 1, x: 0, transition: { duration: 0.45, ease: EASE_EDITORIAL } },
  exit: (direction: number) => ({ opacity: 0, x: -SLIDE * direction, transition: { duration: 0.25, ease: EASE_EDITORIAL } }),
};

// ===================
// Общий план: заголовок + список отделений (та же карта кликов, что и на схеме)
// ===================

interface MapPanelProps {
  hovered: ProductId | null;
  onHover: (id: ProductId | null) => void;
  onSelect: (id: ProductId) => void;
}

export function MapPanel({ hovered, onHover, onSelect }: MapPanelProps) {
  const t = useTranslations('journey');

  return (
    <div className={cls.mapPanel}>
      <span className={cls.kicker}>{t('intro.kicker')}</span>
      <h1 className={cls.title}>
        {t('intro.line1')} {t('intro.line2')} <span className={cls.titleAccent}>{t('intro.line3')}</span>
      </h1>
      <p className={cls.lead}>{t('intro.description')}</p>

      <p className={cls.hint}>
        <span className={cls.hintDot} aria-hidden="true" />
        {t('intro.hint')}
      </p>

      <ol className={cls.legend} aria-label={t('intro.legendLabel')}>
        {PRODUCTS.map((product, i) => (
          <li key={product.id}>
            <button
              type="button"
              className={classNames(cls.legendItem, { [cls.legendItemOn]: hovered === product.id })}
              onPointerEnter={() => onHover(product.id)}
              onPointerLeave={() => onHover(null)}
              onFocus={() => onHover(product.id)}
              onBlur={() => onHover(null)}
              onClick={() => onSelect(product.id)}
            >
              <span className={cls.legendNum}>{pad(i + 1)}</span>
              <span className={cls.legendName}>{t(`zones.${product.id}.short`)}</span>
              <ArrowGlyph className={cls.legendArrow} />
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

// ===================
// Карточка отделения
// ===================

interface ProductCardProps {
  product: Product;
  number: number;
  total: number;
  prev: Product;
  next: Product;
  onBack: () => void;
  onSelect: (id: ProductId) => void;
}

export function ProductCard({ product, number, total, prev, next, onBack, onSelect }: ProductCardProps) {
  const t = useTranslations(`journey.zones.${product.id}`);
  const tj = useTranslations('journey');
  const features = toStrings(t.raw('features'));
  const metrics = toMetrics(t.raw('metrics'));

  return (
    <article className={cls.card} aria-labelledby={`zone-${product.id}-title`}>
      <header className={cls.cardHead}>
        <button type="button" className={cls.backButton} onClick={onBack}>
          <ArrowGlyph dir="prev" />
          {tj('nav.back')}
        </button>
        <span className={cls.cardCounter}>{`${pad(number)} / ${pad(total)}`}</span>
      </header>

      <div className={cls.cardBody}>
        <span className={cls.cardKicker}>{t('kicker')}</span>
        <h2 id={`zone-${product.id}-title`} className={cls.cardTitle}>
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
                transition={{ duration: 0.35, delay: 0.15 + i * 0.04, ease: EASE_EDITORIAL }}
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

        <div className={cls.cardLinks}>
          <AnchorLink href="/#contact" className={cls.ctaLink}>
            {tj('discuss')}
          </AnchorLink>
          {product.docs && (
            <Link className={cls.docsLink} href={product.docs}>
              {tj('docs')}
              <ArrowGlyph />
            </Link>
          )}
        </div>
      </div>

      <nav className={cls.cardNav} aria-label={tj('nav.label')}>
        <button type="button" className={cls.navButton} onClick={() => onSelect(prev.id)}>
          <span className={cls.navDir}><ArrowGlyph dir="prev" /> {tj('nav.prev')}</span>
          <span className={cls.navName}>{tj(`zones.${prev.id}.short`)}</span>
        </button>
        <button type="button" className={classNames(cls.navButton, cls.navButtonNext)} onClick={() => onSelect(next.id)}>
          <span className={cls.navDir}>{tj('nav.next')} <ArrowGlyph /></span>
          <span className={cls.navName}>{tj(`zones.${next.id}.short`)}</span>
        </button>
      </nav>
    </article>
  );
}
