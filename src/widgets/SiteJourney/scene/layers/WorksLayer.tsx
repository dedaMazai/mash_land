'use client';

import { Beads, IsoActor, IsoTag, type IsoTone } from '@/src/shared/ui/Iso';
import { FRAME, FRAME_TOP, NORM_OFFICE, PTO_OFFICE } from '../../model/layout';
import { DefectPin, Figure, Sheet } from '../parts/Props';
import { Layer, Show, tx, type ZoneLayerProps } from './common';

/**
 * Приёмочный контроль и замечания на последней захватке корпуса:
 * сдача этапа → метка дефекта на плане → в работе → на проверке (фото после) → принято, акт →
 * отчёт о несоответствии по расширенному маршруту (руководитель, нормоконтроль).
 */

const Z = FRAME_TOP;
const DEFECT = { x: FRAME.x + 150, y: FRAME.y + FRAME.d - 40 } as const;
const ENGINEER = { x: FRAME.x + 90, y: FRAME.y + FRAME.d - 24 } as const;
const CONTRACTOR_FROM = { x: FRAME.x + 40, y: FRAME.y + 60 } as const;
const CONTRACTOR_AT = { x: DEFECT.x - 16, y: DEFECT.y + 18 } as const;

const PIN_TONE: readonly IsoTone[] = ['alert', 'alert', 'warn', 'warnSoft', 'ok', 'ok'];

export function WorksLayer({ active, step, text }: ZoneLayerProps) {
  const pinTone = PIN_TONE[Math.max(step, 0)] ?? 'alert';
  const contractor = step >= 2 && step <= 3 ? CONTRACTOR_AT : CONTRACTOR_FROM;
  const roofTop = { x: FRAME.x + FRAME.w / 2, y: FRAME.y + FRAME.d / 2 };

  return (
    <Layer active={active}>
      {/* Подрядчик сдаёт захватку, затем идёт устранять дефект */}
      <IsoActor to={{ ...contractor, z: Z, o: step >= 0 && step <= 4 ? 1 : 0 }} dur={900} enter="rise">
        <Figure role="contractor" />
      </IsoActor>

      {/* Инженер стройконтроля фиксирует дефект */}
      <IsoActor to={{ ...ENGINEER, z: Z, o: step >= 1 && step <= 4 ? 1 : 0 }} enter="rise" delay={step === 1 ? 100 : 0}>
        <Figure role="staff" />
      </IsoActor>

      {/* Метка дефекта: цвет — статус замечания */}
      <IsoActor to={{ ...DEFECT, z: Z, o: step >= 1 && step <= 4 ? 1 : 0 }} enter="drop" delay={step === 1 ? 350 : 0} dur={650}>
        <DefectPin tone={pinTone} />
      </IsoActor>

      {/* Фото «после устранения» */}
      <IsoActor to={{ x: DEFECT.x + 26, y: DEFECT.y, z: Z + 18, o: step === 3 ? 1 : 0 }} enter="pop">
        <Sheet tone="glass" lines={0} />
      </IsoActor>

      {/* Акт приёмки по шаблону */}
      <IsoActor to={{ x: roofTop.x - 40, y: roofTop.y, z: Z + 6, o: step === 4 ? 1 : 0 }} enter="pop" delay={400}>
        <Sheet tone="ok" lines={4} />
      </IsoActor>

      {/* Отчёт о несоответствии: уходит на утверждение руководителю и в нормоконтроль */}
      <IsoActor
        to={{
          x: step >= 5 ? NORM_OFFICE.x + NORM_OFFICE.w / 2 : DEFECT.x,
          y: step >= 5 ? NORM_OFFICE.y + NORM_OFFICE.d / 2 : DEFECT.y,
          z: step >= 5 ? NORM_OFFICE.h + 4 : Z + 10,
          o: step >= 5 ? 1 : 0,
        }}
        from={{ x: DEFECT.x, y: DEFECT.y, z: Z + 10 }}
        arc={120}
        dur={1400}
        delay={300}
      >
        <Sheet tone="alertSoft" lines={4} />
      </IsoActor>
      <Show on={step >= 5} delay={200}>
        <Beads
          route={[
            [DEFECT.x, DEFECT.y, Z],
            [PTO_OFFICE.x + PTO_OFFICE.w / 2, PTO_OFFICE.y + PTO_OFFICE.d / 2, PTO_OFFICE.h],
            [NORM_OFFICE.x + NORM_OFFICE.w / 2, NORM_OFFICE.y + NORM_OFFICE.d / 2, NORM_OFFICE.h],
          ]}
          count={3}
          speed={90}
          tone="brand"
          active={active && step >= 5}
        />
      </Show>

      <Show on={step === 0} delay={500}>
        <IsoTag at={[contractor.x, contractor.y, Z + 30]}>{tx(text, 'handover')}</IsoTag>
      </Show>
      <Show on={step === 1} delay={900}>
        <IsoTag at={[DEFECT.x, DEFECT.y, Z + 40]} tone="alert">
          {tx(text, 'remark')}
        </IsoTag>
      </Show>
      <Show on={step === 2} delay={700}>
        <IsoTag at={[DEFECT.x, DEFECT.y, Z + 40]} tone="warn">
          {tx(text, 'inWork')}
        </IsoTag>
      </Show>
      <Show on={step === 3} delay={400}>
        <IsoTag at={[DEFECT.x + 26, DEFECT.y, Z + 44]}>{tx(text, 'review')}</IsoTag>
      </Show>
      <Show on={step === 4} delay={600}>
        <IsoTag at={[roofTop.x - 40, roofTop.y, Z + 30]} tone="ok">
          {tx(text, 'accepted')}
        </IsoTag>
      </Show>
      <Show on={step >= 5} delay={900}>
        <IsoTag at={[PTO_OFFICE.x + PTO_OFFICE.w / 2, PTO_OFFICE.y + PTO_OFFICE.d / 2, PTO_OFFICE.h + 6]} tone="brand">
          {tx(text, 'manager')}
        </IsoTag>
      </Show>
      <Show on={step >= 5} delay={1500}>
        <IsoTag at={[NORM_OFFICE.x + NORM_OFFICE.w / 2, NORM_OFFICE.y + NORM_OFFICE.d / 2, NORM_OFFICE.h + 30]} tone="ok">
          {tx(text, 'norm')}
        </IsoTag>
      </Show>
    </Layer>
  );
}
