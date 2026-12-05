import { memo } from 'react';
import { IsoGroup, IsoLabel, IsoLine, Panel, Prism, type IsoTone } from '@/src/shared/ui/Iso';
import { CABIN, type Box } from '../../model/layout';

const RIB_STEP = 8;
const WINDOW = { w: 16, h: 9, z: 9 } as const;

interface ContainerProps {
  x: number;
  y: number;
  z: number;
  w: number;
  tone?: IsoTone;
  /** Окна на фасаде (левая грань) — смещения от левого края */
  windows?: readonly number[];
}

/** Один модуль-бытовка: гофрированный короб с окнами */
function Container({ x, y, z, w, tone = 'paper', windows = [] }: ContainerProps) {
  const face = y + CABIN.d;
  const ribs: number[] = [];
  for (let rx = x + RIB_STEP; rx < x + w - 2; rx += RIB_STEP) ribs.push(rx);
  return (
    <Prism x={x} y={y} z={z} w={w} d={CABIN.d} h={CABIN.h} tone={tone} ink="normal">
      {ribs.map((rx) => (
        <IsoLine key={rx} points={[[rx, face, z + 3], [rx, face, z + CABIN.h - 3]]} ink="hair" />
      ))}
      {windows.map((dx) => (
        <Panel
          key={dx}
          tone="glass"
          ink="hair"
          points={[
            [x + dx, face, z + WINDOW.z],
            [x + dx + WINDOW.w, face, z + WINDOW.z],
            [x + dx + WINDOW.w, face, z + WINDOW.z + WINDOW.h],
            [x + dx, face, z + WINDOW.z + WINDOW.h],
          ]}
        />
      ))}
    </Prism>
  );
}

interface CabinBlockProps {
  box: Box;
  dim?: boolean;
  label?: string;
}

/** Блок бытовок: модули по ширине и ярусы по высоте (высота кратна модулю) */
function CabinBlockBase({ box, dim, label }: CabinBlockProps) {
  const cols = Math.max(1, Math.round(box.w / CABIN.w));
  const tiers = Math.max(1, Math.round(box.h / CABIN.h));
  const units: { x: number; z: number }[] = [];
  for (let t = 0; t < tiers; t += 1) {
    for (let c = 0; c < cols; c += 1) units.push({ x: box.x + c * CABIN.w, z: t * CABIN.h });
  }
  return (
    <IsoGroup dim={dim}>
      {units.map((unit) => (
        <Container key={`${unit.x}-${unit.z}`} x={unit.x} y={box.y} z={unit.z} w={CABIN.w} windows={[12, 38]} />
      ))}
      {tiers > 1 && (
        // Наружная лестница на второй ярус
        <IsoLine
          points={[
            [box.x + box.w + 2, box.y + CABIN.d, 0],
            [box.x + box.w + 2, box.y + 4, CABIN.h],
          ]}
          ink="normal"
        />
      )}
      {label && (
        <IsoLabel at={[box.x + 4, box.y, box.h]} face="top" size={8}>
          {label}
        </IsoLabel>
      )}
    </IsoGroup>
  );
}

export const CabinBlock = memo(CabinBlockBase);

interface CheckpointProps {
  box: Box;
  dim?: boolean;
}

/** Будка КПП со шлагбаумом поперёк проезда */
function CheckpointBase({ box, dim }: CheckpointProps) {
  const face = box.y + box.d;
  return (
    <IsoGroup dim={dim}>
      <Prism {...box} tone="paper">
        <Panel
          tone="glass"
          ink="hair"
          points={[
            [box.x + 6, face, 12],
            [box.x + box.w - 6, face, 12],
            [box.x + box.w - 6, face, box.h - 6],
            [box.x + 6, face, box.h - 6],
          ]}
        />
      </Prism>
      <Prism x={box.x - 4} y={box.y - 4} z={box.h} w={box.w + 8} d={box.d + 8} h={3} tone="paper" ink="hair" />
    </IsoGroup>
  );
}

export const Checkpoint = memo(CheckpointBase);
