'use client';

import { IsoActor, IsoTag, Panel, Prism, Pulse, type IsoTone } from '@/src/shared/ui/Iso';
import { FRAME, FRAME_TOP, PTO_OFFICE, SERVER } from '../../model/layout';
import { DefectPin, Figure, PHONE, Phone, onPhone } from '../parts/Props';
import { Layer, Show, tx, type ZoneLayerProps } from './common';

/**
 * Мобильное приложение на этаже: телефон «вырастает» рядом с инженером → фото с разметкой и голосом →
 * связи нет, действия копятся в очереди → сеть появилась, очередь уходит в серверную по порядку →
 * push второму инженеру.
 */

const Z = FRAME_TOP;
const ENGINEER = { x: FRAME.x + 50, y: FRAME.y + FRAME.d - 26 } as const;
const PHONE_AT = { x: ENGINEER.x + 34, y: ENGINEER.y + 2 } as const;
const DEFECT = { x: ENGINEER.x - 30, y: ENGINEER.y - 34 } as const;
/** Очередь: фото → замечание → статусы → приёмка. Отправляется в этом порядке */
const QUEUE: readonly IsoTone[] = ['glass', 'alertSoft', 'warnSoft', 'okSoft'];
const SERVER_TOP = { x: SERVER.x + SERVER.w / 2, y: SERVER.y + SERVER.d / 2, z: SERVER.h } as const;
/** Второй инженер — у штаба ПТО */
const COLLEAGUE = { x: PTO_OFFICE.x + 40, y: PTO_OFFICE.y + PTO_OFFICE.d + 22 } as const;

/** Строки списка на экране телефона: [отступ снизу, ширина, тон] */
const LIST_ROWS: readonly [number, number, IsoTone][] = [
  [48, 24, 'brand'],
  [38, 26, 'glass'],
  [28, 20, 'glass'],
  [18, 24, 'glass'],
];

function Screen({ step }: { step: number }) {
  const photo = step >= 1;
  return (
    <>
      {!photo &&
        LIST_ROWS.map(([v, w, tone]) => (
          <Panel
            key={v}
            tone={tone}
            ink="hair"
            points={[onPhone(2, v), onPhone(2 + w, v), onPhone(2 + w, v + 6), onPhone(2, v + 6)]}
          />
        ))}
      {photo && (
        <>
          {/* Снимок дефекта и рамка разметки */}
          <Panel tone="glass" ink="hair" points={[onPhone(1, 22), onPhone(29, 22), onPhone(29, 56), onPhone(1, 56)]} />
          <Panel tone="alert" ink="none" points={[onPhone(9, 32), onPhone(21, 32), onPhone(21, 44), onPhone(9, 44)]} />
          <Panel tone="ghost" ink="bold" points={[onPhone(7, 30), onPhone(23, 30), onPhone(23, 46), onPhone(7, 46)]} />
          {/* Кнопка голосового ввода */}
          <Panel tone="brand" ink="none" points={[onPhone(11, 9), onPhone(19, 9), onPhone(19, 16), onPhone(11, 16)]} />
        </>
      )}
    </>
  );
}

export function MobileLayer({ active, step, text }: ZoneLayerProps) {
  const sent = step >= 3;
  return (
    <Layer active={active}>
      <IsoActor to={{ ...ENGINEER, z: Z, o: step >= 0 ? 1 : 0 }} enter="rise">
        <Figure role="staff" />
      </IsoActor>

      {/* Телефон вырастает рядом с инженером */}
      <IsoActor to={{ ...PHONE_AT, z: Z, o: step >= 0 && step <= 2 ? 1 : 0, s: step >= 0 && step <= 2 ? 1 : 0.4 }} enter="pop" dur={700} delay={step === 0 ? 250 : 0}>
        <Phone>
          <Screen step={step} />
        </Phone>
      </IsoActor>

      <IsoActor to={{ ...DEFECT, z: Z, o: step >= 1 ? 1 : 0 }} enter="drop" delay={step === 1 ? 300 : 0}>
        <DefectPin tone="alert" />
      </IsoActor>

      {/* Очередь изменений: копится у телефона без сети, потом улетает в серверную по порядку */}
      {QUEUE.map((tone, i) => (
        <IsoActor
          key={tone}
          to={{
            x: sent ? SERVER_TOP.x - 18 + i * 12 : PHONE_AT.x + PHONE.w / 2 + 12,
            y: sent ? SERVER_TOP.y : PHONE_AT.y,
            z: sent ? SERVER_TOP.z + 2 : Z + 6 + i * 9,
            o: step >= 2 && step <= 3 ? 1 : 0,
          }}
          enter="drop"
          arc={sent ? 110 : 0}
          dur={sent ? 1100 : 500}
          delay={step === 2 ? 400 + i * 260 : step === 3 ? 500 + i * 320 : 0}
        >
          <Prism x={-5} y={-5} w={10} d={10} h={7} tone={tone} ink="normal" hatch={false} />
        </IsoActor>
      ))}

      {/* Второй инженер получает push */}
      <IsoActor to={{ ...COLLEAGUE, o: step === 4 ? 1 : 0 }} enter="rise">
        <Figure role="staff" />
      </IsoActor>
      <Show on={step === 4} delay={200}>
        <Pulse at={[COLLEAGUE.x, COLLEAGUE.y, 0]} r={16} rings={2} active={active && step === 4} />
      </Show>
      <Show on={step >= 3}>
        <Pulse at={[SERVER_TOP.x, SERVER_TOP.y, SERVER_TOP.z]} r={22} tone="ok" active={active && step >= 3} />
      </Show>

      <Show on={step === 0} delay={700}>
        <IsoTag at={[PHONE_AT.x, PHONE_AT.y, Z + PHONE.h + 6]} tone="brand">
          {tx(text, 'app')}
        </IsoTag>
      </Show>
      <Show on={step === 1} delay={500}>
        <IsoTag at={[DEFECT.x, DEFECT.y, Z + 36]}>{tx(text, 'voice')}</IsoTag>
      </Show>
      <Show on={step === 2} delay={300}>
        <IsoTag at={[PHONE_AT.x, PHONE_AT.y, Z + PHONE.h + 6]} tone="warn">
          {tx(text, 'offline')}
        </IsoTag>
      </Show>
      <Show on={step === 3} delay={1600}>
        <IsoTag at={[SERVER_TOP.x, SERVER_TOP.y, SERVER_TOP.z + 26]} tone="ok">
          {tx(text, 'synced')}
        </IsoTag>
      </Show>
      <Show on={step === 4} delay={500}>
        <IsoTag at={[COLLEAGUE.x, COLLEAGUE.y, 30]} tone="brand">
          {tx(text, 'push')}
        </IsoTag>
      </Show>
    </Layer>
  );
}
