import { memo } from 'react';
import { IsoGroup, IsoLabel, IsoLine, Panel, Prism, type IsoTone } from '@/src/shared/ui/Iso';
import { CABIN, type Box } from '../../model/layout';

const WINDOW = { w: 16, h: 9, z: 9 } as const;
/** Базовая линия подписи — чуть выше окон яруса */
const LABEL_Z = WINDOW.z + WINDOW.h + 1.5;

interface ContainerProps {
  x: number;
  y: number;
  z: number;
  w: number;
  tone?: IsoTone;
  /** Окна на фасаде (левая грань) — смещения от левого края */
  windows?: readonly number[];
}

/** Один модуль-бытовка: короб с окнами (без гофры — мелкие рёбра рябили на общем плане) */
function Container({ x, y, z, w, tone = 'paper', windows = [] }: ContainerProps) {
  const face = y + CABIN.d;
  return (
    <Prism x={x} y={y} z={z} w={w} d={CABIN.d} h={CABIN.h} tone={tone} ink="normal">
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
        // На фасаде, в полосе над окнами верхнего яруса: на вертикальной грани буквы остаются прямыми,
        // а на кровле проекция сплющивала их и скашивала штрихи — текст выглядел смазанным.
        // В пределах одного модуля: шов между бытовками не проходит через буквы
        <IsoLabel at={[box.x + 6, box.y + CABIN.d, box.h - CABIN.h + LABEL_Z]} face="left" size={6} fit={CABIN.w - 12}>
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
