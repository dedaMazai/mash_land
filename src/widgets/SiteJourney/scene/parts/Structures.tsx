'use client';

import { memo, useEffect, useRef, useState } from 'react';
import { project, round2, useTicker, type Vec3 } from '@/src/shared/lib/iso';
import { useReducedMotion } from 'framer-motion';
import { IsoGroup, IsoLabel, IsoLine, Panel, Prism } from '@/src/shared/ui/Iso';
import {
  CONTROL,
  CRANE,
  CRANE_DROP,
  FLOOR_H,
  FRAME_TOP,
  NEXT_PHASE,
  NEXT_PHASE_FLOORS,
  STOCKPILE,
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
        <IsoLabel at={[x + 6, y + d + 6, h - 5]} face="left" size={6} fit={w}>
          {label}
        </IsoLabel>
      )}
    </IsoGroup>
  );
}

export const Warehouse = memo(WarehouseBase);

// ===================
// Башенный кран. Мачта стоит за готовой секцией и рисуется до неё; стрела, трос и груз
// выше всех корпусов — их слой идёт после секции, иначе секция «срезала» бы стрелу.
// Рабочий цикл: крюк опускается к штабелю, плита поднимается, стрела поворачивается
// к каркасу, плита ложится на перекрытие и «встраивается», крюк возвращается.
// ===================

/** Плита сборного перекрытия: груз крана и элемент штабеля */
const SLAB = { w: 30, d: 16, h: 6 } as const;
const HOOK_H = 5;
const CYCLE_S = 30;

const polar = (x: number, y: number) => ({ a: Math.atan2(y - CRANE.y, x - CRANE.x), r: Math.hypot(x - CRANE.x, y - CRANE.y) });
const PICK = polar(STOCKPILE.x + STOCKPILE.w / 2, STOCKPILE.y + STOCKPILE.d / 2);
const DROP = polar(CRANE_DROP[0], CRANE_DROP[1]);
/** Высоты крюка: над штабелем, на каркасе и при переносе (выше каркаса) */
const PICK_Z = STOCKPILE.h + SLAB.h + HOOK_H;
const DROP_Z = FRAME_TOP + SLAB.h + HOOK_H;
const CARRY_Z = FRAME_TOP + 56;

interface CraneKey {
  t: number;
  a: number;
  r: number;
  z: number;
}

/** Ключевые кадры цикла (секунды): между ними — плавная интерполяция */
const KEYS: readonly CraneKey[] = [
  { t: 0, ...PICK, z: CARRY_Z },
  { t: 3, ...PICK, z: PICK_Z },
  { t: 4, ...PICK, z: PICK_Z },
  { t: 8, ...PICK, z: CARRY_Z },
  { t: 14, ...DROP, z: CARRY_Z },
  { t: 17, ...DROP, z: DROP_Z },
  { t: 18.5, ...DROP, z: DROP_Z },
  { t: 21, ...DROP, z: CARRY_Z },
  { t: 27, ...PICK, z: CARRY_Z },
  { t: CYCLE_S, ...PICK, z: CARRY_Z },
];
/** Когда груз на крюке, когда лежит на каркасе (и растворяется) и когда новая плита появляется в штабеле */
const HOOKED: readonly [number, number] = [4, 18.5];
const PLACED_FADE: readonly [number, number] = [18.5, 21.5];
const RESTOCK: readonly [number, number] = [27, CYCLE_S];

const smooth = (k: number): number => k * k * (3 - 2 * k);
const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

/** Поза крана: поворот стрелы, вылет тележки, высота крюка и груз (точка его верха) */
interface CranePose {
  a: number;
  r: number;
  z: number;
  load: Vec3;
  loadO: number;
}

const PILE_LOAD: Vec3 = [STOCKPILE.x + STOCKPILE.w / 2, STOCKPILE.y + STOCKPILE.d / 2, STOCKPILE.h + SLAB.h];
const PLACED_LOAD: Vec3 = [CRANE_DROP[0], CRANE_DROP[1], FRAME_TOP + SLAB.h];

/**
 * Стоянка: стрела развёрнута над готовой секцией, крюк подтянут к тележке.
 * Так на крупных планах корпуса над историей ничего не висит и стрела не режет кадр
 */
const PARK: CranePose = { a: (20 * Math.PI) / 180, r: 110, z: CRANE.mast - 26, load: PILE_LOAD, loadO: 0 };
/** Переход между работой и стоянкой, секунды */
const BLEND_S = 1.4;

