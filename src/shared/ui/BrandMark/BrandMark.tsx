import { classNames } from '@/src/shared/lib/classNames/classNames';
import mark from '@/src/shared/assets/brand/mark.json';
import cls from './BrandMark.module.scss';

const [VX, VY, VW, VH] = mark.viewBox;

interface BrandMarkProps {
  /** Полное название — подпись справа от вордмарка; без него только «PDP» */
  name?: string;
  className?: string;
}

/**
 * Логотип PDP: вордмарк из продукта цветом текста (белый в тёмной теме, чёрный в светлой),
 * как в шапке gopdp.ru. Название — мелкой подписью через тонкий разделитель.
 */
export function BrandMark({ name, className }: BrandMarkProps) {
  return (
    <span className={classNames(cls.BrandMark, className)}>
      <svg className={cls.mark} viewBox={`${VX} ${VY} ${VW} ${VH}`} aria-hidden="true">
        {mark.letters.map((d) => (
          <path key={d.slice(0, 16)} d={d} />
        ))}
      </svg>
      {name && <span className={cls.name}>{name}</span>}
    </span>
  );
}
