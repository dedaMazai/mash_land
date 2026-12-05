'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Container } from '@/src/shared/ui/Container';
import { Section } from '@/src/shared/ui/Section';
import { SectionHeading } from '@/src/shared/ui/SectionHeading';
import { EASE_EDITORIAL, viewportOnce } from '@/src/shared/lib/motion';
import cls from './Platform.module.scss';

interface Pillar {
  title: string;
  points: string[];
}

const toStrings = (value: unknown): string[] => (Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : []);

const toPillars = (value: unknown): Pillar[] =>
  Array.isArray(value)
    ? value
        .filter((p): p is Record<string, unknown> => typeof p === 'object' && p !== null)
        .map((p) => ({ title: String(p.title ?? ''), points: toStrings(p.points) }))
    : [];

interface PlatformProps {
  number: string;
}

/**
 * Установка у заказчика, лицензия, защита данных и интеграции.
 * «Контур заказчика» — тот же забор, что на схеме площадки.
 */
export function Platform({ number }: PlatformProps) {
  const t = useTranslations('platform');
  const pillars = toPillars(t.raw('pillars'));
  const integrations = toStrings(t.raw('integrations'));

  return (
    <Section id="platform" padding="lg">
      <Container maxWidth="xxxl">
        <SectionHeading number={number} kicker={t('kicker')} title={t('title')} />
        <p className={cls.lead}>{t('lead')}</p>

        <div className={cls.pillars}>
          {pillars.map((pillar, i) => (
            <motion.article
              key={pillar.title}
              className={cls.pillar}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportOnce}
              transition={{ duration: 0.5, delay: i * 0.08, ease: EASE_EDITORIAL }}
            >
              <span className={cls.index}>{String(i + 1).padStart(2, '0')}</span>
              <h3 className={cls.pillarTitle}>{pillar.title}</h3>
              <ul className={cls.list}>
                {pillar.points.map((point) => (
                  <li key={point} className={cls.item}>
                    {point}
                  </li>
                ))}
              </ul>
            </motion.article>
          ))}
        </div>

        <div className={cls.integrations}>
          <div className={cls.integrationsHead}>
            <h3 className={cls.integrationsTitle}>{t('integrationsTitle')}</h3>
            <p className={cls.integrationsNote}>{t('integrationsNote')}</p>
          </div>
          <ul className={cls.chips}>
            {integrations.map((name) => (
              <li key={name} className={cls.chip}>
                {name}
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </Section>
  );
}
