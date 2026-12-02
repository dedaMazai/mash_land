import type { ReactNode } from 'react';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import { Beacon, IsoGroup, IsoLabel, IsoLine, Plate, Prism, Wall } from '@/src/shared/ui/Iso';
import {
  HANGAR,
  HUB,
  OFFICE,
  OFFICE_FLOORS,
  OFFICE_FLOOR_H,
  OFFICE_ROOF_H,
  OFFICE_UNIT,
  STANDS,
  STAND_NOSE_Y,
  TERMINAL,
  TERMINAL_ROOF_H,
  TOWER,
} from '../../model/layout';
import cls from '../AirportScene.module.scss';

const MULLION_STEP = 24;
/** Радиус ствола КДП: плоская передняя грань шириной w − 2r под подпись */
const TOWER_R = 6;
const TOWER_BASE_H = 10;
/** Лента остекления этажа бэк-офиса */
const BAND_INSET = 6;
const BAND_H = 12;

function mullions(x0: number, x1: number, y: number, z0: number, z1: number) {
  const lines: number[] = [];
  for (let x = x0 + MULLION_STEP; x < x1; x += MULLION_STEP) lines.push(x);
  return lines.map((x) => (
    <IsoLine
      key={x}
      ink="hair"
      points={[
        [x, y, z0],
        [x, y, z1],
      ]}
    />
  ));
}

// ===================
// Дата-хаб / ситуационный центр (AODB)
// ===================

export function Hub({ dim, label }: { dim: boolean; label: string }) {
  const { x, y, w, d, h } = HUB;
  return (
    <IsoGroup dim={dim}>
      <Prism x={x} y={y} w={w} d={d} h={h} r={4} tone="brand" />
      <Wall from={[x + 8, y + d]} to={[x + w - 8, y + d]} z={14} h={14} tone="glass" ink="hair" />
      {/* Подпись внутри стеклянной ленты: базовая линия чуть ниже её середины */}
      <IsoLabel at={[x + 16, y + d, 18]} face="left" size={7} surface="glass">
        {label}
      </IsoLabel>
      {/* Оборудование на кровле */}
      <Prism x={x + 14} y={y + 16} w={24} d={18} z={h} h={10} r={2} tone="paper" ink="hair" />
      <Prism x={x + 46} y={y + 16} w={24} d={18} z={h} h={10} r={2} tone="paper" ink="hair" />
      <Prism x={x + 14} y={y + 50} w={56} d={14} z={h} h={6} r={2} tone="navy" ink="hair" hatch={false} />
      <IsoLine
        ink="normal"
        points={[
          [x + 90, y + 30, h],
          [x + 90, y + 30, h + 34],
        ]}
      />
      <Beacon at={[x + 90, y + 30, h + 34]} tone="signal" period={1.4} />
    </IsoGroup>
  );
}

// ===================
// Терминал: стены, «срез» интерьера, кровля
// ===================

interface TerminalProps {
  dim: boolean;
  /** Кровля приподнята — разнесённый вид для зоны информирования */
  roofLifted: boolean;
  /** Слой интерьера, рисуется между стенами и кровлей */
  interior?: ReactNode;
  /** Надпись на кровле и подпись выходов над остеклением */
  name: string;
  gates: string;
}

export function Terminal({ dim, roofLifted, interior, name, gates }: TerminalProps) {
  const { x, y, w, d, h } = TERMINAL;
  const glassZ0 = 8;
  const glassZ1 = 34;
  return (
    <IsoGroup dim={dim}>
      <Prism x={x} y={y} w={w} d={d} h={h} r={3} />
      <Wall from={[x + 12, y + d]} to={[x + w - 12, y + d]} z={glassZ0} h={glassZ1 - glassZ0} tone="glass" ink="hair" />
      {mullions(x + 12, x + w - 12, y + d, glassZ0, glassZ1)}
      <Wall from={[x + w, y + d - 10]} to={[x + w, y + 10]} z={glassZ0} h={glassZ1 - glassZ0} tone="glass" face="right" ink="hair" />
      <IsoLabel at={[x + 18, y + d, glassZ1 + 3]} face="left" size={6}>
        {gates}
      </IsoLabel>

      {interior}

      <g className={classNames(cls.roof, { [cls.roofLifted]: roofLifted })}>
        <Prism x={x - 6} y={y - 6} w={w + 12} d={d + 12} z={h} h={TERMINAL_ROOF_H} r={4} />
        {[0, 1, 2, 3, 4].map((i) => (
          <Plate key={i} x={x + 40 + i * 110} y={y + 30} z={h + TERMINAL_ROOF_H} w={70} d={60} r={3} tone="glass" ink="hair" />
        ))}
        <IsoLabel at={[x + 30, y + d - 4, h + TERMINAL_ROOF_H]} face="top" size={16}>
          {name}
        </IsoLabel>
      </g>
    </IsoGroup>
  );
}

// ===================
// Телетрапы
// ===================

const BRIDGE = { offset: -26, width: 9, z: 11, h: 8, cabDepth: 12 } as const;

export function JetBridges({ dim }: { dim: boolean }) {
  const y0 = TERMINAL.y + TERMINAL.d;
  return (
    <IsoGroup dim={dim}>
      {STANDS.map((sx) => {
        const bx = sx + BRIDGE.offset;
        const length = STAND_NOSE_Y - y0 - 4;
        return (
          <g key={sx}>
            <Prism x={bx + 2} y={y0 + length - 10} w={4} d={4} h={BRIDGE.z} tone="paper" ink="hair" hatch={false} />
            <Prism x={bx} y={y0} w={BRIDGE.width} d={length} z={BRIDGE.z} h={BRIDGE.h} r={1} />
            <Prism x={bx} y={y0 + length} w={BRIDGE.width + 12} d={BRIDGE.cabDepth} z={BRIDGE.z - 1} h={BRIDGE.h + 2} r={2} tone="brand" ink="hair" />
          </g>
        );
      })}
    </IsoGroup>
  );
}

