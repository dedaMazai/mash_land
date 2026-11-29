import { classNames } from '@/src/shared/lib/classNames/classNames';
import { prism, round2 } from '@/src/shared/lib/iso';
import cls from './BrandMark.module.scss';

const CUBE = 12;
const LID_H = 4;

const body = prism({ x: 0, y: 0, z: 0, w: CUBE, d: CUBE, h: CUBE, r: 1.5 });
// «Открытая» крышка: приподнятая и сдвинутая плашка — знак «открытия»
const lid = prism({ x: 2, y: -3, z: CUBE + 5, w: CUBE, d: CUBE, h: LID_H - 2, r: 1.5 });

const VIEW_X = round2(-CUBE * 0.906 - 4);
const VIEW_Y = round2(-(CUBE + 5 + LID_H) - 6);
const VIEW_W = round2(CUBE * 0.906 * 2 + 10);
const VIEW_H = round2(CUBE * 0.4226 * 2 + CUBE + 5 + LID_H + 10);

interface BrandMarkProps {
  /** Текстовая часть логотипа; без неё — только знак */
  name?: string;
  className?: string;
}

/** Логотип «Код открытия»: изометрический куб с приоткрытой крышкой */
export function BrandMark({ name, className }: BrandMarkProps) {
  return (
    <span className={classNames(cls.BrandMark, className)}>
      <svg className={cls.mark} viewBox={`${VIEW_X} ${VIEW_Y} ${VIEW_W} ${VIEW_H}`} aria-hidden="true">
        <path className={cls.right} d={body.right} />
        <path className={cls.left} d={body.left} />
        <path className={cls.top} d={body.top} />
        <path className={cls.ink} d={`${body.rim}${body.base}${body.edges}`} />
        <path className={cls.lidSide} d={lid.right} />
        <path className={cls.lidSide} d={lid.left} />
        <path className={cls.lidTop} d={lid.top} />
        <path className={cls.ink} d={`${lid.rim}${lid.base}${lid.edges}`} />
      </svg>
      {name && <span className={cls.name}>{name}</span>}
    </span>
  );
}
