'use client';

import { Beads, IsoActor, IsoTag, type IsoTone } from '@/src/shared/ui/Iso';
import { PALLET_SPOTS, PTO_OFFICE, TRUCK_STOP, WAREHOUSE } from '../../model/layout';
import { DefectPin, Figure, Pallet, Truck } from '../parts/Props';
import { Layer, Show, tx, type ZoneLayerProps } from './common';

/**
 * Входной контроль материалов: грузовик привозит партию → запись на осмотр, инспектор идёт к партии →
 * осмотр по чек-листу находит нарушение → повторный осмотр, партия принята и даёт «принятый объём».
 */

const STREET_Y = 800;
/** Паллета без паспорта качества */
const FLAWED = 1;
const PALLET_H = 15;

const palletTone = (i: number, step: number): IsoTone => {
  if (step === 2 && i === FLAWED) return 'alertSoft';
  if (step >= 3) return 'okSoft';
  return 'paper';
};

export function MaterialsLayer({ active, step, text }: ZoneLayerProps) {
  const truckGone = step >= 3;
  const flawed = PALLET_SPOTS[FLAWED];
  const inspectorAt = step >= 1 ? { x: flawed[0] + 10, y: flawed[1] + 34 } : { x: WAREHOUSE.x + 60, y: WAREHOUSE.y + WAREHOUSE.d + 20 };

  return (
    <Layer active={active}>
      {/* Грузовик с партией: въезжает с улицы, после приёмки уезжает */}
      <IsoActor
        to={{ x: TRUCK_STOP[0], y: truckGone ? STREET_Y : TRUCK_STOP[1], o: step < 0 || truckGone ? 0 : 1 }}
        from={{ x: TRUCK_STOP[0], y: STREET_Y }}
        dur={1300}
        ease="out"
      >
        <Truck />
      </IsoActor>

      {/* Паллеты перелетают с платформы на площадку входного контроля */}
      {PALLET_SPOTS.map((spot, i) => (
        <IsoActor
          key={spot.join()}
          to={{ x: spot[0] + 15, y: spot[1] + 13, o: step >= 0 ? 1 : 0 }}
          from={{ x: TRUCK_STOP[0], y: TRUCK_STOP[1] - 30, z: 12 }}
          arc={40}
          dur={650}
          delay={step === 0 ? 1100 + i * 180 : 0}
        >
          <Pallet tone={palletTone(i, step)} />
        </IsoActor>
      ))}

      {/* Инспектор: идёт со склада к партии в свой слот */}
      <IsoActor to={{ ...inspectorAt, o: step >= 1 ? 1 : 0 }} dur={900} enter="rise">
        <Figure role="staff" />
      </IsoActor>

      {/* Нарушение — замечание на паллете */}
      <IsoActor
        to={{ x: flawed[0] + 15, y: flawed[1] + 13, z: PALLET_H, o: step === 2 ? 1 : 0 }}
        enter="drop"
        delay={step === 2 ? 300 : 0}
      >
        <DefectPin tone="alert" />
      </IsoActor>

      {/* Принятый объём уходит в накопительный отчёт штаба ПТО */}
      <Show on={step === 3} delay={500}>
        <Beads
          route={[
            [flawed[0] + 20, flawed[1], PALLET_H + 6],
            [PTO_OFFICE.x + 30, PTO_OFFICE.y + PTO_OFFICE.d, PTO_OFFICE.h],
          ]}
          count={3}
          speed={70}
          tone="ok"
          active={active && step === 3}
        />
      </Show>

      <Show on={step === 0} delay={1700}>
        <IsoTag at={[PALLET_SPOTS[2][0] + 15, PALLET_SPOTS[2][1] + 13, PALLET_H + 4]}>{tx(text, 'batch')}</IsoTag>
      </Show>
      <Show on={step === 1} delay={600}>
        <IsoTag at={[inspectorAt.x, inspectorAt.y, 26]} tone="brand">
          {tx(text, 'slot')}
        </IsoTag>
      </Show>
      <Show on={step === 2} delay={700}>
        <IsoTag at={[flawed[0] + 15, flawed[1] + 13, PALLET_H + 34]} tone="alert">
          {tx(text, 'violation')}
        </IsoTag>
      </Show>
      <Show on={step === 3} delay={400}>
        <IsoTag at={[PALLET_SPOTS[0][0] + 15, PALLET_SPOTS[0][1] + 13, PALLET_H + 4]} tone="ok">
          {tx(text, 'accepted')}
        </IsoTag>
      </Show>
    </Layer>
  );
}
