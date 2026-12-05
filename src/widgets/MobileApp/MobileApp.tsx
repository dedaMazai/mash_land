'use client';

import type { CSSProperties } from 'react';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Container } from '@/src/shared/ui/Container';
import { Section } from '@/src/shared/ui/Section';
import { SectionHeading } from '@/src/shared/ui/SectionHeading';
import { EASE_EDITORIAL, viewportOnce } from '@/src/shared/lib/motion';
import cls from './MobileApp.module.scss';

interface Point {
  title: string;
  text: string;
}

const toPoints = (value: unknown): Point[] =>
  Array.isArray(value)
    ? value.filter(
        (p): p is Point =>
          typeof p === 'object' && p !== null && typeof (p as Point).title === 'string' && typeof (p as Point).text === 'string',
      )
    : [];

const toStrings = (value: unknown): string[] => (Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : []);

interface MobileAppProps {
  number: string;
}

/**
 * Мобильное приложение для сотрудников: офлайн-очередь показана живым макетом телефона —
 * действия ждут сеть и уходят на сервер по порядку (фото → замечание → статусы → приёмка).
 */
export function MobileApp({ number }: MobileAppProps) {
  const t = useTranslations('mobileApp');
  const points = toPoints(t.raw('points'));
  const queue = toStrings(t.raw('phone.items'));

  return (
    <Section id="app" padding="lg" className="section-inverse">
      <Container maxWidth="xxxl">
        <SectionHeading number={number} kicker={t('kicker')} title={t('title')} />

        <div className={cls.layout}>
          <div className={cls.copy}>
            <p className={cls.lead}>{t('lead')}</p>
            <ul className={cls.points}>
              {points.map((point, i) => (
                <motion.li
                  key={point.title}
                  className={cls.point}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={viewportOnce}
                  transition={{ duration: 0.5, delay: i * 0.06, ease: EASE_EDITORIAL }}
                >
                  <b className={cls.pointTitle}>{point.title}</b>
                  <span className={cls.pointText}>{point.text}</span>
                </motion.li>
              ))}
            </ul>
            <span className={cls.platforms}>{t('platforms')}</span>
          </div>

          {/* Макет телефона: очередь изменений без сети и её отправка */}
          <div className={cls.phoneWrap} aria-hidden="true">
            <div className={cls.phone}>
              <div className={cls.notch} />
              <div className={cls.screen}>
                <div className={cls.appBar}>
                  <span className={cls.appTitle}>PDP</span>
                  <span className={cls.signal} />
                </div>
                <div className={cls.banner}>{t('phone.banner')}</div>
                <span className={cls.queueTitle}>{t('phone.queueTitle')}</span>
                <ol className={cls.queue}>
                  {queue.map((item, i) => (
                    <li key={item} className={cls.row} style={{ '--i': i } as CSSProperties}>
                      <span className={cls.rowIndex}>{i + 1}</span>
                      <span className={cls.rowName}>{item}</span>
                      <span className={cls.rowState}>
                        <span className={cls.waiting}>{t('phone.waiting')}</span>
                        <span className={cls.sent}>{t('phone.sent')}</span>
                      </span>
                    </li>
                  ))}
                </ol>
                <div className={cls.synced}>{t('phone.synced')}</div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
