'use client';

import { IsoActor, IsoTag, Pulse } from '@/src/shared/ui/Iso';
import { SECTION, SECTION_COLS, SECTION_TOP } from '../../model/layout';
import { CRITICAL_CELL } from '../../model/state';
import { sectionCell } from '../parts/Building';
import { Figure, Sheet } from '../parts/Props';
import { Layer, Show, tx, type ZoneLayerProps } from './common';

/**
 * Внутренняя приёмка: фасад готовой секции — шахматка (цвета ячеек считает model/state) →
 * выделили два этажа и создали приёмки разом → критический дефект краснит помещение →
 * устранили, помещения готовы к передаче, SNAG-лист.
 */

const FACE_Y = SECTION.y + SECTION.d;
const ENGINEER = { x: SECTION.x + 70, y: FACE_Y + 26 } as const;

export function ReadinessLayer({ active, step, text }: ZoneLayerProps) {
  const critical = sectionCell(CRITICAL_CELL.col, CRITICAL_CELL.floor);
  const selectedRow = sectionCell(SECTION_COLS - 1, 4);

  return (
    <Layer active={active}>
      <IsoActor to={{ ...ENGINEER, o: step >= 1 ? 1 : 0 }} enter="rise">
        <Figure role="staff" />
      </IsoActor>

      <Show on={step === 2} delay={300}>
        <Pulse at={[critical.cx, FACE_Y + 4, critical.cz]} r={14} tone="alert" rings={2} active={active && step === 2} />
      </Show>

      {/* SNAG-лист по замечаниям текущего круга осмотра */}
      <IsoActor to={{ x: ENGINEER.x + 30, y: ENGINEER.y, z: 4, o: step === 3 ? 1 : 0 }} enter="pop" delay={500}>
        <Sheet tone="ok" lines={4} />
      </IsoActor>

      <Show on={step === 0} delay={400}>
        {/* Правее и ближе к зрителю, чем парапет с надписью корпуса — не наезжает на неё */}
        <IsoTag at={[SECTION.x + SECTION.w * 0.68, SECTION.y + SECTION.d * 0.66, SECTION_TOP + 6]}>{tx(text, 'chess')}</IsoTag>
      </Show>
      <Show on={step === 1} delay={500}>
        <IsoTag at={[selectedRow.x1, FACE_Y, selectedRow.z1 + 4]} tone="brand">
          {tx(text, 'mass')}
        </IsoTag>
      </Show>
      <Show on={step === 2} delay={600}>
        <IsoTag at={[critical.cx, FACE_Y, critical.z1 + 4]} tone="alert">
          {tx(text, 'critical')}
        </IsoTag>
      </Show>
      <Show on={step === 3} delay={600}>
        <IsoTag at={[ENGINEER.x + 30, ENGINEER.y, 30]} tone="ok">
          {tx(text, 'ready')}
        </IsoTag>
      </Show>
    </Layer>
  );
}
