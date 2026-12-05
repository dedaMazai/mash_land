'use client';

import { Beads, IsoActor, IsoTag, Prism } from '@/src/shared/ui/Iso';
import { SALES, SHOWROOM, STREET } from '../../model/layout';
import { Figure, Key, Sheet } from '../parts/Props';
import { Layer, Show, tx, type ZoneLayerProps } from './common';

/**
 * Сделка: бронь и онлайн-оплата → документы покупателя (паспорт по скану, один документ вернули) →
 * запись на подписание → регистрация, эскроу → второе бронирование того же помещения невозможно,
 * сделка уходит к передаче ключей.
 */

const DOOR = { x: SALES.x + 50, y: SALES.y + SALES.d + 14 } as const;
const INSIDE = { x: SALES.x + 60, y: SALES.y + 36 } as const;
const ROOF = SALES.h;
const TOP = { x: SALES.x + SALES.w / 2, y: SALES.y + SALES.d / 2 } as const;
const BANK: [number, number, number] = [SALES.x - 60, STREET.y + 40, 0];
const DOCS = [
  { dx: -40, tone: 'okSoft' },
  { dx: -16, tone: 'okSoft' },
  { dx: 8, tone: 'alertSoft' },
] as const;

export function SalesLayer({ active, step, text }: ZoneLayerProps) {
  const buyer = step >= 2 ? INSIDE : DOOR;
  return (
    <Layer active={active}>
      <IsoActor
        to={{ ...buyer, o: step >= 0 && step <= 3 ? 1 : 0 }}
        from={{ x: DOOR.x, y: STREET.y + 40 }}
        dur={1000}
        ease="out"
      >
        <Figure role="buyer" />
      </IsoActor>
      <IsoActor to={{ x: INSIDE.x + 26, y: INSIDE.y - 8, o: step === 2 ? 1 : 0 }} enter="rise">
        <Figure role="staff" helmet={false} />
      </IsoActor>

      {/* Оплата брони: ответ банка подтверждает платёж сам */}
      <Show on={step === 0} delay={400}>
        <Beads route={[BANK, [DOOR.x, DOOR.y, 10]]} count={2} speed={70} tone="ok" active={active && step === 0} />
      </Show>

      {/* Пакет документов покупателя: каждый проверяется отдельно */}
      {DOCS.map((doc, i) => (
        <IsoActor
          key={doc.dx}
          to={{ x: TOP.x + doc.dx, y: TOP.y, z: ROOF + 6, o: step === 1 ? 1 : 0 }}
          from={{ x: DOOR.x, y: DOOR.y, z: 14 }}
          arc={40}
          dur={700}
          delay={step === 1 ? i * 180 : 0}
        >
          <Sheet tone={doc.tone} lines={3} />
        </IsoActor>
      ))}

      {/* Эскроу-счёт */}
      <IsoActor to={{ x: TOP.x + 30, y: TOP.y, z: ROOF, o: step === 3 ? 1 : 0 }} enter="drop">
        <Prism x={-10} y={-10} w={20} d={20} h={16} r={3} tone="brand" ink="normal" hatch={false} />
      </IsoActor>

      {/* Помещение в сделке: второй покупатель получает отказ */}
      <IsoActor to={{ x: DOOR.x + 60, y: DOOR.y + 6, o: step === 4 ? 1 : 0 }} from={{ x: DOOR.x + 60, y: STREET.y + 40 }} dur={900} ease="out">
        <Figure role="buyer" />
      </IsoActor>
      <IsoActor to={{ x: TOP.x, y: TOP.y, z: ROOF + 10, o: step === 4 ? 1 : 0 }} enter="pop">
        <Key />
      </IsoActor>
      <Show on={step === 4} delay={700}>
        <Beads
          route={[
            [TOP.x, TOP.y, ROOF + 10],
            [SHOWROOM.x + 30, SHOWROOM.y + SHOWROOM.d / 2, SHOWROOM.h + 10],
          ]}
          count={2}
          speed={60}
          active={active && step === 4}
        />
      </Show>

      <Show on={step === 0} delay={1000}>
        <IsoTag at={[DOOR.x, DOOR.y, 30]} tone="ok">
          {tx(text, 'paid')}
        </IsoTag>
      </Show>
      <Show on={step === 1} delay={700}>
        <IsoTag at={[TOP.x - 28, TOP.y, ROOF + 32]} tone="brand">
          {tx(text, 'scan')}
        </IsoTag>
      </Show>
      <Show on={step === 1} delay={1000}>
        <IsoTag at={[TOP.x + 8, TOP.y, ROOF + 32]} tone="alert" lift={72}>
          {tx(text, 'rejected')}
        </IsoTag>
      </Show>
      <Show on={step === 2} delay={600}>
        <IsoTag at={[INSIDE.x + 10, INSIDE.y, ROOF + 6]}>{tx(text, 'signing')}</IsoTag>
      </Show>
      <Show on={step === 3} delay={500}>
        <IsoTag at={[TOP.x + 30, TOP.y, ROOF + 18]} tone="brand">
          {tx(text, 'escrow')}
        </IsoTag>
      </Show>
      <Show on={step === 4} delay={800}>
        <IsoTag at={[DOOR.x + 60, DOOR.y + 6, 30]} tone="alert">
          {tx(text, 'oneDeal')}
        </IsoTag>
      </Show>
    </Layer>
  );
}
