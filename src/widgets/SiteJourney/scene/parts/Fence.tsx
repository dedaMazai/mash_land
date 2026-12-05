import { memo } from 'react';
import type { Vec2 } from '@/src/shared/lib/iso';
import { IsoGroup, IsoLabel, IsoLine, Wall } from '@/src/shared/ui/Iso';
import { FENCE_H, GATE, SITE } from '../../model/layout';

/** Столбы редкие: частый ряд вертикалей рябил на общем плане */
const POST_STEP = 100;
/** Надпись — правее шоурума: там забор ничем не заслонён */
const LABEL_X = 840;

interface FenceSide {
  from: Vec2;
  to: Vec2;
  face: 'left' | 'right';
}

/** Задние стороны забора (видны изнутри) рисуются до построек, передние — после */
const BACK: readonly FenceSide[] = [
  { from: [SITE.x, SITE.y], to: [SITE.x + SITE.w, SITE.y], face: 'left' },
  { from: [SITE.x, SITE.y], to: [SITE.x, SITE.y + SITE.d], face: 'right' },
];

const FRONT: readonly FenceSide[] = [
  { from: [SITE.x, SITE.y + SITE.d], to: [GATE.x0, SITE.y + SITE.d], face: 'left' },
  { from: [GATE.x1, SITE.y + SITE.d], to: [SITE.x + SITE.w, SITE.y + SITE.d], face: 'left' },
  { from: [SITE.x + SITE.w, SITE.y], to: [SITE.x + SITE.w, SITE.y + SITE.d], face: 'right' },
];

function posts(side: FenceSide): Vec2[] {
  const [x0, y0] = side.from;
  const [x1, y1] = side.to;
  const length = Math.hypot(x1 - x0, y1 - y0);
  const count = Math.max(1, Math.round(length / POST_STEP));
  return Array.from({ length: count + 1 }, (_, i) => [x0 + ((x1 - x0) * i) / count, y0 + ((y1 - y0) * i) / count]);
}

function Side({ side }: { side: FenceSide }) {
  return (
    <>
      <Wall from={side.from} to={side.to} h={FENCE_H} tone="paper" face={side.face} ink="hair" />
      {posts(side).map(([x, y]) => (
        <IsoLine key={`${x}-${y}`} points={[[x, y, 0], [x, y, FENCE_H + 3]]} ink="normal" />
      ))}
    </>
  );
}

interface FenceProps {
  dim: boolean;
}

function FenceBackBase({ dim }: FenceProps) {
  return (
    <IsoGroup dim={dim}>
      {BACK.map((side) => (
        <Side key={`${side.from.join()}-${side.to.join()}`} side={side} />
      ))}
    </IsoGroup>
  );
}

interface FenceFrontProps extends FenceProps {
  /** Надпись на заборе: «Контур заказчика» */
  label: string;
}

/** Передний забор с проёмом ворот — граница контура: данные и AI не выходят наружу */
function FenceFrontBase({ dim, label }: FenceFrontProps) {
  return (
    <IsoGroup dim={dim}>
      {FRONT.map((side) => (
        <Side key={`${side.from.join()}-${side.to.join()}`} side={side} />
      ))}
      {/* Створки ворот распахнуты внутрь */}
      <Wall from={[GATE.x0, SITE.d]} to={[GATE.x0 + 12, SITE.d - 34]} h={FENCE_H} tone="paper" face="right" ink="hair" />
      <Wall from={[GATE.x1, SITE.d]} to={[GATE.x1 - 12, SITE.d - 34]} h={FENCE_H} tone="paper" face="right" ink="hair" />
      <IsoLabel at={[LABEL_X, SITE.d, 7]} face="left" size={9} fit={SITE.x + SITE.w - LABEL_X - 12}>
        {label}
      </IsoLabel>
    </IsoGroup>
  );
}

export const FenceBack = memo(FenceBackBase);
export const FenceFront = memo(FenceFrontBase);
