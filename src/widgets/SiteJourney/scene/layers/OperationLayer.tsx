'use client';

import { Beads, IsoActor, IsoTag, Prism, type IsoTone } from '@/src/shared/ui/Iso';
import { SECTION, UK_OFFICE } from '../../model/layout';
import { Figure, Sheet, Truck } from '../parts/Props';
import { Layer, Show, tx, type ZoneLayerProps } from './common';

/**
 * Эксплуатация: приёмка дома управляющей компанией → приборы учёта и показания, синхронизация с 1С →
 * обращение жильца и чат → гарантийный вопрос уходит подрядчику.
 */

const FACE_Y = UK_OFFICE.y + UK_OFFICE.d;
const ROOF = UK_OFFICE.h;
const UK_STAFF = { x: UK_OFFICE.x + 30, y: FACE_Y + 20 } as const;
const RESIDENT = { x: UK_OFFICE.x + 100, y: FACE_Y + 40 } as const;
/** Счётчики у двери щитовой: вода, электричество, тепло */
const METERS: readonly { dx: number; tone: IsoTone }[] = [
  { dx: 0, tone: 'glass' },
  { dx: 16, tone: 'paper' },
  { dx: 32, tone: 'signalSoft' },
];
const METER_BASE = { x: UK_OFFICE.x + UK_OFFICE.w - 64, y: FACE_Y + 8 } as const;
const VAN_SPOT = { x: UK_OFFICE.x - 24, y: FACE_Y + 56 } as const;

export function OperationLayer({ active, step, text }: ZoneLayerProps) {
  return (
    <Layer active={active}>
      <IsoActor to={{ ...UK_STAFF, o: step >= 0 ? 1 : 0 }} enter="rise">
        <Figure role="staff" helmet={false} />
      </IsoActor>

      {/* Акт приёмки дома и мест общего пользования */}
      <IsoActor
        to={{ x: UK_OFFICE.x + 40, y: UK_OFFICE.y + UK_OFFICE.d / 2, z: ROOF + 4, o: step === 0 ? 1 : 0 }}
        from={{ x: SECTION.x + 60, y: SECTION.y + SECTION.d, z: 60 }}
        arc={30}
        dur={900}
        delay={300}
      >
        <Sheet tone="ok" lines={4} />
      </IsoActor>

      {/* Приборы учёта и показания по тарифным зонам */}
      {METERS.map((meter, i) => (
        <IsoActor key={meter.dx} to={{ x: METER_BASE.x + meter.dx, y: METER_BASE.y, o: step === 1 ? 1 : 0 }} enter="rise" delay={step === 1 ? i * 120 : 0}>
          <Prism x={-5} y={-3} w={10} d={6} h={18} r={2} tone={meter.tone} ink="normal" hatch={false} />
        </IsoActor>
      ))}
      <Show on={step === 1} delay={600}>
        <Beads
          route={[
            [METER_BASE.x + 16, METER_BASE.y, 20],
            [UK_OFFICE.x + 60, UK_OFFICE.y + 20, ROOF + 30],
          ]}
          count={3}
          speed={50}
          tone="ok"
          active={active && step === 1}
        />
      </Show>

      {/* Обращение жильца: заявка уходит в клиентский сервис */}
      <IsoActor to={{ ...RESIDENT, o: step === 2 ? 1 : 0 }} enter="rise">
        <Figure role="buyer" />
      </IsoActor>
      <IsoActor
        to={{
          x: step === 2 ? UK_OFFICE.x + 90 : RESIDENT.x,
          y: step === 2 ? UK_OFFICE.y + UK_OFFICE.d / 2 : RESIDENT.y,
          z: step === 2 ? ROOF + 4 : 24,
          o: step === 2 ? 1 : 0,
        }}
        from={{ x: RESIDENT.x, y: RESIDENT.y, z: 24 }}
        arc={30}
        dur={900}
        delay={400}
      >
        <Sheet tone="warnSoft" lines={3} />
      </IsoActor>

      {/* Гарантия: подрядчик приезжает по гарантийному обращению */}
      <IsoActor to={{ ...VAN_SPOT, o: step === 3 ? 1 : 0 }} from={{ x: VAN_SPOT.x, y: VAN_SPOT.y + 50 }} dur={900} ease="out">
        <Truck van />
      </IsoActor>

      <Show on={step === 0} delay={900}>
        <IsoTag at={[UK_OFFICE.x + 40, UK_OFFICE.y + UK_OFFICE.d / 2, ROOF + 30]} tone="ok">
          {tx(text, 'ukAcceptance')}
        </IsoTag>
      </Show>
      <Show on={step === 1} delay={500}>
        <IsoTag at={[METER_BASE.x + 16, METER_BASE.y, 24]}>{tx(text, 'meters')}</IsoTag>
      </Show>
      <Show on={step === 1} delay={1000}>
        <IsoTag at={[UK_OFFICE.x + 60, UK_OFFICE.y + 20, ROOF + 30]} tone="brand">
          {tx(text, 'billing')}
        </IsoTag>
      </Show>
      <Show on={step === 2} delay={1100}>
        <IsoTag at={[UK_OFFICE.x + 90, UK_OFFICE.y + UK_OFFICE.d / 2, ROOF + 26]} tone="warn">
          {tx(text, 'ticket')}
        </IsoTag>
      </Show>
      <Show on={step === 3} delay={900}>
        <IsoTag at={[VAN_SPOT.x, VAN_SPOT.y - 20, 30]} tone="brand">
          {tx(text, 'warranty')}
        </IsoTag>
      </Show>
    </Layer>
  );
}
