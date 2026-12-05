'use client';

import type { Vec3 } from '@/src/shared/lib/iso';
import { Beads, IsoActor, IsoBar, IsoLine, IsoTag, Prism, type IsoTone } from '@/src/shared/ui/Iso';
import { CHECKPOINT, CONTRACTOR_SPOTS, TENDER_OFFICE } from '../../model/layout';
import { Figure, Sheet, Truck } from '../parts/Props';
import { Layer, Show, between, tx, type ZoneLayerProps } from './common';

/**
 * Тендеры: подрядчики регистрируются → СБ аккредитует → ВОР и приглашения →
 * КП летят в офис → анализ КП → переторжка и победитель.
 */

const STREET_Y = 800;
/** Подрядчик №3 не проходит проверку СБ и уезжает */
const REJECTED = 2;
const ACCREDITED = [0, 1, 3] as const;

const ROOF = TENDER_OFFICE.h;
const OFFICE_TOP: Vec3 = [TENDER_OFFICE.x + TENDER_OFFICE.w / 2, TENDER_OFFICE.y + TENDER_OFFICE.d / 2, ROOF];

/** Столбцы КП на кровле офиса: три допущенных участника, высота — сумма предложения */
const BAR = { w: 16, d: 16, y: TENDER_OFFICE.y + 6 } as const;
const BAR_X = [TENDER_OFFICE.x + 14, TENDER_OFFICE.x + 46, TENDER_OFFICE.x + 78] as const;
const OFFERS = [46, 38, 54] as const;
const REBID = [40, 31, 47] as const;
const ETALON = 36;
const WINNER = 1;

const vanTone = (i: number, step: number): IsoTone => {
  if (step < 1) return 'paper';
  return i === REJECTED ? 'alertSoft' : 'okSoft';
};

