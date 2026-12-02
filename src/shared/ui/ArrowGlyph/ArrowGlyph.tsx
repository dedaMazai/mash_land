import { classNames } from '@/src/shared/lib/classNames/classNames';
import cls from './ArrowGlyph.module.scss';

export type ArrowDirection = 'next' | 'prev' | 'down';

const GLYPH: Record<ArrowDirection, string> = {
  next: '→',
  prev: '←',
  down: '↓',
};

interface ArrowGlyphProps {
  dir?: ArrowDirection;
  className?: string;
}

/**
 * Стрелка в ссылке или кнопке. При наведении на ближайшую ссылку/кнопку
 * «тянется» по направлению: смещается и сжимается с мягкой пружиной, при уходе возвращается.
 */
export function ArrowGlyph({ dir = 'next', className }: ArrowGlyphProps) {
  return (
    <span className={classNames(cls.arrow, {}, [cls[dir], className])} aria-hidden="true">
      {GLYPH[dir]}
    </span>
  );
}
