'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Container } from '@/src/shared/ui/Container';
import { Section } from '@/src/shared/ui/Section';
import { SectionHeading } from '@/src/shared/ui/SectionHeading';
import { ArrowGlyph } from '@/src/shared/ui/ArrowGlyph';
import { EASE_EDITORIAL, viewportOnce } from '@/src/shared/lib/motion';
import cls from './Lifecycle.module.scss';

interface Stage {
  title: string;
  text: string;
  module: string;
  /** Участок стройплощадки: ссылка `#zone` открывает его историю на схеме */
  zone: string;
}

const isStage = (value: unknown): value is Stage => {
  if (typeof value !== 'object' || value === null) return false;
  const s = value as Record<string, unknown>;
  return ['title', 'text', 'module', 'zone'].every((key) => typeof s[key] === 'string');
};

/**
 * Схема открывает участок по событию hashchange. Если в адресе уже этот участок
 * (схема пишет его сама), переход по той же ссылке события не даст — сбрасываем хеш заранее
 */
function resetSameHash(zone: string): void {
  if (window.location.hash.split('/')[0] !== `#${zone}`) return;
  window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}`);
}

interface LifecycleProps {
  number: string;
}

/**
 * Полный цикл строительства в одной системе: десять этапов, у каждого — модуль и участок площадки.
 * Ссылка этапа ведёт обратно на схему: участок открывается с первого шага истории.
 */
export function Lifecycle({ number }: LifecycleProps) {
  const t = useTranslations('lifecycle');
  const raw: unknown = t.raw('stages');
  const stages = Array.isArray(raw) ? raw.filter(isStage) : [];
  const flowsRaw: unknown = t.raw('flows');
  const flows = Array.isArray(flowsRaw) ? flowsRaw.filter((f): f is string => typeof f === 'string') : [];

  return (
    <Section id="lifecycle" padding="lg" className="section-inverse">
      <Container maxWidth="xxxl">
        <SectionHeading number={number} kicker={t('kicker')} title={t('title')} />
        <p className={cls.lead}>{t('lead')}</p>

        <ol className={cls.stages}>
          {stages.map((stage, i) => (
            <motion.li
              key={stage.title}
              className={cls.stage}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportOnce}
              transition={{ duration: 0.5, delay: (i % 5) * 0.06, ease: EASE_EDITORIAL }}
            >
              <span className={cls.num}>{String(i + 1).padStart(2, '0')}</span>
              <h3 className={cls.stageTitle}>{stage.title}</h3>
              <p className={cls.stageText}>{stage.text}</p>
              <div className={cls.stageFoot}>
                <span className={cls.module}>{stage.module}</span>
                <a
                  className={cls.toMap}
                  href={`#${stage.zone}`}
                  aria-label={`${t('onSite')}: ${stage.title}`}
                  onClick={() => resetSameHash(stage.zone)}
                >
                  {t('onSite')}
                  <ArrowGlyph />
                </a>
              </div>
            </motion.li>
          ))}
        </ol>

        {flows.length > 0 && (
          <div className={cls.flows}>
            <h3 className={cls.flowsTitle}>{t('flowsTitle')}</h3>
            <ul className={cls.flowList}>
              {flows.map((flow) => (
                <li key={flow} className={cls.flow}>
                  {flow}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Container>
    </Section>
  );
}