function cranePose(time: number): CranePose {
  const t = ((time % CYCLE_S) + CYCLE_S) % CYCLE_S;
  let i = 1;
  while (i < KEYS.length - 1 && KEYS[i].t <= t) i += 1;
  const from = KEYS[i - 1];
  const to = KEYS[i];
  const k = smooth(clamp01((t - from.t) / (to.t - from.t || 1)));
  const a = from.a + (to.a - from.a) * k;
  const r = from.r + (to.r - from.r) * k;
  const z = from.z + (to.z - from.z) * k;

  let load: Vec3 = PILE_LOAD;
  let loadO = 1;
  if (t >= HOOKED[0] && t < HOOKED[1]) load = [CRANE.x + Math.cos(a) * r, CRANE.y + Math.sin(a) * r, z - HOOK_H];
  else if (t >= PLACED_FADE[0] && t < PLACED_FADE[1]) {
    load = PLACED_LOAD;
    loadO = 1 - (t - PLACED_FADE[0]) / (PLACED_FADE[1] - PLACED_FADE[0]);
  } else if (t >= PLACED_FADE[1] && t < RESTOCK[0]) loadO = 0;
  else if (t >= RESTOCK[0]) loadO = (t - RESTOCK[0]) / (RESTOCK[1] - RESTOCK[0]);

  return { a, r, z, load, loadO };
}

/**
 * Плавный переход из позы `from` в `to`: стрела, тележка и крюк перетекают,
 * а груз не летит через площадку — прежний гаснет на месте, новый проявляется на своём
 */
function blendPose(from: CranePose, to: CranePose, k: number): CranePose {
  const e = smooth(clamp01(k));
  const fadeOld = from.loadO * (1 - e * 2);
  return {
    a: from.a + (to.a - from.a) * e,
    r: from.r + (to.r - from.r) * e,
    z: from.z + (to.z - from.z) * e,
    load: fadeOld > 0 ? from.load : to.load,
    loadO: fadeOld > 0 ? fadeOld : to.loadO * clamp01(e * 2 - 1),
  };
}

const trolleyOf = (pose: CranePose): Vec3 => [CRANE.x + Math.cos(pose.a) * pose.r, CRANE.y + Math.sin(pose.a) * pose.r, CRANE.mast];
const hookOf = (pose: CranePose): Vec3 => [CRANE.x + Math.cos(pose.a) * pose.r, CRANE.y + Math.sin(pose.a) * pose.r, pose.z];

const seg = (a: Vec3, b: Vec3): string => {
  const [ax, ay] = project(a[0], a[1], a[2]);
  const [bx, by] = project(b[0], b[1], b[2]);
  return `M${round2(ax)} ${round2(ay)}L${round2(bx)} ${round2(by)}`;
};

const jibPath = (angle: number): string => {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const tip: Vec3 = [CRANE.x + dx * CRANE.jib, CRANE.y + dy * CRANE.jib, CRANE.mast];
  const tail: Vec3 = [CRANE.x - dx * CRANE.counter, CRANE.y - dy * CRANE.counter, CRANE.mast];
  return seg(tail, tip);
};

const translateTo = (p: Vec3): string => {
  const [px, py] = project(p[0], p[1], p[2]);
  return `translate(${round2(px)} ${round2(py)})`;
};

interface CraneNodes {
  jib: SVGPathElement | null;
  cable: SVGPathElement | null;
  hook: SVGGElement | null;
  load: SVGGElement | null;
}

/** Кадр крана пишется прямо в атрибуты — без React-state на каждый кадр */
function applyCranePose(nodes: CraneNodes, pose: CranePose): void {
  nodes.jib?.setAttribute('d', jibPath(pose.a));
  nodes.cable?.setAttribute('d', seg(trolleyOf(pose), hookOf(pose)));
  nodes.hook?.setAttribute('transform', translateTo(hookOf(pose)));
  if (nodes.load) {
    nodes.load.setAttribute('transform', translateTo(pose.load));
    nodes.load.setAttribute('opacity', String(round2(pose.loadO)));
  }
}

/** Мачта, кабина и штабель плит у корпуса — до готовой секции */
function CraneMastBase({ dim }: { dim?: boolean }) {
  const mastTop = CRANE.mast;
  const ladder: string[] = [];
  for (let z = 0; z < mastTop; z += 24) {
    ladder.push(seg([CRANE.x, CRANE.y + 8, z], [CRANE.x + 8, CRANE.y + 8, z + 24]));
  }
  const cx = STOCKPILE.x + (STOCKPILE.w - SLAB.w) / 2;
  const cy = STOCKPILE.y + (STOCKPILE.d - SLAB.d) / 2;

  return (
    <IsoGroup dim={dim}>
      <Prism x={CRANE.x - 10} y={CRANE.y - 10} w={28} d={28} h={8} tone="paper" ink="hair" />
      <Prism x={CRANE.x} y={CRANE.y} w={8} d={8} h={mastTop} tone="paper" ink="hair" hatch={false} />
      <path className={cls.lattice} d={ladder.join('')} />
      <Prism x={CRANE.x - 4} y={CRANE.y - 4} z={mastTop - 18} w={16} d={14} h={14} tone="glass" ink="hair" />
      <Prism x={CRANE.x - 2} y={CRANE.y - 2} z={mastTop} w={12} d={12} h={22} tone="paper" ink="hair" hatch={false} />
      {/* Штабель: нижние плиты лежат всегда, верхнюю забирает кран */}
      <Prism x={cx} y={cy} w={SLAB.w} d={SLAB.d} h={SLAB.h} tone="paper" ink="hair" hatch={false} />
      <Prism x={cx} y={cy} z={SLAB.h} w={SLAB.w} d={SLAB.d} h={STOCKPILE.h - SLAB.h} tone="paper" ink="hair" hatch={false} />
    </IsoGroup>
  );
}

