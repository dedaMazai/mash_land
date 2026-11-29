'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import { useTranslations } from 'next-intl';
import type { FocusRect } from '@/src/shared/lib/iso';
import { MAP_ZONE, PRODUCTS, findProduct, type ProductId } from './model/zones';
import { AirportScene } from './scene/AirportScene';
import { useSceneLabels } from './lib/useJourneyLabels';
import { useIsDesktop, useStepKeys } from './lib/useJourneyKeys';
import { MapPanel, ProductCard, panelMotion } from './ui/JourneyPanels';
import cls from './AirportJourney.module.scss';

/** Куда вписывать кадр камеры: слева на десктопе — панель с текстом */
const FOCUS: Record<'desktop' | 'mobile', FocusRect> = {
  desktop: { x: 0.36, y: 0.1, w: 0.62, h: 0.84 },
  mobile: { x: 0.03, y: 0.08, w: 0.94, h: 0.42 },
};

/**
 * Главный блок лендинга: интерактивная карта аэропорта.
 * Клик по отделению (метке, зданию или пункту списка) — камера подлетает
 * крупным планом и открывается карточка продукта. Скролл страницы ни на что не влияет.
 */
export function AirportJourney() {
  const t = useTranslations('journey');
  const labels = useSceneLabels();
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { amount: 0.5 });
  const isDesktop = useIsDesktop();
  const [active, setActive] = useState<ProductId | null>(null);
  const [hovered, setHovered] = useState<ProductId | null>(null);
  const [direction, setDirection] = useState<1 | -1>(1);

  const index = active ? PRODUCTS.findIndex((p) => p.id === active) : -1;
  const product = index >= 0 ? PRODUCTS[index] : null;
  const zone = product ?? MAP_ZONE;

  const select = useCallback(
    (id: ProductId | null) => {
      const to = id ? PRODUCTS.findIndex((p) => p.id === id) : -1;
      setDirection(to >= index ? 1 : -1);
      setHovered(null);
      setActive(id);
      // Адрес отражает открытое отделение — ссылкой можно поделиться
      const url = id ? `#${id}` : `${window.location.pathname}${window.location.search}`;
      window.history.replaceState(window.history.state, '', url);
    },
    [index],
  );

  const step = useCallback(
    (delta: 1 | -1) => {
      const from = index < 0 ? (delta === 1 ? -1 : PRODUCTS.length) : index;
      const next = (from + delta + PRODUCTS.length) % PRODUCTS.length;
      select(PRODUCTS[next].id);
    },
    [index, select],
  );

  useStepKeys(inView, {
    onPrev: () => step(-1),
    onNext: () => step(1),
    onBack: () => select(null),
  });

  // Диплинк вида #rms открывает отделение — при загрузке и при смене хеша на открытой странице
  useEffect(() => {
    const open = () => {
      const target = findProduct(window.location.hash.slice(1));
      if (!target) return;
      setActive(target.id);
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
      <AirportScene
        zone={zone}
        focus={FOCUS[isDesktop ? 'desktop' : 'mobile']}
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
            key={product?.id ?? 'map'}
            className={cls.panel}
            custom={direction}
            variants={panelMotion}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            {product ? (
              <ProductCard
                product={product}
                number={index + 1}
                total={PRODUCTS.length}
                prev={PRODUCTS[(index - 1 + PRODUCTS.length) % PRODUCTS.length]}
                next={PRODUCTS[(index + 1) % PRODUCTS.length]}
                onBack={() => select(null)}
                onSelect={select}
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
