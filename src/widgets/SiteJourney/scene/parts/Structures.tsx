'use client';

import { memo, useRef } from 'react';
import { project, round2, useTicker, type Vec3 } from '@/src/shared/lib/iso';
import { useReducedMotion } from 'framer-motion';
import { IsoGroup, IsoLabel, IsoLine, Panel, Plate, Prism } from '@/src/shared/ui/Iso';
import {
  CONTROL,
  CRANE,
  FLOOR_H,
  NEXT_PHASE,
  NEXT_PHASE_FLOORS,
  UK_OFFICE,
  WAREHOUSE,
  type Box,
} from '../../model/layout';
import cls from '../SiteScene.module.scss';

// ===================
// Склад материалов: навес на стойках
// ===================

const POST = 5;

function WarehouseBase({ dim, label }: { dim?: boolean; label?: string }) {
  const { x, y, w, d, h } = WAREHOUSE;
  const posts: [number, number][] = [
    [x, y],
    [x + w - POST, y],
    [x, y + d - POST],
    [x + w - POST, y + d - POST],
  ];
  return (
    <IsoGroup dim={dim}>
      {/* Задняя стенка и стеллажи под навесом */}
      <Prism x={x} y={y} w={w} d={6} h={h - 6} tone="paper" ink="hair" />
      <Prism x={x + 10} y={y + 14} w={w - 20} d={22} h={26} tone="paper" ink="hair" hatch={false} />
      <Prism x={x + 10} y={y + 50} w={w - 20} d={22} h={18} tone="paper" ink="hair" hatch={false} />
      {posts.map(([px, py]) => (
        <Prism key={`${px}-${py}`} x={px} y={py} w={POST} d={POST} h={h - 6} tone="paper" ink="hair" hatch={false} />
      ))}
      <Prism x={x - 6} y={y - 6} z={h - 6} w={w + 12} d={d + 12} h={6} tone="paper" />
      {label && (
        <IsoLabel at={[x + 6, y + d + 6, h - 4]} face="left" size={8}>
          {label}
        </IsoLabel>
      )}
    </IsoGroup>
  );
}

export const Warehouse = memo(WarehouseBase);

// ===================
// Башенный кран: стрела медленно поворачивается, пока смотрим на общий план
// ===================

const JIB_BASE_DEG = 172;
const JIB_SWING_DEG = 14;
const JIB_PERIOD_S = 26;
const HOOK_DROP = 120;

function jibPoints(angleDeg: number): { tip: Vec3; tail: Vec3; hook: Vec3; hookLow: Vec3 } {
  const a = (angleDeg * Math.PI) / 180;
  const top = CRANE.mast;
  const dx = Math.cos(a);
  const dy = Math.sin(a);
  return {
    tip: [CRANE.x + dx * CRANE.jib, CRANE.y + dy * CRANE.jib, top],
    tail: [CRANE.x - dx * CRANE.counter, CRANE.y - dy * CRANE.counter, top],
    hook: [CRANE.x + dx * CRANE.jib * 0.62, CRANE.y + dy * CRANE.jib * 0.62, top],
    hookLow: [CRANE.x + dx * CRANE.jib * 0.62, CRANE.y + dy * CRANE.jib * 0.62, top - HOOK_DROP],
  };
}

const seg = (a: Vec3, b: Vec3): string => {
  const [ax, ay] = project(a[0], a[1], a[2]);
  const [bx, by] = project(b[0], b[1], b[2]);
  return `M${round2(ax)} ${round2(ay)}L${round2(bx)} ${round2(by)}`;
};

interface CraneProps {
  dim?: boolean;
  /** Поворот стрелы на общем плане */
  swing: boolean;
}

function CraneBase({ dim, swing }: CraneProps) {
  const reduced = useReducedMotion();
  const jib = useRef<SVGPathElement>(null);
  const cable = useRef<SVGPathElement>(null);
  const start = jibPoints(JIB_BASE_DEG);

  useTicker((time) => {
    const angle = JIB_BASE_DEG + Math.sin((time / JIB_PERIOD_S) * Math.PI * 2) * JIB_SWING_DEG;
    const p = jibPoints(angle);
    jib.current?.setAttribute('d', `${seg(p.tail, p.tip)}`);
    cable.current?.setAttribute('d', seg(p.hook, p.hookLow));
  }, swing && !reduced);

  const mastTop = CRANE.mast;
  const ladder: string[] = [];
  for (let z = 0; z < mastTop; z += 24) {
    ladder.push(seg([CRANE.x, CRANE.y + 8, z], [CRANE.x + 8, CRANE.y + 8, z + 24]));
  }

  return (
    <IsoGroup dim={dim}>
      <Prism x={CRANE.x - 10} y={CRANE.y - 10} w={28} d={28} h={8} tone="paper" ink="hair" />
      <Prism x={CRANE.x} y={CRANE.y} w={8} d={8} h={mastTop} tone="paper" ink="hair" hatch={false} />
      <path className={cls.lattice} d={ladder.join('')} />
      <Prism x={CRANE.x - 4} y={CRANE.y - 4} z={mastTop - 18} w={16} d={14} h={14} tone="glass" ink="hair" />
      <path ref={jib} className={cls.jib} d={seg(start.tail, start.tip)} />
      <path ref={cable} className={cls.cable} d={seg(start.hook, start.hookLow)} />
      <Prism x={CRANE.x - 2} y={CRANE.y - 2} z={mastTop} w={12} d={12} h={22} tone="paper" ink="hair" hatch={false} />
    </IsoGroup>
  );
}

