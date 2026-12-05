'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import { Container } from '@/src/shared/ui/Container';
import { Section } from '@/src/shared/ui/Section';
import { SectionHeading } from '@/src/shared/ui/SectionHeading';
import { EASE_EDITORIAL, viewportOnce } from '@/src/shared/lib/motion';
import cls from './Modules.module.scss';

interface ModuleItem {
  code: string;
  name: string;
  text: string;
  /** Без чего модуль не работает; пустая строка — независимый */
  requires: string;
  metric?: { value: string; label: string };
}

interface Kit {
  name: string;
  modules: string;
  who: string;
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

const toModules = (value: unknown): ModuleItem[] =>
  Array.isArray(value)
    ? value.filter(isRecord).map((m) => ({
        code: String(m.code ?? ''),
        name: String(m.name ?? ''),
        text: String(m.text ?? ''),
        requires: String(m.requires ?? ''),
        metric:
          isRecord(m.metric) && typeof m.metric.value === 'string' && typeof m.metric.label === 'string'
            ? { value: m.metric.value, label: m.metric.label }
            : undefined,
      }))
    : [];

const toKits = (value: unknown): Kit[] =>
  Array.isArray(value)
    ? value.filter(isRecord).map((k) => ({ name: String(k.name ?? ''), modules: String(k.modules ?? ''), who: String(k.who ?? '') }))
    : [];

interface ModulesProps {
  number: string;
}

/**
 * Состав продукта: база есть всегда, модули включает лицензия.
 * База — инвертированная карточка: на ней стоят все модули.
 */
export function Modules({ number }: ModulesProps) {
  const t = useTranslations('modules');
  const items = toModules(t.raw('items'));
  const kits = toKits(t.raw('kits'));

  return (
    <Section id="modules" padding="lg">
      <Container maxWidth="xxxl">
        <SectionHeading number={number} kicker={t('kicker')} title={t('title')} />
        <p className={cls.lead}>{t('lead')}</p>

        <div className={cls.grid}>
          <motion.article
            className={classNames(cls.card, {}, [cls.base])}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewportOnce}
            transition={{ duration: 0.5, ease: EASE_EDITORIAL }}
          >
            <span className={cls.code}>{t('base.code')}</span>
            <h3 className={cls.name}>{t('base.name')}</h3>
            <p className={cls.text}>{t('base.text')}</p>
          </motion.article>

          {items.map((item, i) => (
            <motion.article
              key={item.code}
              className={cls.card}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportOnce}
              transition={{ duration: 0.5, delay: ((i + 1) % 4) * 0.06, ease: EASE_EDITORIAL }}
            >
              <div className={cls.cardHead}>
                <span className={cls.code}>{item.code}</span>
                {item.requires && <span className={cls.requires}>{item.requires}</span>}
              </div>
              <h3 className={cls.name}>{item.name}</h3>
              <p className={cls.text}>{item.text}</p>
              {item.metric && (
                <div className={cls.metric}>
                  <b className={cls.metricValue}>{item.metric.value}</b>
                  <span className={cls.metricLabel}>{item.metric.label}</span>
                </div>
              )}
            </motion.article>
          ))}
        </div>

        <p className={cls.note}>{t('note')}</p>

        <h3 className={cls.kitsTitle}>{t('kitsTitle')}</h3>
        <div className={cls.kits}>
          {kits.map((kit) => (
            <div key={kit.name} className={cls.kit}>
              <span className={cls.kitName}>{kit.name}</span>
              <span className={cls.kitModules}>{kit.modules}</span>
              <span className={cls.kitWho}>{kit.who}</span>
            </div>
          ))}
        </div>
      </Container>
    </Section>
  );
}
