import { memo } from 'react';
import { IsoGroup, IsoLabel, IsoLine, Panel, Prism, type IsoTone } from '@/src/shared/ui/Iso';
import {
  FLOOR_H,
  FRAME,
  FRAME_FLOORS,
  FRAME_GRID,
  FRAME_TOP,
  FRAME_WALLED,
  SECTION,
  SECTION_COLS,
  SECTION_FLOORS,
  SECTION_TOP,
  SLAB_H,
} from '../../model/layout';
import cls from '../SiteScene.module.scss';

const COLUMN = 5;
const PARAPET = { x: SECTION.x + 30, y: SECTION.y + 30, w: 60, d: 50, h: 14 } as const;
const BAND = { bottom: 8, top: 6 } as const;

/** Колонны каркаса в порядке «художника»: дальние раньше */
const COLUMNS: readonly (readonly [number, number])[] = (() => {
  const points: [number, number][] = [];
  for (let i = 0; i < FRAME_GRID.x; i += 1) {
    for (let j = 0; j < FRAME_GRID.y; j += 1) {
      points.push([
        FRAME.x + ((FRAME.w - COLUMN) * i) / (FRAME_GRID.x - 1),
        FRAME.y + ((FRAME.d - COLUMN) * j) / (FRAME_GRID.y - 1),
      ]);
    }
  }
  return points.sort((a, b) => a[0] + a[1] - (b[0] + b[1]));
})();

/** Ленточное остекление этажа на обеих видимых гранях */
function WindowBands({ x, y, w, d, z }: { x: number; y: number; w: number; d: number; z: number }) {
  const z0 = z + BAND.bottom;
  const z1 = z + FLOOR_H - BAND.top;
  return (
    <>
      <Panel
        tone="glass"
        ink="hair"
        face="left"
        points={[
          [x + 8, y + d, z0],
          [x + w - 8, y + d, z0],
          [x + w - 8, y + d, z1],
          [x + 8, y + d, z1],
        ]}
      />
      <Panel
        tone="glass"
        ink="hair"
        face="right"
        points={[
          [x + w, y + d - 8, z0],
          [x + w, y + 8, z0],
          [x + w, y + 8, z1],
          [x + w, y + d - 8, z1],
        ]}
      />
    </>
  );
}

interface FrameProps {
  dim?: boolean;
  /**
   * Тон кромки каждого этажа (снизу вверх): статус захватки — план, в работе, принято, дефект.
   * Без значения — бумажная кромка.
   */
  floorTones?: readonly IsoTone[];
  label?: string;
}

/**
 * Возводимый корпус: нижние этажи со стенами и лентами окон, верхние — голый каркас
 * из колонн и перекрытий. Кромка перекрытия окрашивается статусом захватки.
 */
function FrameBase({ dim, floorTones, label }: FrameProps) {
  const floors = Array.from({ length: FRAME_FLOORS }, (_, i) => i);
  return (
    <IsoGroup dim={dim}>
      {floors.map((i) => {
        const z = i * FLOOR_H;
        const tone = floorTones?.[i] ?? 'paper';
        const walled = i < FRAME_WALLED;
        return (
          <g key={i}>
            {walled ? (
              <Prism x={FRAME.x} y={FRAME.y} z={z} w={FRAME.w} d={FRAME.d} h={FLOOR_H - SLAB_H} tone="paper">
                <WindowBands x={FRAME.x} y={FRAME.y} w={FRAME.w} d={FRAME.d} z={z} />
              </Prism>
            ) : (
              COLUMNS.map(([cx, cy]) => (
                <Prism key={`${cx}-${cy}`} x={cx} y={cy} z={z} w={COLUMN} d={COLUMN} h={FLOOR_H - SLAB_H} tone="paper" ink="hair" hatch={false} />
              ))
            )}
            {/* Статус захватки — цветом кромки; верх перекрытия остаётся нейтральным */}
            <Prism
              x={FRAME.x - 3}
              y={FRAME.y - 3}
              z={z + FLOOR_H - SLAB_H}
              w={FRAME.w + 6}
              d={FRAME.d + 6}
              h={SLAB_H}
              tone={tone}
              hatch={false}
              className={dim ? undefined : cls.slab}
            />
          </g>
        );
      })}
      {/* Выпуски арматуры над последним перекрытием */}
      {COLUMNS.filter((_, k) => k % 2 === 0).map(([cx, cy]) => (
        <IsoLine key={`r-${cx}-${cy}`} points={[[cx + 2, cy + 2, FRAME_TOP], [cx + 2, cy + 2, FRAME_TOP + 12]]} ink="hair" />
      ))}
      {label && (
        <IsoLabel at={[FRAME.x + 10, FRAME.y + FRAME.d + 3, 10]} face="left" size={9} fit={FRAME.w - 20}>
          {label}
        </IsoLabel>
      )}
    </IsoGroup>
  );
}

