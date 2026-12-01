import { FC } from 'react';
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
// Лёгкий «разброс» листов, чтобы стопка не выглядела монолитом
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

/**
 * DocStack — изометрическая стопка документов в стилистике карты аэропорта:
 * те же грани, тушь и янтарная закладка. Чисто декоративная, без анимации
 */
export const DocStack: FC<DocStackProps> = ({ count }) => {
  const sheets = Math.max(1, Math.min(count, MAX_SHEETS));
  const topZ = (sheets - 1) * STEP + SHEET_H;
  const [tx, ty] = JITTER[(sheets - 1) % JITTER.length];

  return (
    <svg className={cls.stack} viewBox="-175 -75 320 215" aria-hidden="true" focusable="false">
      <Plate x={-14} y={-14} w={SHEET_W + 34} d={SHEET_D + 34} r={10} tone="ghost" ink="hair" dashed />
      {Array.from({ length: sheets }, (_, index) => {
        const [jx, jy] = JITTER[index % JITTER.length];
        const isTop = index === sheets - 1;
        return (
          <Prism
            key={index}
            x={jx}
            y={jy}
            z={index * STEP}
            w={SHEET_W}
            d={SHEET_D}
            h={SHEET_H}
            r={3}
            ink={isTop ? 'normal' : 'hair'}
            hatch={false}
          />
        );
      })}

      {/* Строки текста на верхнем листе */}
      {LINE_LENGTHS.map((length, index) => {
        const y = ty + LINE_INSET + 22 + index * LINE_GAP;
        return (
          <IsoLine
            key={index}
            points={[
              [tx + LINE_INSET, y, topZ],
              [tx + LINE_INSET + (SHEET_W - LINE_INSET * 2) * length, y, topZ],
            ]}
            ink="hair"
          />
        );
      })}

      {/* Заголовок листа и янтарная закладка */}
      <Plate x={tx + LINE_INSET} y={ty + LINE_INSET - 6} z={topZ} w={52} d={12} r={2} tone="ink" ink="none" />
      <Prism x={tx + SHEET_W - 30} y={ty - 10} z={topZ - SHEET_H} w={16} d={34} h={SHEET_H + 1} r={2} tone="signal" hatch={false} />
    </svg>
  );
};