export const Crane = memo(CraneBase);

// ===================
// Диспетчерская: двухэтажный модуль с экранами на фасаде
// ===================

function ControlRoomBase({ dim, label }: { dim?: boolean; label?: string }) {
  const { x, y, w, d, h } = CONTROL;
  const face = y + d;
  const screens = [0, 1, 2];
  const sw = (w - 24) / 3;
  return (
    <IsoGroup dim={dim}>
      <Prism {...CONTROL} tone="paper">
        {screens.map((i) => (
          <Panel
            key={i}
            tone="screen"
            ink="hair"
            points={[
              [x + 8 + i * (sw + 4), face, 14],
              [x + 8 + i * (sw + 4) + sw, face, 14],
              [x + 8 + i * (sw + 4) + sw, face, h - 8],
              [x + 8 + i * (sw + 4), face, h - 8],
            ]}
          />
        ))}
      </Prism>
      {/* Мачта связи на кровле */}
      <IsoLine points={[[x + w - 14, y + 14, h], [x + w - 14, y + 14, h + 30]]} ink="normal" />
      {label && (
        <IsoLabel at={[x + 6, y + 4, h]} face="top" size={8}>
          {label}
        </IsoLabel>
      )}
    </IsoGroup>
  );
}

export const ControlRoom = memo(ControlRoomBase);

// ===================
// Следующая очередь: пунктирный «призрак» 3D-модели
// ===================

function NextPhaseBase({ dim, label }: { dim?: boolean; label?: string }) {
  const floors = Array.from({ length: NEXT_PHASE_FLOORS }, (_, i) => i);
  return (
    <IsoGroup dim={dim}>
      <Plate x={NEXT_PHASE.x} y={NEXT_PHASE.y} w={NEXT_PHASE.w} d={NEXT_PHASE.d} tone="ghost" ink="hair" dashed />
      {floors.map((i) => (
        <Prism
          key={i}
          x={NEXT_PHASE.x}
          y={NEXT_PHASE.y}
          z={i * FLOOR_H}
          w={NEXT_PHASE.w}
          d={NEXT_PHASE.d}
          h={FLOOR_H}
          tone="ghost"
          ink="hair"
          dashed
          hatch={false}
        />
      ))}
      {label && (
        <IsoLabel at={[NEXT_PHASE.x + 6, NEXT_PHASE.y + 6, NEXT_PHASE_FLOORS * FLOOR_H]} face="top" size={8}>
          {label}
        </IsoLabel>
      )}
    </IsoGroup>
  );
}

export const NextPhase = memo(NextPhaseBase);

// ===================
// Пристройка управляющей компании и стойка клиентского сервиса
// ===================

function UkOfficeBase({ dim, label }: { dim?: boolean; label?: string }) {
  const { x, y, w, d, h } = UK_OFFICE;
  const face = y + d;
  return (
    <IsoGroup dim={dim}>
      <Prism {...UK_OFFICE} tone="paper">
        <Panel
          tone="glass"
          ink="hair"
          points={[
            [x + 12, face, 6],
            [x + w * 0.55, face, 6],
            [x + w * 0.55, face, h - 6],
            [x + 12, face, h - 6],
          ]}
        />
        {/* Дверь в щитовую */}
        <Panel
          tone="screen"
          ink="hair"
          points={[
            [x + w - 34, face, 0],
            [x + w - 16, face, 0],
            [x + w - 16, face, 20],
            [x + w - 34, face, 20],
          ]}
        />
      </Prism>
      {label && (
        <IsoLabel at={[x + 6, y + 6, h]} face="top" size={8}>
          {label}
        </IsoLabel>
      )}
    </IsoGroup>
  );
}

export const UkOffice = memo(UkOfficeBase);

// ===================
// Павильон у улицы: офис продаж, шоурум
// ===================

interface PavilionProps {
  box: Box;
  dim?: boolean;
  label?: string;
}

function PavilionBase({ box, dim, label }: PavilionProps) {
  const { x, y, w, d, h } = box;
  return (
    <IsoGroup dim={dim}>
      <Prism x={x} y={y} w={w} d={d} h={4} tone="paper" ink="hair" />
      <Prism x={x + 6} y={y + 6} z={4} w={w - 12} d={d - 12} h={h - 10} tone="glass" ink="hair" hatch={false} />
      <Prism x={x - 4} y={y - 4} z={h - 6} w={w + 8} d={d + 8} h={6} tone="paper" />
      {label && (
        <IsoLabel at={[x + 6, y + d + 4, h - 5]} face="left" size={8}>
          {label}
        </IsoLabel>
      )}
    </IsoGroup>
  );
}

export const Pavilion = memo(PavilionBase);
