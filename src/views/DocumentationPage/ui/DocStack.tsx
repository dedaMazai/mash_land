'use client';

import { FC, useEffect, useState, type CSSProperties } from 'react';
import { round2 } from '@/src/shared/lib/iso';
import { IsoLine, Plate, Prism } from '@/src/shared/ui/Iso';
import cls from '../Documentation.module.scss';

interface DocStackProps {
  /** Сколько листов в стопке — по числу документов системы */
  count: number;
}

const SHEET_W = 120;
const SHEET_D = 160;
const SHEET_H = 3;
const STEP = 7;
const MAX_SHEETS = 7;
// Лёгкий «разброс» листов под верхним, чтобы стопка не выглядела монолитом
const JITTER: readonly (readonly [number, number])[] = [
  [0, 0],
  [5, -3],
  [-2, 4],
  [6, 2],
  [-4, -2],
  [3, 5],
  [0, 0],
];
const LINE_INSET = 18;
const LINE_GAP = 16;
const LINE_LENGTHS = [0.8, 0.62, 0.74, 0.5, 0.68];

const clampSheets = (count: number) => Math.max(1, Math.min(count, MAX_SHEETS));

/**
 * Сколько листов показывала стопка на прошлой странице документации. Страницы систем —
 * отдельные маршруты, и стопка при переходе монтируется заново; по этому значению
 * она начинает с прежней высоты и плавно доходит до новой, а не «перескакивает».
 */
let lastShown: number | null = null;

/** Прокрутка «доехала» до шапки — можно менять высоту стопки */
const SCROLL_SETTLED_PX = 2;
/** Дольше прокрутку не ждём (её мог прервать пользователь) */
const SCROLL_WAIT_MS = 1200;

/** Подъём над столом в экранных px: в изометрии высота z — чисто вертикальный сдвиг */
const lift = (z: number) => ({ '--lift': `${round2(-z)}px` }) as CSSProperties;

/**
 * DocStack — изометрическая стопка документов в стилистике схемы стройплощадки:
 * те же грани, тушь и янтарная закладка.
 *
 * Верхний лист с текстом и закладкой — «крышка»: при смене системы он плавно
 * поднимается или опускается на новую высоту, а листы под ним выдвигаются из-под него
 * или собираются под него. Листы рисуются на столе и поднимаются CSS-переносом.
 */
export const DocStack: FC<DocStackProps> = ({ count }) => {
  const target = clampSheets(count);
  const [shown, setShown] = useState(() => lastShown ?? target);

  useEffect(() => {
    lastShown = target;
    if (shown === target) return undefined;
    // При смене системы страница плавно едет наверх (DocSwitchLink): стопка ждёт, пока прокрутка
    // дойдёт до шапки, иначе смена высоты прошла бы за краем экрана. Проверка — по кадрам,
    // без событий: `scrollend` есть не во всех браузерах. Если прокрутки нет, ждать нечего.
    const started = performance.now();
    let frame = 0;
    const settled = () => window.scrollY <= SCROLL_SETTLED_PX || performance.now() - started > SCROLL_WAIT_MS;
    const wait = () => {
      frame = requestAnimationFrame(() => {
        // Кадр с прежней высотой уже нарисован — следующий ставит новую: переход виден, а не схлопывается
        if (settled()) frame = requestAnimationFrame(() => setShown(target));
        else wait();
      });
    };
    wait();
    return () => cancelAnimationFrame(frame);
  }, [target, shown]);

  const lidZ = (shown - 1) * STEP;

  return (
    <svg className={cls.stack} viewBox="-175 -75 320 215" aria-hidden="true" focusable="false">
      <Plate x={-14} y={-14} w={SHEET_W + 34} d={SHEET_D + 34} r={10} tone="ghost" ink="hair" dashed />

      {/* Листы под крышкой: лишние спрятаны под ней и прозрачны */}
      {Array.from({ length: MAX_SHEETS - 1 }, (_, index) => {
        const [jx, jy] = JITTER[index % JITTER.length];
        const inStack = index < shown - 1;
        return (
          <g key={index} className={cls.sheet} data-hidden={!inStack || undefined} style={lift(inStack ? index * STEP : lidZ)}>
            <Prism x={jx} y={jy} w={SHEET_W} d={SHEET_D} h={SHEET_H} r={3} ink="hair" hatch={false} />
          </g>
        );
      })}

      {/* Крышка: верхний лист со строками текста, заголовком и янтарной закладкой */}
      <g className={cls.sheet} style={lift(lidZ)}>
        <Prism x={0} y={0} w={SHEET_W} d={SHEET_D} h={SHEET_H} r={3} ink="normal" hatch={false} />
        {LINE_LENGTHS.map((length, index) => {
          const y = LINE_INSET + 22 + index * LINE_GAP;
          return (
            <IsoLine
              key={index}
              points={[
                [LINE_INSET, y, SHEET_H],
                [LINE_INSET + (SHEET_W - LINE_INSET * 2) * length, y, SHEET_H],
              ]}
              ink="hair"
            />
          );
        })}
        <Plate x={LINE_INSET} y={LINE_INSET - 6} z={SHEET_H} w={52} d={12} r={2} tone="ink" ink="none" />
        <Prism x={SHEET_W - 30} y={-10} z={0} w={16} d={34} h={SHEET_H + 1} r={2} tone="signal" hatch={false} />
      </g>
    </svg>
  );
};