export const CraneMast = memo(CraneMastBase);

interface CraneJibProps {
  dim?: boolean;
  /** Кран работает (общий план и участки, где верх каркаса свободен); иначе стоит с поднятым крюком */
  working: boolean;
}

function CraneJibBase({ dim, working }: CraneJibProps) {
  const reduced = useReducedMotion() ?? false;
  const jib = useRef<SVGPathElement>(null);
  const cable = useRef<SVGPathElement>(null);
  const hook = useRef<SVGGElement>(null);
  const load = useRef<SVGGElement>(null);
  // Стартовая поза фиксируется один раз: дальше кадры пишет тикер, React атрибуты не трогает
  const [rest] = useState<CranePose>(() => (working ? cranePose(0) : PARK));
  /** Последняя показанная поза и начатый переход «работа ↔ стоянка» */
  const last = useRef<CranePose>(rest);
  const blend = useRef<{ from: CranePose; start: number } | null>(null);
  const mode = useRef(working);

  useTicker((time) => {
    if (mode.current !== working) {
      mode.current = working;
      blend.current = { from: last.current, start: time };
    }
    const target = working ? cranePose(time) : PARK;
    let pose = target;
    const b = blend.current;
    if (b) {
      const k = (time - b.start) / BLEND_S;
      if (k >= 1) blend.current = null;
      else pose = blendPose(b.from, target, k);
    } else if (!working && last.current === PARK) {
      return; // стоит и уже на месте — кадры не пишем
    }
    last.current = b || working ? pose : PARK;
    applyCranePose({ jib: jib.current, cable: cable.current, hook: hook.current, load: load.current }, pose);
  }, !reduced);

  // Без анимации: сразу в позу (стоянка или начало цикла)
  useEffect(() => {
    if (!reduced) return;
    const pose = working ? cranePose(0) : PARK;
    last.current = pose;
    mode.current = working;
    applyCranePose({ jib: jib.current, cable: cable.current, hook: hook.current, load: load.current }, pose);
  }, [working, reduced]);

  return (
    <IsoGroup dim={dim}>
      <path ref={cable} className={cls.cable} d={seg(trolleyOf(rest), hookOf(rest))} />
      <g ref={hook} transform={translateTo(hookOf(rest))}>
        <Prism x={-3} y={-3} z={-HOOK_H} w={6} d={6} h={HOOK_H} tone="brand" ink="hair" hatch={false} />
      </g>
      <g ref={load} transform={translateTo(rest.load)} opacity={rest.loadO}>
        <Prism x={-SLAB.w / 2} y={-SLAB.d / 2} z={-SLAB.h} w={SLAB.w} d={SLAB.d} h={SLAB.h} tone="paper" ink="normal" hatch={false} />
      </g>
      <path ref={jib} className={cls.jib} d={jibPath(rest.a)} />
    </IsoGroup>
  );
}

export const CraneJib = memo(CraneJibBase);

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
        // Под экранами на фасаде: кровля занята столбиками рисков и бирками истории
        <IsoLabel at={[x + 8, face, 3]} face="left" size={7} fit={w - 16}>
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
  const { x, y, w, d } = NEXT_PHASE;
  const top = NEXT_PHASE_FLOORS * FLOOR_H;
  // Один пунктирный объём и отметки этажей только на видимых гранях:
  // шесть пунктирных призм со всеми рёбрами давали самую густую рябь на карте
  const floors = Array.from({ length: NEXT_PHASE_FLOORS - 1 }, (_, i) => (i + 1) * FLOOR_H);
  return (
    <IsoGroup dim={dim}>
      <Prism x={x} y={y} w={w} d={d} h={top} tone="ghost" ink="hair" dashed hatch={false} />
      {floors.map((z) => (
        <IsoLine
          key={z}
          points={[
            [x, y + d, z],
            [x + w, y + d, z],
            [x + w, y, z],
          ]}
          ink="hair"
          dashed
        />
      ))}
      {label && (
        <IsoLabel at={[x + 8, y + d - 10, top]} face="top" size={8} fit={w - 16}>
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
        // На фасаде между витриной и дверью щитовой: кровля — место бирок заявок
        <IsoLabel at={[x + w * 0.55 + 8, face, h - 12]} face="left" size={8} fit={w * 0.45 - 46}>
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
        // На витрине, правее входа: у двери стоят покупатель и бирки сделки
        <IsoLabel at={[x + w - 14, y + d - 6, 10]} face="left" size={9} anchor="end" fit={w * 0.5}>
          {label}
        </IsoLabel>
      )}
    </IsoGroup>
  );
}

export const Pavilion = memo(PavilionBase);
