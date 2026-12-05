'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import { EASE_EDITORIAL } from '@/src/shared/lib/motion';
import { AnchorLink } from '@/src/shared/ui/AnchorLink';
import { ArrowGlyph } from '@/src/shared/ui/ArrowGlyph';
import { FLOWS } from '../model/flows';
import { ZONES, type Zone, type ZoneId } from '../model/zones';
import { toStrings } from '../lib/useJourneyLabels';
import cls from '../SiteJourney.module.scss';

interface Metric {
  value: string;
  label: string;
}

interface StepText {
  label: string;
  kind: string;
  body: string[];
  note?: { title: string; text: string };
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

const toMetrics = (value: unknown): Metric[] =>
  Array.isArray(value)
    ? value.filter((m): m is Metric => isRecord(m) && typeof m.value === 'string' && typeof m.label === 'string')
    : [];

const toSteps = (value: unknown): StepText[] =>
  Array.isArray(value)
    ? value.filter(isRecord).map((step) => ({
        label: typeof step.label === 'string' ? step.label : '',
        kind: typeof step.kind === 'string' ? step.kind : '',
        body: toStrings(step.body),
        note:
          isRecord(step.note) && typeof step.note.title === 'string' && typeof step.note.text === 'string'
            ? { title: step.note.title, text: step.note.text }
            : undefined,
      }))
    : [];

const SLIDE = 28;
const pad = (n: number) => String(n).padStart(2, '0');

export const panelMotion = {
  initial: (direction: number) => ({ opacity: 0, x: SLIDE * direction }),
  animate: { opacity: 1, x: 0, transition: { duration: 0.45, ease: EASE_EDITORIAL } },
  exit: (direction: number) => ({ opacity: 0, x: -SLIDE * direction, transition: { duration: 0.25, ease: EASE_EDITORIAL } }),
};

const stepMotion = {
  initial: (direction: number) => ({ opacity: 0, y: 10 * direction }),
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE_EDITORIAL } },
  exit: (direction: number) => ({ opacity: 0, y: -6 * direction, transition: { duration: 0.18, ease: EASE_EDITORIAL } }),
};

// ===================
// Общий план: заголовок, цифры, обход и легенда участков в порядке цикла
// ===================

interface MapPanelProps {
  hovered: ZoneId | null;
  onHover: (id: ZoneId | null) => void;
  onSelect: (id: ZoneId) => void;
}

