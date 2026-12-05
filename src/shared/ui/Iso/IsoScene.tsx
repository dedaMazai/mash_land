import type { ReactNode, Ref } from 'react';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import { viewBoxToString, type ViewBox } from '@/src/shared/lib/iso';
import cls from './Iso.module.scss';

const HATCH_SIZE = 5;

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
 * Корневой SVG сцены: общий паттерн штриховки и однотонный пол
 * (точечная сетка убрана — она рябила при движении камеры).
 * viewBox задаётся снаружи (камера) и дальше меняется напрямую через ref.
 */
export function IsoScene({ viewBox, label, svgRef, floor, className, children }: IsoSceneProps) {
  return (
    <svg
      ref={svgRef}
      className={classNames(cls.scene, className)}
      viewBox={viewBoxToString(viewBox)}
      preserveAspectRatio="xMidYMid meet"
      role="group"
      aria-label={label}
    >
      <defs>
        <pattern id="pdp-hatch" width={HATCH_SIZE} height={HATCH_SIZE} patternUnits="userSpaceOnUse" patternTransform="rotate(-50)">
          <line className={cls.hatchLine} x1={0} y1={0} x2={0} y2={HATCH_SIZE} />
        </pattern>
      </defs>
      {floor && (
        <g aria-hidden="true">
          <rect className={cls.floor} x={floor.x} y={floor.y} width={floor.w} height={floor.h} />
        </g>
      )}
      {children}
    </svg>
  );
}
