'use client';

import type { Vec3 } from '@/src/shared/lib/iso';
import { Beads, IsoActor, IsoBar, IsoTag, Prism, Pulse, type IsoTone } from '@/src/shared/ui/Iso';
import {
  CONTROL,
  FRAME,
  FRAME_TOP,
  PALLET_SPOTS,
  SALES,
  SECTION,
  SECTION_TOP,
  SERVER,
  TENDER_OFFICE,
} from '../../model/layout';
import { Layer, Show, tx, type ZoneLayerProps } from './common';

/**
 * Диспетчерская: сводная картина со всех участков → риск просрочки и неустойки по 214-ФЗ →
 * цепочка согласования с SLA → AI-ассистент на локальной модели внутри контура.
 */

const ROOF = CONTROL.h;
const TOP: Vec3 = [CONTROL.x + CONTROL.w / 2, CONTROL.y + CONTROL.d / 2, ROOF];

/** Откуда в диспетчерскую стекаются данные на общем плане */
const SOURCES: readonly Vec3[] = [
  [FRAME.x + FRAME.w / 2, FRAME.y + FRAME.d / 2, FRAME_TOP],
  [SECTION.x + SECTION.w / 2, SECTION.y + SECTION.d / 2, SECTION_TOP],
  [PALLET_SPOTS[0][0], PALLET_SPOTS[0][1], 16],
  [TENDER_OFFICE.x + 60, TENDER_OFFICE.y, TENDER_OFFICE.h],
  [SALES.x + SALES.w / 2, SALES.y, SALES.h],
];

/** Риск просрочки по корпусам: высота — сумма возможной неустойки */
const RISK: readonly { h: number; tone: IsoTone }[] = [
  { h: 18, tone: 'okSoft' },
  { h: 44, tone: 'alertSoft' },
  { h: 30, tone: 'warnSoft' },
  { h: 12, tone: 'okSoft' },
];

/** Этапы цепочки согласования: пройдено два из четырёх */
const CHAIN = 4;
const CHAIN_DONE = 2;

export function ControlLayer({ active, step, text }: ZoneLayerProps) {
  return (
    <Layer active={active}>
      {SOURCES.map((source, i) => (
        <Show key={source.join()} on={step === 0} delay={300 + i * 120}>
          <Beads route={[source, TOP]} count={2} speed={110} phase={i / SOURCES.length} active={active && step === 0} />
        </Show>
      ))}

      {RISK.map((bar, i) => (
        <IsoActor key={i} to={{ x: 0, y: 0, o: step === 1 ? 1 : 0 }}>
          <IsoBar
            x={CONTROL.x + 12 + i * 22}
            y={CONTROL.y + 24}
            z={ROOF}
            w={14}
            d={14}
            h={step === 1 ? bar.h : 0}
            tone={bar.tone}
            delay={i * 120}
            dur={700}
          />
        </IsoActor>
      ))}

      {/* Цепочка согласования: этапы загораются по очереди */}
      {Array.from({ length: CHAIN }, (_, i) => (
        <IsoActor
          key={i}
          to={{ x: CONTROL.x + 10 + i * 24, y: CONTROL.y + 30, z: ROOF + 2, o: step === 2 ? 1 : 0 }}
          enter="pop"
          delay={step === 2 ? i * 200 : 0}
        >
          <Prism x={0} y={0} w={18} d={12} h={4} r={3} tone={i < CHAIN_DONE ? 'ok' : i === CHAIN_DONE ? 'warn' : 'paper'} ink="normal" hatch={false} />
        </IsoActor>
      ))}

      {/* AI-ассистент: модель стоит в серверной заказчика */}
      <Show on={step === 3}>
        <Pulse at={[SERVER.x + SERVER.w / 2, SERVER.y + SERVER.d / 2, SERVER.h]} r={24} rings={2} active={active && step === 3} />
        <Beads
          route={[
            [SERVER.x + SERVER.w / 2, SERVER.y + SERVER.d / 2, SERVER.h],
            TOP,
          ]}
          count={2}
          speed={60}
          active={active && step === 3}
        />
      </Show>

      <Show on={step === 0} delay={1000}>
        <IsoTag at={TOP} tone="brand" lift={30}>
          {tx(text, 'dashboard')}
        </IsoTag>
      </Show>
      <Show on={step === 1} delay={700}>
        <IsoTag at={[CONTROL.x + 30, CONTROL.y + 30, ROOF + 44]} tone="alert">
          {tx(text, 'risk')}
        </IsoTag>
      </Show>
      <Show on={step === 1} delay={1000}>
        <IsoTag at={[CONTROL.x + 90, CONTROL.y + 30, ROOF + 20]} align="end">
          {tx(text, 'keyRate')}
        </IsoTag>
      </Show>
      <Show on={step === 2} delay={900}>
        <IsoTag at={[CONTROL.x + 10 + CHAIN_DONE * 24 + 9, CONTROL.y + 36, ROOF + 6]} tone="warn">
          {tx(text, 'sla')}
        </IsoTag>
      </Show>
      <Show on={step === 3} delay={300}>
        <IsoTag at={TOP} lift={64}>
          {tx(text, 'ask')}
        </IsoTag>
      </Show>
      <Show on={step === 3} delay={900}>
        <IsoTag at={TOP} tone="brand" lift={34}>
          {tx(text, 'answer')}
        </IsoTag>
      </Show>
      <Show on={step === 3} delay={1300}>
        <IsoTag at={[SERVER.x + SERVER.w / 2, SERVER.y + SERVER.d / 2, SERVER.h]} tone="ok">
          {tx(text, 'local')}
        </IsoTag>
      </Show>
    </Layer>
  );
}
