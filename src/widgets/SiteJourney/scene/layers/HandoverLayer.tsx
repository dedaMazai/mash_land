'use client';

import { IsoActor, IsoTag, Prism, type IsoTone } from '@/src/shared/ui/Iso';
import { SHOWROOM, STREET } from '../../model/layout';
import { DefectPin, Figure, Key, Sheet } from '../parts/Props';
import { Layer, Show, tx, type ZoneLayerProps } from './common';

/**
 * Клиентская приёмка: приглашение и самозапись на слот → совместный осмотр по чек-листу →
 * повторный осмотр → акт, ключи, опрос удовлетворённости.
 */

const ROOF = SHOWROOM.h;
const INSIDE_BUYER = { x: SHOWROOM.x + 70, y: SHOWROOM.y + 44 } as const;
const INSIDE_ENGINEER = { x: SHOWROOM.x + 100, y: SHOWROOM.y + 30 } as const;
const DOOR = { x: SHOWROOM.x + 70, y: SHOWROOM.y + SHOWROOM.d + 14 } as const;
const DEFECTS = [
  { x: SHOWROOM.x + 40, y: SHOWROOM.y + 24 },
  { x: SHOWROOM.x + 130, y: SHOWROOM.y + 46 },
] as const;

/** Сетка слотов 08:00–20:00 над шоурумом: 3 дня × 6 слотов, выбран один */
const SLOT = { w: 14, d: 9, gap: 3 } as const;
const SLOTS = Array.from({ length: 18 }, (_, i) => ({ col: i % 6, row: Math.floor(i / 6) }));
const PICKED = 8;
const BUSY = new Set([1, 4, 6, 11, 13, 16]);

const slotTone = (i: number, step: number): IsoTone => {
  if (i === PICKED && step >= 0) return 'ok';
  return BUSY.has(i) ? 'signalSoft' : 'paper';
};

export function HandoverLayer({ active, step, text }: ZoneLayerProps) {
  const buyer = step >= 1 ? INSIDE_BUYER : DOOR;
  const pinTone: IsoTone = step >= 2 ? 'ok' : 'alert';
  const keyAtBuyer = step >= 3;

  return (
    <Layer active={active}>
      {/* Сетка записи на осмотр */}
      {SLOTS.map((slot, i) => (
        <IsoActor
          key={i}
          to={{
            x: SHOWROOM.x + 20 + slot.col * (SLOT.w + SLOT.gap),
            y: SHOWROOM.y + 12 + slot.row * (SLOT.d + SLOT.gap),
            z: ROOF + 4,
            o: step === 0 ? 1 : 0,
          }}
          enter="rise"
          delay={step === 0 ? i * 30 : 0}
        >
          <Prism x={0} y={0} w={SLOT.w} d={SLOT.d} h={3} tone={slotTone(i, step)} ink="hair" hatch={false} />
        </IsoActor>
      ))}

      <IsoActor to={{ ...buyer, o: step >= 0 ? 1 : 0 }} from={{ x: DOOR.x, y: STREET.y + 40 }} dur={1000} ease="out">
        <Figure role="buyer" />
      </IsoActor>
      <IsoActor to={{ ...INSIDE_ENGINEER, o: step >= 1 ? 1 : 0 }} enter="rise">
        <Figure role="staff" helmet={false} />
      </IsoActor>

      {DEFECTS.map((d, i) => (
        <IsoActor key={d.x} to={{ ...d, z: 4, o: step === 1 || step === 2 ? 1 : 0 }} enter="drop" delay={step === 1 ? 400 + i * 200 : 0}>
          <DefectPin tone={pinTone} />
        </IsoActor>
      ))}

      {/* Акт и ключ: ключ переходит от инженера к покупателю */}
      <IsoActor
        to={{
          x: keyAtBuyer ? INSIDE_BUYER.x : INSIDE_ENGINEER.x,
          y: keyAtBuyer ? INSIDE_BUYER.y : INSIDE_ENGINEER.y,
          z: 30,
          o: step === 3 ? 1 : 0,
        }}
        from={{ x: INSIDE_ENGINEER.x, y: INSIDE_ENGINEER.y, z: 30 }}
        arc={24}
        dur={900}
        delay={300}
      >
        <Key />
      </IsoActor>
      <IsoActor to={{ x: SHOWROOM.x + SHOWROOM.w - 40, y: SHOWROOM.y + SHOWROOM.d / 2, z: ROOF + 4, o: step === 3 ? 1 : 0 }} enter="pop">
        <Sheet tone="ok" lines={4} />
      </IsoActor>

      <Show on={step === 0} delay={700}>
        <IsoTag at={[SHOWROOM.x + 20 + 2 * (SLOT.w + SLOT.gap) + 7, SHOWROOM.y + 12 + SLOT.d + SLOT.gap, ROOF + 8]} tone="ok">
          {tx(text, 'slot')}
        </IsoTag>
      </Show>
      <Show on={step === 1} delay={900}>
        <IsoTag at={[DEFECTS[1].x, DEFECTS[1].y, 40]} tone="alert">
          {tx(text, 'inspection')}
        </IsoTag>
      </Show>
      <Show on={step === 2} delay={500}>
        <IsoTag at={[DEFECTS[1].x, DEFECTS[1].y, 40]} tone="ok">
          {tx(text, 'reinspection')}
        </IsoTag>
      </Show>
      <Show on={step === 3} delay={900}>
        <IsoTag at={[INSIDE_BUYER.x, INSIDE_BUYER.y, 48]} tone="brand">
          {tx(text, 'keys')}
        </IsoTag>
      </Show>
      <Show on={step === 3} delay={1300}>
        <IsoTag at={[SHOWROOM.x + SHOWROOM.w - 40, SHOWROOM.y + SHOWROOM.d / 2, ROOF + 30]}>{tx(text, 'survey')}</IsoTag>
      </Show>
    </Layer>
  );
}