export function MapPanel({ hovered, onHover, onSelect }: MapPanelProps) {
  const t = useTranslations('journey');
  const facts = toMetrics(t.raw('intro.facts'));

  return (
    <div className={cls.mapPanel}>
      <span className={cls.kicker}>{t('intro.kicker')}</span>
      <h1 className={cls.title}>
        <span className={cls.titleMuted}>{t('intro.line1')}</span> {t('intro.line2')}
      </h1>
      <p className={cls.lead}>{t('intro.description')}</p>

      <div className={cls.actions}>
        <AnchorLink href="/#contact" className={cls.pillSolid}>
          {t('intro.demo')}
        </AnchorLink>
        <button type="button" className={cls.pillGhost} onClick={() => onSelect(ZONES[0].id)}>
          {t('intro.tour')}
          <ArrowGlyph />
        </button>
      </div>

      {facts.length > 0 && (
        <dl className={cls.facts}>
          {facts.map((fact) => (
            <div key={fact.label} className={cls.fact}>
              <dt className={cls.factLabel}>{fact.label}</dt>
              <dd className={cls.factValue}>{fact.value}</dd>
            </div>
          ))}
        </dl>
      )}

      <p className={cls.hint}>
        <span className={cls.hintDot} aria-hidden="true" />
        {t('intro.hint')}
      </p>

      {/* Порядок участков = цикл строительства: от тендера до эксплуатации */}
      <ol className={cls.legend} aria-label={t('intro.legendLabel')}>
        {ZONES.map((zone, i) => (
          <li key={zone.id}>
            <button
              type="button"
              className={classNames(cls.legendItem, { [cls.legendItemOn]: hovered === zone.id, [cls.legendItemSoon]: zone.soon })}
              title={t(`phases.${zone.phase}`)}
              onPointerEnter={() => onHover(zone.id)}
              onPointerLeave={() => onHover(null)}
              onFocus={() => onHover(zone.id)}
              onBlur={() => onHover(null)}
              onClick={() => onSelect(zone.id)}
            >
              <span className={cls.legendNum}>{pad(i + 1)}</span>
              <span className={cls.legendName}>{t(`zones.${zone.id}.short`)}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

// ===================
// Полоса статусов: жизненный цикл, текущий статус подсвечен (аналог строк псевдокода)
// ===================

function Lifecycle({ zone, step }: { zone: Zone; step: number }) {
  const t = useTranslations('journey');
  const spec = zone.steps[step]?.lifecycle;
  if (!spec) return null;
  const statuses = toStrings(t.raw(`flows.${spec.flow}.statuses`)).slice(0, FLOWS[spec.flow]);
  return (
    <div className={cls.lifecycle}>
      <span className={cls.lifecycleTitle}>{t(`flows.${spec.flow}.title`)}</span>
      <ol className={cls.lifecycleList}>
        {statuses.map((status, i) => (
          <li
            key={status}
            className={classNames(cls.status, {
              [cls.statusDone]: i < spec.at,
              [cls.statusNow]: i === spec.at,
              [cls.statusAlert]: i === spec.at && spec.alert,
            })}
            aria-current={i === spec.at ? 'step' : undefined}
          >
            {status}
          </li>
        ))}
      </ol>
    </div>
  );
}

// ===================
// Карточка участка: шаги истории
// ===================

interface StepCardProps {
  zone: Zone;
  number: number;
  total: number;
  step: number;
  /** +1 — вперёд, -1 — назад: куда «уезжает» текст шага */
  direction: 1 | -1;
  prev: Zone;
  next: Zone;
  onBack: () => void;
  onStep: (step: number) => void;
  onPrev: () => void;
  onNext: () => void;
}

export function StepCard({ zone, number, total, step, direction, prev, next, onBack, onStep, onPrev, onNext }: StepCardProps) {
  const t = useTranslations(`journey.zones.${zone.id}`);
  const tj = useTranslations('journey');
  const steps = toSteps(t.raw('steps'));
  const metrics = t.has('metrics') ? toMetrics(t.raw('metrics')) : [];
  const current = steps[step];
  const count = zone.steps.length;
  const last = step >= count - 1;
  const first = step === 0;

  return (
    <article className={cls.card} aria-labelledby={`zone-${zone.id}-title`}>
      <header className={cls.cardHead}>
        <button type="button" className={cls.backButton} onClick={onBack}>
          <ArrowGlyph dir="prev" />
          {tj('nav.back')}
        </button>
        <span className={cls.moduleChip}>{tj(`modules.${zone.module}`)}</span>
        <span className={cls.cardCounter}>{`${pad(number)} / ${pad(total)}`}</span>
      </header>

      <div className={cls.cardBody}>
        <span className={cls.cardKicker}>{t('kicker')}</span>
        <h2 id={`zone-${zone.id}-title`} className={cls.cardTitle}>
          {t('title')}
          {zone.soon && <span className={cls.soonBadge}>{tj('soon')}</span>}
        </h2>

        {count > 1 && (
          <div className={cls.stepper}>
            <span className={cls.stepCount}>{tj('nav.stepOf', { n: step + 1, total: count })}</span>
            <ol className={cls.dots} aria-label={tj('nav.steps')}>
              {zone.steps.map((_, i) => (
                <li key={i}>
                  <button
                    type="button"
                    className={classNames(cls.dot, { [cls.dotDone]: i < step, [cls.dotOn]: i === step })}
                    aria-label={steps[i]?.label ?? String(i + 1)}
                    aria-current={i === step ? 'step' : undefined}
                    onClick={() => onStep(i)}
                  />
                </li>
              ))}
            </ol>
            <span className={cls.keysHint} aria-hidden="true">
              <kbd>←</kbd>
              <kbd>→</kbd>
            </span>
          </div>
        )}

        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div
            key={step}
            className={cls.stepBody}
            custom={direction}
            variants={stepMotion}
            initial="initial"
            animate="animate"
            exit="exit"
            aria-live="polite"
          >
            {current && (
              <>
                <div className={cls.stepHead}>
                  <h3 className={cls.stepLabel}>{current.label}</h3>
                  {current.kind && <span className={cls.stepKind}>{current.kind}</span>}
                </div>
                {current.body.map((paragraph) => (
                  <p key={paragraph} className={cls.stepText}>
                    {paragraph}
                  </p>
                ))}
                {current.note && (
                  <aside className={cls.note}>
                    <span className={cls.noteTitle}>{current.note.title}</span>
                    <span className={cls.noteText}>{current.note.text}</span>
                  </aside>
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Вне анимации шага: подсветка статуса перетекает по полосе, а не появляется заново */}
        <Lifecycle zone={zone} step={step} />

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
        </div>
      </div>

      <nav className={cls.cardNav} aria-label={tj('nav.label')}>
        <button type="button" className={cls.navButton} onClick={onPrev}>
          <span className={cls.navDir}>
            <ArrowGlyph dir="prev" /> {first ? tj('nav.prevZone') : tj('nav.prev')}
          </span>
          <span className={cls.navName}>{first ? tj(`zones.${prev.id}.short`) : steps[step - 1]?.label}</span>
        </button>
        <button type="button" className={classNames(cls.navButton, cls.navButtonNext)} onClick={onNext}>
          <span className={cls.navDir}>
            {last ? tj('nav.nextZone') : tj('nav.next')} <ArrowGlyph />
          </span>
          <span className={cls.navName}>{last ? tj(`zones.${next.id}.short`) : steps[step + 1]?.label}</span>
        </button>
      </nav>
    </article>
  );
}
