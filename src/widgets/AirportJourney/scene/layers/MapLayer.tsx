'use client';

import { useRef, type CSSProperties, type KeyboardEvent } from 'react';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import { useFitText } from '@/src/shared/lib/hooks';
import { prism, project, round2 } from '@/src/shared/lib/iso';
import { PRODUCTS, type Product, type ProductId } from '../../model/zones';
import { Layer } from './common';
import cls from '../AirportScene.module.scss';

interface MapLayerProps {
  active: boolean;
  hovered: ProductId | null;
  names: Record<ProductId, string>;
  ariaOpen: string;
  onHover: (id: ProductId | null) => void;
  onSelect: (id: ProductId) => void;
}

const PIN_R = 17;
const LABEL_H = 30;
const LABEL_PAD = 10;
/** Оценка ширины символа до замера (с запасом под кириллицу) */
const CHAR_W = 8.4;
/** Невидимая зона касания вокруг кружка: на телефоне метка ~24px, палец промахивается */
const PIN_HIT_R = 26;

/**
 * Карта кликов: под каждым отделением — прозрачная область клика с подсветкой
 * при наведении, над ним — метка с номером и названием (постоянного экранного размера).
 */
export function MapLayer({ active, hovered, names, ariaOpen, onHover, onSelect }: MapLayerProps) {
  const hoveredIndex = hovered ? PRODUCTS.findIndex((p) => p.id === hovered) : -1;
  const onKey = (event: KeyboardEvent<SVGGElement>, id: ProductId) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect(id);
    }
  };

  return (
    <Layer active={active}>
      {/* Области клика и подсветка зданий */}
      {PRODUCTS.map((product) => {
        const g = prism({ ...product.hotspot, h: product.hotspot.h ?? 0, r: 4 });
        const isHover = hovered === product.id;
        return (
          <g
            key={product.id}
            className={classNames(cls.hotspot, { [cls.hotspotOn]: isHover })}
            onPointerEnter={() => onHover(product.id)}
            onPointerLeave={() => onHover(null)}
            onClick={() => onSelect(product.id)}
            aria-hidden="true"
          >
            <path className={cls.hotspotArea} d={`${g.silhouette}${g.top}`} />
            <path className={cls.hotspotRim} d={`${g.rim}${g.base}${g.edges}`} />
          </g>
        );
      })}

      {/* Метки в постоянном порядке: перестановка узлов между pointerdown и pointerup «съедала» бы клик */}
      {PRODUCTS.map((product, index) => (
        <g
          key={product.id}
          className={classNames(cls.pin, { [cls.pinOn]: hovered === product.id })}
          style={pinOrigin(product)}
          role="button"
          tabIndex={active ? 0 : -1}
          aria-label={`${ariaOpen}: ${names[product.id]}`}
          onPointerEnter={() => onHover(product.id)}
          onPointerLeave={() => onHover(null)}
          onFocus={() => onHover(product.id)}
          onBlur={() => onHover(null)}
          onClick={() => onSelect(product.id)}
          onKeyDown={(event) => onKey(event, product.id)}
        >
          <PinGraphic product={product} index={index} name={names[product.id]} />
        </g>
      ))}

      {/* Наведённая метка поверх соседних — копия без обработки событий.
          key по метке: при каждом наведении копия монтируется заново и «вспухает» (pinPop) */}
      {hoveredIndex >= 0 && (
        <g
          key={PRODUCTS[hoveredIndex].id}
          className={classNames(cls.pin, cls.pinOn, cls.pinGhost)}
          style={pinOrigin(PRODUCTS[hoveredIndex])}
          aria-hidden="true"
        >
          <PinGraphic product={PRODUCTS[hoveredIndex]} index={hoveredIndex} name={names[PRODUCTS[hoveredIndex].id]} />
        </g>
      )}
    </Layer>
  );
}

const pinOrigin = (product: Product): CSSProperties => {
  const [px, py] = project(product.pin[0], product.pin[1], product.pin[2]);
  return { '--ox': `${round2(px)}px`, '--oy': `${round2(py)}px` } as CSSProperties;
};

interface PinGraphicProps {
  product: Product;
  index: number;
  name: string;
}

/** Метка: кружок с номером, ножка и плашка с названием (видна при наведении) */
function PinGraphic({ product, index, name }: PinGraphicProps) {
  const [px, py] = project(product.pin[0], product.pin[1], product.pin[2]);
  const labelW = name.length * CHAR_W + LABEL_PAD * 2;
  const textX = px + PIN_R * 1.4 + LABEL_PAD / 2;
  const labelX = px + PIN_R * 0.4;
  const nameRef = useRef<SVGTextElement>(null);
  const labelRef = useRef<SVGRectElement>(null);

  // Плашка заканчивается ровно в LABEL_PAD после текста — без «упора» на длинных названиях
  useFitText(
    nameRef,
    (length) => labelRef.current?.setAttribute('width', String(round2(textX + length + LABEL_PAD - labelX))),
    [name, px],
  );

  return (
    <>
      <circle className={cls.pinHit} cx={round2(px)} cy={round2(py)} r={PIN_HIT_R} />
      <line className={cls.pinStem} x1={round2(px)} y1={round2(py)} x2={round2(px)} y2={round2(py + PIN_R * 1.6)} />
      <rect
        ref={labelRef}
        className={cls.pinLabel}
        x={round2(labelX)}
        y={round2(py - LABEL_H / 2)}
        width={round2(labelW + PIN_R)}
        height={LABEL_H}
        rx={LABEL_H / 2}
      />
      <text ref={nameRef} className={cls.pinName} x={round2(textX)} y={round2(py + 4.5)}>
        {name}
      </text>
      <circle className={cls.pinDot} cx={round2(px)} cy={round2(py)} r={PIN_R} />
      <text className={cls.pinNum} x={round2(px)} y={round2(py + 4.5)} textAnchor="middle">
        {String(index + 1).padStart(2, '0')}
      </text>
    </>
  );
}
