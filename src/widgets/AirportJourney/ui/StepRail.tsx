'use client';

import { useTranslations } from 'next-intl';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import { prism, round2, ISO_CX, ISO_SY } from '@/src/shared/lib/iso';
import type { Zone } from '../model/zones';
import cls from '../AirportJourney.module.scss';

interface StepRailProps {
  zones: readonly Zone[];
  index: number;
  onSelect: (index: number) => void;
}

const STAIR = { w: 14, d: 7, rise: 3 } as const;

/** Изо-«лесенка» прогресса, как в референсе: пройденные ступени закрашены */
function Stairs({ count, current }: { count: number; current: number }) {
  const steps = Array.from({ length: count }, (_, i) =>
    prism({ x: 0, y: -(i + 1) * STAIR.d, z: 0, w: STAIR.w, d: STAIR.d, h: (i + 1) * STAIR.rise }),
  );
  const width = round2((STAIR.w + count * STAIR.d) * ISO_CX + 4);
  const height = round2((STAIR.w + count * STAIR.d) * ISO_SY + count * STAIR.rise + 4);
  // Ступени уходят вглубь (−y) и вверх: на экране — вправо-вверх от начала координат
  const originX = 2;
  const originY = round2(count * (STAIR.d * ISO_SY + STAIR.rise) + 2);

  return (
    <svg className={cls.stairs} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <g transform={`translate(${originX} ${originY})`}>
        {steps
          .map((g, i) => ({ g, i }))
          .reverse()
          .map(({ g, i }) => (
            <g key={i} className={classNames(cls.stair, { [cls.stairDone]: i < current, [cls.stairCurrent]: i === current })}>
              <path className={cls.stairRiser} d={g.left} />
              <path className={cls.stairSide} d={g.right} />
              <path className={cls.stairTread} d={g.top} />
              <path className={cls.stairInk} d={`${g.rim}${g.base}${g.edges}`} />
            </g>
          ))}
      </g>
    </svg>
  );
}

export function StepRail({ zones, index, onSelect }: StepRailProps) {
  const t = useTranslations('journey');
  const current = zones[index];

  return (
    <nav className={cls.rail} aria-label={t('rail.label')}>
      <Stairs count={zones.length} current={index} />
      <div className={cls.railBody}>
        <div className={cls.railNow} aria-live="polite">
          <span className={cls.railNum}>{String(index + 1).padStart(2, '0')}</span>
          <span className={cls.railName}>{t(`zones.${current.id}.short`)}</span>
        </div>
        <ol className={cls.railDots}>
          {zones.map((zone, i) => (
            <li key={zone.id}>
              <button
                type="button"
                className={classNames(cls.railDot, { [cls.railDotActive]: i === index, [cls.railDotDone]: i < index })}
                onClick={() => onSelect(i)}
                aria-current={i === index ? 'step' : undefined}
                aria-label={`${String(i + 1).padStart(2, '0')} · ${t(`zones.${zone.id}.short`)}`}
                title={t(`zones.${zone.id}.short`)}
              />
            </li>
          ))}
        </ol>
      </div>
      <div className={cls.railArrows}>
        <button type="button" className={cls.railArrow} onClick={() => onSelect(index - 1)} disabled={index === 0} aria-label={t('rail.prev')}>
          ←
        </button>
        <button
          type="button"
          className={cls.railArrow}
          onClick={() => onSelect(index + 1)}
          disabled={index === zones.length - 1}
          aria-label={t('rail.next')}
        >
          →
        </button>
        <span className={cls.railKeys}>{t('rail.keys')}</span>
      </div>
    </nav>
  );
}
