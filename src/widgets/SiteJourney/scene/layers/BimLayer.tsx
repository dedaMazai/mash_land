'use client';

import { IsoTag } from '@/src/shared/ui/Iso';
import { FLOOR_H, NEXT_PHASE, NEXT_PHASE_FLOORS } from '../../model/layout';
import { Layer, Show, tx, type ZoneLayerProps } from './common';

/** 3D-модели из Revit — блок в разработке: на сцене только пунктирный «призрак» следующей очереди */
export function BimLayer({ active, step, text }: ZoneLayerProps) {
  return (
    <Layer active={active}>
      <Show on={step >= 0} delay={400}>
        <IsoTag at={[NEXT_PHASE.x + NEXT_PHASE.w / 2, NEXT_PHASE.y + NEXT_PHASE.d / 2, NEXT_PHASE_FLOORS * FLOOR_H]} tone="brand">
          {tx(text, 'soon')}
        </IsoTag>
      </Show>
    </Layer>
  );
}