export const Frame = memo(FrameBase);

/** Ячейка шахматки на фасаде готовой секции: колонка и этаж */
export function sectionCell(col: number, floor: number) {
  const cellW = (SECTION.w - 20) / SECTION_COLS;
  const x0 = SECTION.x + 10 + col * cellW + 3;
  const x1 = x0 + cellW - 6;
  const z0 = floor * FLOOR_H + 6;
  const z1 = z0 + FLOOR_H - 12;
  return { x0, x1, z0, z1, y: SECTION.y + SECTION.d, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2 };
}

interface SectionProps {
  dim?: boolean;
  /** Тон окна-ячейки [этаж][колонка]; без значения — стекло */
  cells?: readonly (readonly IsoTone[])[];
  label?: string;
}

/**
 * Готовая секция. Фасад — шахматка: каждое окно-ячейка = помещение,
 * цвет ячейки = статус готовности к передаче.
 */
function SectionBase({ dim, cells, label }: SectionProps) {
  const floors = Array.from({ length: SECTION_FLOORS }, (_, i) => i);
  const cols = Array.from({ length: SECTION_COLS }, (_, i) => i);
  return (
    <IsoGroup dim={dim}>
      <Prism x={SECTION.x} y={SECTION.y} w={SECTION.w} d={SECTION.d} h={SECTION_TOP} tone="paper">
        {floors.map((f) =>
          cols.map((c) => {
            const cell = sectionCell(c, f);
            return (
              <Panel
                key={`${f}-${c}`}
                tone={cells?.[f]?.[c] ?? 'glass'}
                ink="hair"
                face="left"
                points={[
                  [cell.x0, cell.y, cell.z0],
                  [cell.x1, cell.y, cell.z0],
                  [cell.x1, cell.y, cell.z1],
                  [cell.x0, cell.y, cell.z1],
                ]}
              />
            );
          }),
        )}
        {/* Правый фасад — ленты окон без статусов */}
        {floors.map((f) => (
          <Panel
            key={`r-${f}`}
            tone="glass"
            ink="hair"
            face="right"
            points={[
              [SECTION.x + SECTION.w, SECTION.y + SECTION.d - 12, f * FLOOR_H + 7],
              [SECTION.x + SECTION.w, SECTION.y + 12, f * FLOOR_H + 7],
              [SECTION.x + SECTION.w, SECTION.y + 12, f * FLOOR_H + FLOOR_H - 7],
              [SECTION.x + SECTION.w, SECTION.y + SECTION.d - 12, f * FLOOR_H + FLOOR_H - 7],
            ]}
          />
        ))}
      </Prism>
      {/* Парапет кровли */}
      <Prism {...PARAPET} z={SECTION_TOP} tone="paper" ink="hair" />
      {label && (
        // На фасаде парапета: на вертикальной грани буквы прямые, на кровле они сплющивались
        <IsoLabel at={[PARAPET.x + 5, PARAPET.y + PARAPET.d, SECTION_TOP + 4]} face="left" size={8} fit={PARAPET.w - 10}>
          {label}
        </IsoLabel>
      )}
    </IsoGroup>
  );
}

export const Section = memo(SectionBase);
