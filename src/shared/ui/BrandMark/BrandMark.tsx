import { classNames } from '@/src/shared/lib/classNames/classNames';
import mark from '@/src/shared/assets/brand/mark.json';
import cls from './BrandMark.module.scss';

const [VX, VY, VW, VH] = mark.viewBox;

interface BrandMarkProps {
  /** Текстовая часть логотипа; без неё — только знак */
  name?: string;
  className?: string;
}

/** «Код открытия» → «Код» / «открытия»: в фирменном логотипе название в две строки */
function splitName(name: string): [string, string] | [string] {
  const index = name.indexOf(' ');
  return index > 0 ? [name.slice(0, index), name.slice(index + 1)] : [name];
}

/**
 * Логотип «Код открытия» по фирменному образцу: одноцветный знак (полукруг, дуга и точка)
 * цветом текста и название в две строки справа. Плашка со знаком осталась только в фавиконке.
 */
export function BrandMark({ name, className }: BrandMarkProps) {
  return (
    <span className={classNames(cls.BrandMark, className)}>
      <svg className={cls.mark} viewBox={`${VX} ${VY} ${VW} ${VH}`} aria-hidden="true">
        <path d={mark.outer} />
        <path d={mark.inner} />
      </svg>
      {name && (
        <span className={cls.name}>
          {splitName(name).map((line) => (
            <span key={line} className={cls.line}>
              {line}
            </span>
          ))}
        </span>
      )}
    </span>
  );
}
