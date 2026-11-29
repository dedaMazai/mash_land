'use client';

import { useCallback, useEffect, useRef, type CSSProperties } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import type { FocusRect } from '@/src/shared/lib/iso';
import { PRODUCT_ZONES, ZONES, type ZoneKind } from './model/zones';
import { AirportScene } from './scene/AirportScene';
import { useSceneLabels } from './lib/useJourneyLabels';
import { useIsDesktop, useJourneyScroll, useStepKeys } from './lib/useJourneyScroll';
import { JourneyFinale, JourneyIntro, ProductCard, panelMotion } from './ui/JourneyPanels';
import { StepRail } from './ui/StepRail';
import cls from './AirportJourney.module.scss';

/** Куда вписывать кадр камеры: остальное место экрана занимает текст */
const FOCUS: Record<'desktop' | 'mobile', Record<ZoneKind, FocusRect>> = {
  desktop: {
    intro: { x: 0.36, y: 0.1, w: 0.64, h: 0.84 },
    product: { x: 0.02, y: 0.13, w: 0.6, h: 0.72 },
    outro: { x: 0.34, y: 0.1, w: 0.66, h: 0.82 },
  },
  mobile: {
    intro: { x: 0.02, y: 0.08, w: 0.96, h: 0.36 },
    product: { x: 0.02, y: 0.09, w: 0.96, h: 0.36 },
    outro: { x: 0.02, y: 0.08, w: 0.96, h: 0.36 },
  },
};

/**
 * Главный блок лендинга: закреплённая изометрическая сцена аэропорта.
 * Прокрутка ведёт камеру по «отделениям» — каждое отделение = продукт.
 */
export function AirportJourney() {
  const t = useTranslations('journey');
  const labels = useSceneLabels();
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { margin: '-40% 0px -40% 0px' });
  const isDesktop = useIsDesktop();
  const { index, direction, goTo } = useJourneyScroll(sectionRef, ZONES.length);
  const zone = ZONES[index];
  const productNumber = PRODUCT_ZONES.findIndex((z) => z.id === zone.id) + 1;

  const prev = useCallback(() => goTo(index - 1), [goTo, index]);
  const next = useCallback(() => goTo(index + 1), [goTo, index]);
  useStepKeys(inView, prev, next);

  // Диплинк вида #rms: прокрутить к шагу после монтирования
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    const target = ZONES.findIndex((z) => z.id === hash);
    if (target > 0) requestAnimationFrame(() => goTo(target));
  }, [goTo]);

  const focus = FOCUS[isDesktop ? 'desktop' : 'mobile'][zone.kind];

  return (
    <section
      ref={sectionRef}
      id="journey"
      className={cls.journey}
      style={{ '--journey-steps': ZONES.length } as CSSProperties}
      aria-label={t('aria')}
    >
      {/* Невидимые якоря шагов: для диплинков и навигации по хешу */}
      {ZONES.map((z, i) => (
        <span
          key={z.id}
          id={z.id === 'overview' ? undefined : z.id}
          className={cls.anchor}
          style={{ '--step': i } as CSSProperties}
          aria-hidden="true"
        />
      ))}

      <div className={cls.stage}>
        <AirportScene zone={zone} focus={focus} labels={labels} className={cls.scene} />
        <div className={classNames(cls.veil, { [cls.veilOn]: zone.kind !== 'product' })} aria-hidden="true" />

        <div className={cls.overlay}>
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.div
              key={zone.id}
              className={zone.kind === 'product' ? cls.cardSlot : cls.textSlot}
              custom={direction}
              variants={panelMotion}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              {zone.kind === 'intro' && <JourneyIntro onStart={() => goTo(1)} />}
              {zone.kind === 'product' && <ProductCard zone={zone} number={productNumber} total={PRODUCT_ZONES.length} />}
              {zone.kind === 'outro' && <JourneyFinale />}
            </motion.div>
          </AnimatePresence>

          <StepRail zones={ZONES} index={index} onSelect={goTo} />
        </div>

        {index === 0 && (
          <span className={cls.scrollHint} aria-hidden="true">
            {t('scrollHint')}
          </span>
        )}
      </div>
    </section>
  );
}