export function TendersLayer({ active, step, text }: ZoneLayerProps) {
  const barH = (i: number) => (step < 4 ? 0 : step === 4 ? OFFERS[i] : REBID[i]);
  const barTone = (i: number): IsoTone => {
    if (step === 4 && i === 2) return 'alertSoft';
    if (step >= 5 && i === WINNER) return 'ok';
    return 'paper';
  };

  return (
    <Layer active={active}>
      {/* Охранник СБ у КПП */}
      <IsoActor to={{ x: CHECKPOINT.x - 10, y: CHECKPOINT.y + CHECKPOINT.d + 10, o: between(step, 1, 1) ? 1 : 0 }} enter="rise">
        <Figure role="staff" />
      </IsoActor>

      {/* Фургоны подрядчиков: подъезжают с улицы, проверенный — уезжает */}
      {CONTRACTOR_SPOTS.map((spot, i) => {
        const leaving = i === REJECTED && step >= 2;
        return (
          <IsoActor
            key={spot.join()}
            to={{ x: spot[0], y: leaving ? STREET_Y : spot[1], o: step < 0 || leaving ? 0 : 1 }}
            from={{ x: spot[0], y: STREET_Y }}
            dur={900}
            delay={step === 0 ? i * 140 : 0}
            ease="out"
          >
            <Truck van />
            <Prism x={-7} y={-26} z={24} w={14} d={14} h={3} r={7} tone={vanTone(i, step)} ink="normal" hatch={false} />
          </IsoActor>
        );
      })}

      {/* Приглашения в тендер — только аккредитованным */}
      {ACCREDITED.map((i, k) => (
        <Show key={i} on={step === 2} delay={k * 120}>
          <Beads
            route={[OFFICE_TOP, [CONTRACTOR_SPOTS[i][0], CONTRACTOR_SPOTS[i][1] - 30, 26]]}
            count={2}
            speed={60}
            phase={k / 3}
            active={active && step === 2}
          />
        </Show>
      ))}

      {/* ВОР над офисом */}
      <IsoActor to={{ x: OFFICE_TOP[0] - 40, y: OFFICE_TOP[1], z: ROOF + 6, o: between(step, 2, 3) ? 1 : 0 }} enter="pop">
        <Sheet lines={4} />
      </IsoActor>

      {/* КП летят по дуге от подрядчиков в офис */}
      {ACCREDITED.map((i, k) => {
        const [sx, sy] = CONTRACTOR_SPOTS[i];
        const inOffice = step >= 3;
        return (
          <IsoActor
            key={`kp-${i}`}
            to={{
              x: inOffice ? OFFICE_TOP[0] - 4 + k * 14 : sx,
              y: inOffice ? OFFICE_TOP[1] : sy - 20,
              z: inOffice ? ROOF + 6 : 30,
              o: step === 3 ? 1 : 0,
            }}
            from={{ x: sx, y: sy - 20, z: 30 }}
            arc={70}
            dur={900}
            delay={k * 220}
          >
            <Sheet lines={2} />
          </IsoActor>
        );
      })}

      {/* Эталонный расчёт сметчика */}
      <IsoActor to={{ x: OFFICE_TOP[0] + 44, y: OFFICE_TOP[1], z: ROOF + 6, o: step === 3 ? 1 : 0 }} enter="pop" delay={700}>
        <Sheet tone="brand" lines={3} />
      </IsoActor>

      {/* Анализ КП: столбцы участников и пунктир эталона */}
      {BAR_X.map((x, i) => (
        <IsoActor key={x} to={{ x: 0, y: 0, o: step >= 4 ? 1 : 0 }}>
          <IsoBar x={x} y={BAR.y} z={ROOF} w={BAR.w} d={BAR.d} h={barH(i)} tone={barTone(i)} delay={i * 120} dur={700} />
        </IsoActor>
      ))}
      <Show on={step >= 4}>
        <IsoLine
          points={[
            [BAR_X[0] - 6, BAR.y + BAR.d, ROOF + ETALON],
            [BAR_X[2] + BAR.w + 6, BAR.y + BAR.d, ROOF + ETALON],
          ]}
          ink="bold"
          dashed
        />
      </Show>

      {/* Протокол тендерного комитета */}
      <IsoActor to={{ x: TENDER_OFFICE.x + TENDER_OFFICE.w - 14, y: OFFICE_TOP[1], z: ROOF + 6, o: step >= 5 ? 1 : 0 }} enter="pop" delay={600}>
        <Sheet tone="ok" lines={4} />
      </IsoActor>

      {/* Бирки шагов */}
      <Show on={step === 0} delay={500}>
        <IsoTag at={[CONTRACTOR_SPOTS[0][0], CONTRACTOR_SPOTS[0][1] - 20, 28]}>{tx(text, 'egrul')}</IsoTag>
      </Show>
      <Show on={step === 1} delay={200}>
        <IsoTag at={[CHECKPOINT.x + 20, CHECKPOINT.y + 18, CHECKPOINT.h + 4]} tone="brand">
          {tx(text, 'accreditation')}
        </IsoTag>
      </Show>
      <Show on={step === 1} delay={500}>
        <IsoTag at={[CONTRACTOR_SPOTS[REJECTED][0], CONTRACTOR_SPOTS[REJECTED][1] - 20, 28]} tone="alert">
          {tx(text, 'blacklist')}
        </IsoTag>
      </Show>
      <Show on={step === 2} delay={300}>
        <IsoTag at={[OFFICE_TOP[0] - 40, OFFICE_TOP[1], ROOF + 28]}>{tx(text, 'published')}</IsoTag>
      </Show>
      <Show on={step === 3} delay={900}>
        <IsoTag at={[OFFICE_TOP[0] + 44, OFFICE_TOP[1], ROOF + 28]} tone="brand">
          {tx(text, 'etalon')}
        </IsoTag>
      </Show>
      <Show on={step === 4} delay={700}>
        <IsoTag at={[BAR_X[2] + 8, BAR.y + 8, ROOF + OFFERS[2]]} tone="alert">
          {tx(text, 'anomaly')}
        </IsoTag>
      </Show>
      <Show on={step >= 5} delay={700}>
        <IsoTag at={[BAR_X[WINNER] + 8, BAR.y + 8, ROOF + REBID[WINNER]]} tone="ok">
          {tx(text, 'winner')}
        </IsoTag>
      </Show>
    </Layer>
  );
}
