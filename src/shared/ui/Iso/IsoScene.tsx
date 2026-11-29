import type { ReactNode, Ref } from 'react';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import { ISO_CX, ISO_SY, round2, viewBoxToString, type ViewBox } from '@/src/shared/lib/iso';
import cls from './Iso.module.scss';

/** Шаг точечной сетки пола в мировых единицах */
export const FLOOR_GRID = 20;

const HATCH_SIZE = 5;
const DOT_R = 0.9;

export interface IsoSceneProps {
  viewBox: ViewBox;
  label: string;
  svgRef?: Ref<SVGSVGElement>;
  /** Экранная область пола (с запасом под любые ракурсы камеры) */
  floor?: ViewBox;
  className?: string;
  children: ReactNode;
}

/**
 * Корневой SVG сцены: общие паттерны (штриховка, точечная сетка пола).
 * viewBox задаётся снаружи (камера) и дальше меняется напрямую через ref.
 */
export function IsoScene({ viewBox, label, svgRef, floor, className, children }: IsoSceneProps) {
  // Ячейка решётки проекции: точки мира (i·g, j·g) образуют прямоугольный паттерн
  const cellW = round2(FLOOR_GRID * ISO_CX * 2);
  const cellH = round2(FLOOR_GRID * ISO_SY * 2);

  return (
    <svg
      ref={svgRef}
      className={classNames(cls.scene, className)}
      viewBox={viewBoxToString(viewBox)}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={label}
    >
      <defs>
        <pattern id="ko-hatch" width={HATCH_SIZE} height={HATCH_SIZE} patternUnits="userSpaceOnUse" patternTransform="rotate(-50)">
          <line className={cls.hatchLine} x1={0} y1={0} x2={0} y2={HATCH_SIZE} />
        </pattern>
        <pattern id="ko-dots" width={cellW} height={cellH} patternUnits="userSpaceOnUse">
          <circle className={cls.dot} cx={0} cy={0} r={DOT_R} />
          <circle className={cls.dot} cx={cellW} cy={0} r={DOT_R} />
          <circle className={cls.dot} cx={0} cy={cellH} r={DOT_R} />
          <circle className={cls.dot} cx={cellW} cy={cellH} r={DOT_R} />
          <circle className={cls.dot} cx={round2(cellW / 2)} cy={round2(cellH / 2)} r={DOT_R} />
        </pattern>
      </defs>
      {floor && (
        <g aria-hidden="true">
          <rect className={cls.floor} x={floor.x} y={floor.y} width={floor.w} height={floor.h} />
          <rect className={cls.floorDots} x={floor.x} y={floor.y} width={floor.w} height={floor.h} />
        </g>
      )}
      {children}
    </svg>
  );
}