// ===================
// КДП (диспетчерская вышка)
// ===================

export function Tower({ dim, label }: { dim: boolean; label: string }) {
  const { x, y, w, d, h, cabH } = TOWER;
  const cx = x + w / 2;
  const cy = y + d / 2;
  // Скругления концентричны стволу: каждый ярус на `inset` шире — радиус на столько же больше.
  // У ствола оставлена плоская передняя грань, чтобы подпись лежала на ней, а не «висела» на изгибе.
  const ring = (inset: number) => ({ x: x - inset, y: y - inset, w: w + inset * 2, d: d + inset * 2, r: TOWER_R + inset });
  return (
    <IsoGroup dim={dim}>
      {/* Ствол стоит на основании, а не начинается с земли: иначе он перекрывает переднюю грань плиты */}
      <Prism {...ring(8)} h={TOWER_BASE_H} />
      <Prism x={x} y={y} w={w} d={d} z={TOWER_BASE_H} h={h - TOWER_BASE_H} r={TOWER_R} />
      <Prism {...ring(10)} z={h} h={4} tone="paper" />
      <Prism {...ring(8)} z={h + 4} h={cabH} tone="glass" />
      {/* Светлая кровля: на тёмной плите терялись антенна и маяк */}
      <Prism {...ring(12)} z={h + 4 + cabH} h={4} tone="paper" />
      <IsoLine
        points={[
          [cx, cy, h + 8 + cabH],
          [cx, cy, h + 36 + cabH],
        ]}
      />
      <Beacon at={[cx, cy, h + 36 + cabH]} tone="signal" period={1.2} />
      <IsoLabel at={[cx, y + d, 26]} face="left" size={7} anchor="middle">
        {label}
      </IsoLabel>
    </IsoGroup>
  );
}

// ===================
// Ангар
// ===================

export function Hangar({ dim, label }: { dim: boolean; label: string }) {
  const { x, y, w, d, h } = HANGAR;
  return (
    <IsoGroup dim={dim}>
      <Prism x={x} y={y} w={w} d={d} h={h} r={3} />
      <Prism x={x + 8} y={y + 8} w={w - 16} d={d - 16} z={h} h={7} r={10} />
      <Prism x={x + 24} y={y + 24} w={w - 48} d={d - 48} z={h + 7} h={5} r={14} />
      <Wall from={[x + 16, y + d]} to={[x + w - 16, y + d]} z={0} h={36} tone="asphalt" ink="hair" />
      {[1, 2, 3, 4].map((i) => (
        <IsoLine
          key={i}
          ink="hair"
          points={[
            [x + 16 + ((w - 32) / 5) * i, y + d, 0],
            [x + 16 + ((w - 32) / 5) * i, y + d, 36],
          ]}
        />
      ))}
      {/* Подпись в полосе между воротами (36) и карнизом (46): базовая линия с запасом снизу */}
      <IsoLabel at={[x + 20, y + d, 38.5]} face="left" size={7}>
        {label}
      </IsoLabel>
    </IsoGroup>
  );
}

// ===================
// Административный корпус (бэк-офис: 1С, SAP, Lotus, MS Project)
// ===================

interface OfficeProps {
  dim: boolean;
  /** Подписи этажей снизу вверх */
  floors: readonly string[];
  /** Индекс подсвеченного этажа (−1 — нет) */
  litFloor: number;
}

export function Office({ dim, floors, litFloor }: OfficeProps) {
  const { x, y, w, d } = OFFICE;
  const top = OFFICE_FLOORS * OFFICE_FLOOR_H;
  return (
    <IsoGroup dim={dim}>
      {Array.from({ length: OFFICE_FLOORS }, (_, i) => {
        const z = i * OFFICE_FLOOR_H;
        const lit = i === litFloor;
        const bandZ = z + BAND_INSET;
        return (
          <g key={i}>
            <Prism x={x} y={y} w={w} d={d} z={z} h={OFFICE_FLOOR_H} r={2} ink="hair" />
            <Wall from={[x + 6, y + d]} to={[x + w - 6, y + d]} z={bandZ} h={BAND_H} tone={lit ? 'lit' : 'glass'} ink="hair" />
            <Wall from={[x + w, y + d - 6]} to={[x + w, y + 6]} z={bandZ} h={BAND_H} tone={lit ? 'lit' : 'glass'} face="right" ink="hair" />
            {floors[i] && (
              // Подпись по центру своей ленты: базовая линия на трети высоты ленты
              <IsoLabel at={[x + 12, y + d, bandZ + BAND_H * 0.3]} face="left" size={7} surface="glass">
                {floors[i]}
              </IsoLabel>
            )}
          </g>
        );
      })}
      {/* Лёгкая кровля вместо тяжёлой плиты; блок оборудования — по центру, под меткой */}
      <Prism x={x - 2} y={y - 2} w={w + 4} d={d + 4} z={top} h={OFFICE_ROOF_H} r={3} />
      <Prism
        x={x + (w - OFFICE_UNIT.w) / 2}
        y={y + (d - OFFICE_UNIT.d) / 2}
        w={OFFICE_UNIT.w}
        d={OFFICE_UNIT.d}
        z={top + OFFICE_ROOF_H}
        h={OFFICE_UNIT.h}
        r={2}
        ink="hair"
      />
    </IsoGroup>
  );
}
