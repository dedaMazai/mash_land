'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import { useTranslations } from 'next-intl';
import type { FocusRect } from '@/src/shared/lib/iso';
import { prefersReducedMotion } from '@/src/shared/lib/scroll';
import { MAP_VIEW, ZONES, parseZoneHash, zoneHash, type ZoneId } from './model/zones';
import { SiteScene } from './scene/SiteScene';
import { useSceneLabels } from './lib/useJourneyLabels';
import { useIsDesktop, useStepKeys } from './lib/useJourneyKeys';
import { MapPanel, StepCard, panelMotion } from './ui/JourneyPanels';
import cls from './SiteJourney.module.scss';

/**
 * Куда вписывать кадр камеры. На десктопе слева панель с текстом;
 * на телефоне схема — отдельный блок над панелью, доли отсчитываются от низа шапки
 */
const FOCUS: Record<'desktop' | 'mobile', FocusRect> = {
  desktop: { x: 0.38, y: 0.12, w: 0.6, h: 0.8 },
  mobile: { x: 0.03, y: 0.06, w: 0.94, h: 0.86 },
};

/** Высота шапки на мобильной раскладке: под ней схема не рисует ничего важного */
const MOBILE_HEADER_INSET = 76;

/** Телефон: панель под схемой в потоке страницы — перед сменой кадра возвращаем схему в кадр */
function revealScene(section: HTMLElement | null): void {
  if (!section) return;
  const { top } = section.getBoundingClientRect();
  if (Math.abs(top) < 2) return;
  window.scrollTo({ top: window.scrollY + top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}

interface Position {
  zone: ZoneId | null;
  step: number;
}

/**
 * Главный блок лендинга: стройплощадка, где участки — модули PDP.
 * Клик по участку (метке, постройке или пункту легенды) — камера подлетает, и участок
 * рассказывает свою историю по шагам: актёры сцены перетекают, карточка ведёт «шаг N из M».
 * ←/→ листают шаги и участки, Esc — к общему плану. Скролл страницы ни на что не влияет.
 */
export function SiteJourney() {
  const t = useTranslations('journey');
  const labels = useSceneLabels();
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { amount: 0.5 });
  const isDesktop = useIsDesktop();
  const [position, setPosition] = useState<Position>({ zone: null, step: 0 });
  const [hovered, setHovered] = useState<ZoneId | null>(null);
  const [direction, setDirection] = useState<1 | -1>(1);

  const index = position.zone ? ZONES.findIndex((z) => z.id === position.zone) : -1;
  const zone = index >= 0 ? ZONES[index] : null;

  const go = useCallback(
    (next: Position, dir: 1 | -1) => {
      setDirection(dir);
      setHovered(null);
      setPosition(next);
      if (!isDesktop && next.zone !== position.zone) revealScene(sectionRef.current);
      // Адрес отражает участок и шаг — ссылкой можно поделиться
      const url = next.zone ? zoneHash(next.zone, next.step) : `${window.location.pathname}${window.location.search}`;
      window.history.replaceState(window.history.state, '', url);
    },
    [isDesktop, position.zone],
  );

  const select = useCallback(
    (id: ZoneId | null) => {
      const to = id ? ZONES.findIndex((z) => z.id === id) : -1;
      go({ zone: id, step: 0 }, to >= index ? 1 : -1);
    },
    [go, index],
  );

  /** Шаг вперёд/назад: внутри участка — по шагам, на краю — к соседнему участку */
  const move = useCallback(
    (delta: 1 | -1) => {
      if (!zone) {
        const target = delta === 1 ? ZONES[0] : ZONES[ZONES.length - 1];
        go({ zone: target.id, step: delta === 1 ? 0 : target.steps.length - 1 }, delta);
        return;
      }
      const nextStep = position.step + delta;
      if (nextStep >= 0 && nextStep < zone.steps.length) {
        go({ zone: zone.id, step: nextStep }, delta);
        return;
      }
      const neighbour = ZONES[(index + delta + ZONES.length) % ZONES.length];
      go({ zone: neighbour.id, step: delta === 1 ? 0 : neighbour.steps.length - 1 }, delta);
    },
    [zone, index, position.step, go],
  );

  useStepKeys(inView, {
    onPrev: () => move(-1),
    onNext: () => move(1),
    onBack: () => select(null),
  });

  // Диплинк вида #works/3 открывает участок на шаге — при загрузке и при смене хеша
  useEffect(() => {
    const open = () => {
      const target = parseZoneHash(window.location.hash);
      if (!target) return;
      setPosition({ zone: target.zone.id, step: target.step });
      sectionRef.current?.scrollIntoView({ block: 'start' });
    };
    const id = window.setTimeout(open, 0);
    window.addEventListener('hashchange', open);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener('hashchange', open);
    };
  }, []);

  return (
    <section ref={sectionRef} id="journey" className={cls.journey} aria-label={t('aria')}>
      <SiteScene
        view={zone ?? MAP_VIEW}
        step={zone ? position.step : 0}
        focus={FOCUS[isDesktop ? 'desktop' : 'mobile']}
        insetTop={isDesktop ? 0 : MOBILE_HEADER_INSET}
        labels={labels}
        hovered={hovered}
        onHover={setHovered}
        onSelect={select}
        className={cls.scene}
      />
      <div className={cls.veil} aria-hidden="true" />

      <div className={cls.panelSlot}>
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div
            key={zone?.id ?? 'map'}
            className={cls.panel}
            custom={direction}
            variants={panelMotion}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            {zone ? (
              <StepCard
                zone={zone}
                number={index + 1}
                total={ZONES.length}
                step={position.step}
                direction={direction}
                prev={ZONES[(index - 1 + ZONES.length) % ZONES.length]}
                next={ZONES[(index + 1) % ZONES.length]}
                onBack={() => select(null)}
                onStep={(step) => go({ zone: zone.id, step }, step >= position.step ? 1 : -1)}
                onPrev={() => move(-1)}
                onNext={() => move(1)}
              />
            ) : (
              <MapPanel hovered={hovered} onHover={setHovered} onSelect={select} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
