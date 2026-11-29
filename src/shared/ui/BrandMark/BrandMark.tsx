import { classNames } from '@/src/shared/lib/classNames/classNames';
import mark from '@/src/shared/assets/brand/mark.json';
import cls from './BrandMark.module.scss';

const [VX, VY, VW, VH] = mark.viewBox;
/** Поле вокруг знака внутри плашки — как в фавиконке */
const PAD = VH * 0.34;

interface BrandMarkProps {
  /** Текстовая часть логотипа; без неё — только знак */
  name?: string;
  className?: string;
}

/**
 * Логотип «Код открытия»: фирменный знак (две полукруглые формы с вырезом)
 * на графитовой плашке в палитре Шереметьево — тот же, что в фавиконке.
 */
export function BrandMark({ name, className }: BrandMarkProps) {
  const size = VH + PAD * 2;
  const offsetX = VX - (size - VW) / 2;
  return (
    <span className={classNames(cls.BrandMark, className)}>
      <svg className={cls.mark} viewBox={`${offsetX} ${VY - PAD} ${size} ${size}`} aria-hidden="true">
        <rect className={cls.tile} x={offsetX} y={VY - PAD} width={size} height={size} rx={size * 0.24} />
        <path className={cls.outer} d={mark.outer} />
        <path className={cls.inner} d={mark.inner} />
      </svg>
      {name && <span className={cls.name}>{name}</span>}
    </span>
  );
}
