import { memo } from 'react';
import { IsoGroup, IsoLabel, IsoLine, Plate } from '@/src/shared/ui/Iso';
import { DRIVEWAY, GATE, PLAZA, SITE, STREET } from '../../model/layout';

interface GroundProps {
  dimSite: boolean;
  dimPlaza: boolean;
  street: string;
}

const LANE_DASH = 60;

/** Земля: грунт площадки за забором, тротуар и улица перед ней, проезд от ворот */
function GroundBase({ dimSite, dimPlaza, street }: GroundProps) {
  const laneY = STREET.y + STREET.d / 2;
  const dashes: number[] = [];
  for (let x = STREET.x + 30; x < STREET.x + STREET.w - LANE_DASH; x += LANE_DASH * 2) dashes.push(x);

  return (
    <g aria-hidden="true">
      <IsoGroup dim={dimPlaza}>
        <Plate {...STREET} tone="asphalt" ink="hair" />
        {dashes.map((x) => (
          <IsoLine key={x} points={[[x, laneY, 0], [x + LANE_DASH, laneY, 0]]} ink="hair" />
        ))}
        <IsoLabel at={[STREET.x + 60, STREET.y + STREET.d - 14, 0]} face="top" size={10}>
          {street}
        </IsoLabel>
        <Plate {...PLAZA} tone="pavement" ink="hair" />
      </IsoGroup>
      <IsoGroup dim={dimSite}>
        <Plate {...SITE} tone="soil" ink="normal" />
        {/* Проезд от ворот: укатанная колея внутрь площадки */}
        <Plate {...DRIVEWAY} tone="asphalt" ink="hair" />
        <Plate x={GATE.x0 + 10} y={SITE.d} w={GATE.x1 - GATE.x0 - 20} d={PLAZA.y - SITE.d + PLAZA.d} tone="asphalt" ink="hair" />
      </IsoGroup>
    </g>
  );
}

export const Ground = memo(GroundBase);
