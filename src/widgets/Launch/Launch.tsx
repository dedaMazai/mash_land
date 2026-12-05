'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Container } from '@/src/shared/ui/Container';
import { Section } from '@/src/shared/ui/Section';
import { SectionHeading } from '@/src/shared/ui/SectionHeading';
import { AnchorLink } from '@/src/shared/ui/AnchorLink';
import { ArrowGlyph } from '@/src/shared/ui/ArrowGlyph';
import { EASE_EDITORIAL, viewportOnce } from '@/src/shared/lib/motion';
import { CERTIFICATE_PATH } from '@/src/shared/config';
import cls from './Launch.module.scss';

interface Step {
  title: string;
  text: string;
}

const toStrings = (value: unknown): string[] => (Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : []);

const toSteps = (value: unknown): Step[] =>
  Array.isArray(value)
    ? value
        .filter((s): s is Record<string, unknown> => typeof s === 'object' && s !== null)
        .map((s) => ({ title: String(s.title ?? ''), text: String(s.text ?? '') }))
    : [];

interface LaunchProps {
  number: string;
}

/** Условия и запуск: подписка с внедрением и поддержкой, четыре шага от заявки до запуска */
export function Launch({ number }: LaunchProps) {
  const t = useTranslations('launch');
  const included = toStrings(t.raw('included'));
  const steps = toSteps(t.raw('steps'));

  return (
    <Section id="launch" padding="lg" className="section-inverse">
      <Container maxWidth="xxxl">
        <SectionHeading number={number} kicker={t('kicker')} title={t('title')} />

        <div className={cls.offer}>
          <div className={cls.price}>
            <span className={cls.priceFrom}>{t('price.from')}</span>
            <b className={cls.priceValue}>{t('price.value')}</b>
            <span className={cls.priceUnit}>{t('price.unit')}</span>
            <AnchorLink href="/#contact" className={cls.cta}>
              {t('cta')}
              <ArrowGlyph />
            </AnchorLink>
          </div>
          <ul className={cls.included}>
            {included.map((item) => (
              <li key={item} className={cls.includedItem}>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <ol className={cls.steps}>
          {steps.map((step, i) => (
            <motion.li
              key={step.title}
              className={cls.step}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportOnce}
              transition={{ duration: 0.5, delay: i * 0.08, ease: EASE_EDITORIAL }}
            >
              <span className={cls.stepNum}>{i + 1}</span>
              <b className={cls.stepTitle}>{step.title}</b>
              <span className={cls.stepText}>{step.text}</span>
            </motion.li>
          ))}
        </ol>

        <a className={cls.certificate} href={CERTIFICATE_PATH} target="_blank" rel="noopener noreferrer">
          {t('certificate')}
          <ArrowGlyph />
        </a>
      </Container>
    </Section>
  );
}
