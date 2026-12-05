'use client';

import { IsoActor, IsoBar, IsoTag, Prism } from '@/src/shared/ui/Iso';
import { FLOOR_H, FRAME, FRAME_FLOORS, PTO_OFFICE } from '../../model/layout';
import { Layer, Show, tx, type ZoneLayerProps } from './common';

/**
 * План-график и структура работ: ГПР над штабом ПТО → объёмы раскладываются по этажам корпуса →
 * лишний объём не помещается («больше плана нельзя») → план/факт из принятых контролей.
 */

const ROOF = PTO_OFFICE.h;
/** Полосы Ганта: смещение начала и длина по x, ряды по y */
const GANTT = [
  { start: 0, len: 52 },
  { start: 30, len: 64 },
  { start: 60, len: 40 },
  { start: 74, len: 46 },
] as const;
const ROW_D = 6;

/** Куда «ложится» объём этажа: у кромки перекрытия на лицевом фасаде, столбиком по этажам */
const floorAnchor = (floor: number) => ({ x: FRAME.x + 26, y: FRAME.y + FRAME.d + 12, z: (floor + 1) * FLOOR_H - 7 });

const FLOORS = Array.from({ length: FRAME_FLOORS }, (_, i) => i);
const PLAN = [40, 40] as const;
const FACT = [26, 0] as const;

export function PlanningLayer({ active, step, text }: ZoneLayerProps) {
  const chip = (floor: number) => {
    const target = floorAnchor(floor);
    const placed = step >= 1;
    return { x: placed ? target.x : PTO_OFFICE.x + 60, y: placed ? target.y : PTO_OFFICE.y + 12, z: placed ? target.z : ROOF + 10 };
  };
  const extra = floorAnchor(FRAME_FLOORS - 1);

  return (
    <Layer active={active}>
      {/* ГПР: полосы-плиты над кровлей штаба */}
      {GANTT.map((bar, i) => (
        <IsoActor
          key={bar.start}
          to={{ x: PTO_OFFICE.x + 4 + bar.start, y: PTO_OFFICE.y + 2 + i * ROW_D, z: ROOF + 8, o: step >= 0 && step < 3 ? 1 : 0 }}
          enter="rise"
          delay={step === 0 ? 150 + i * 120 : 0}
        >
          <Prism x={0} y={0} w={bar.len} d={ROW_D - 1.5} h={3} tone={i === 1 ? 'brand' : 'paper'} ink="hair" hatch={false} />
        </IsoActor>
      ))}

      {/* Объёмы работ раскладываются по этажам */}
      {FLOORS.map((floor) => (
        <IsoActor
          key={floor}
          to={{ ...chip(floor), o: step >= 1 && step < 3 ? 1 : 0 }}
          from={{ x: PTO_OFFICE.x + 60, y: PTO_OFFICE.y + 12, z: ROOF + 10 }}
          arc={40}
          dur={700}
          delay={step === 1 ? floor * 90 : 0}
        >
          <Prism x={-6} y={-6} w={12} d={12} h={6} tone="signalSoft" ink="normal" hatch={false} />
        </IsoActor>
      ))}

      {/* Лишний объём: не помещается в план этажа и зависает над ним */}
      <IsoActor
        to={{ x: extra.x, y: extra.y, z: extra.z + 34, o: step === 2 ? 1 : 0 }}
        from={{ x: PTO_OFFICE.x + 60, y: PTO_OFFICE.y + 12, z: ROOF + 10 }}
        arc={30}
        ease="back"
        dur={800}
      >
        <Prism x={-6} y={-6} w={12} d={12} h={6} tone="alert" ink="normal" hatch={false} />
      </IsoActor>

      {/* План/факт на кровле штаба */}
      {PLAN.map((plan, i) => (
        <IsoActor key={i} to={{ x: 0, y: 0, o: step === 3 ? 1 : 0 }}>
          <IsoBar x={PTO_OFFICE.x + 20 + i * 50} y={PTO_OFFICE.y + 4} z={ROOF} w={16} d={16} h={step === 3 ? plan : 0} tone="paper" dur={700} />
          <IsoBar
            x={PTO_OFFICE.x + 38 + i * 50}
            y={PTO_OFFICE.y + 4}
            z={ROOF}
            w={16}
            d={16}
            h={step === 3 ? Math.max(FACT[i], 0.5) : 0}
            tone="ok"
            dur={900}
            delay={300}
          />
        </IsoActor>
      ))}

      <Show on={step === 0} delay={600}>
        <IsoTag at={[PTO_OFFICE.x + 60, PTO_OFFICE.y + 12, ROOF + 14]} tone="brand">
          {tx(text, 'gpr')}
        </IsoTag>
      </Show>
      <Show on={step === 1} delay={900}>
        <IsoTag at={[FRAME.x + 26, FRAME.y + FRAME.d + 12, FLOOR_H * FRAME_FLOORS + 4]}>{tx(text, 'structure')}</IsoTag>
      </Show>
      <Show on={step === 2} delay={500}>
        <IsoTag at={[extra.x, extra.y, extra.z + 44]} tone="alert">
          {tx(text, 'overPlan')}
        </IsoTag>
      </Show>
      <Show on={step === 3} delay={800}>
        <IsoTag at={[PTO_OFFICE.x + 46, PTO_OFFICE.y + 12, ROOF + 44]} tone="ok">
          {tx(text, 'fact')}
        </IsoTag>
      </Show>
    </Layer>
  );
}
