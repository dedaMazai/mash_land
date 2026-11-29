import { Beacon, IsoGroup, IsoLabel, Plate } from '@/src/shared/ui/Iso';
import {
  APRON,
  DEPOT,
  FORECAST_YARD,
  PARKING,
  PARKING_COLS,
  PARKING_ROWS,
  PARKING_SPOT,
  ROAD,
  RUNWAY,
  RUNWAY_CENTER_Y,
  SERVICE_ROAD_Y,
  STANDS,
  STAND_CENTER_Y,
  TAXIWAY,
} from '../../model/layout';

const RUNWAY_DASH = { w: 36, gap: 34, d: 3 } as const;
const THRESHOLD_BARS = 6;
const EDGE_LIGHT_STEP = 100;
const ROAD_DASH = { w: 22, gap: 22 } as const;
const APPROACH_LIGHTS = 5;

interface GroundProps {
  dimAirfield: boolean;
  dimApron: boolean;
  dimParking: boolean;
  dimRoad: boolean;
  dimForecast: boolean;
}

/** Всё, что лежит на земле: рисуется первым слоем */
export function Ground({ dimAirfield, dimApron, dimParking, dimRoad, dimForecast }: GroundProps) {
  const runwayDashes: number[] = [];
  for (let x = RUNWAY.x + 160; x < RUNWAY.x + RUNWAY.w - 160; x += RUNWAY_DASH.w + RUNWAY_DASH.gap) runwayDashes.push(x);

  const roadDashes: number[] = [];
  for (let x = ROAD.x + 10; x < ROAD.x + ROAD.w - 10; x += ROAD_DASH.w + ROAD_DASH.gap) roadDashes.push(x);

  const edgeLights: number[] = [];
  for (let x = RUNWAY.x + 20; x <= RUNWAY.x + RUNWAY.w - 20; x += EDGE_LIGHT_STEP) edgeLights.push(x);

  return (
    <g>
      {/* Лётное поле: трава, ВПП, рулёжка */}
      <IsoGroup dim={dimAirfield}>
        <Plate x={-40} y={TAXIWAY.y + TAXIWAY.d + 10} w={1480} d={RUNWAY.y - TAXIWAY.y - TAXIWAY.d - 20} r={10} tone="grass" ink="hair" />
        <Plate x={-40} y={RUNWAY.y + RUNWAY.d + 10} w={1480} d={70} r={10} tone="grass" ink="hair" />

        <Plate x={RUNWAY.x} y={RUNWAY.y} w={RUNWAY.w} d={RUNWAY.d} r={4} tone="asphalt" />
        {runwayDashes.map((x) => (
          <Plate key={x} x={x} y={RUNWAY_CENTER_Y - RUNWAY_DASH.d / 2} w={RUNWAY_DASH.w} d={RUNWAY_DASH.d} tone="mark" ink="none" />
        ))}
        {Array.from({ length: THRESHOLD_BARS }, (_, i) => (
          <g key={i}>
            <Plate x={RUNWAY.x + 20} y={RUNWAY.y + 8 + i * 10} w={60} d={5} tone="mark" ink="none" />
            <Plate x={RUNWAY.x + RUNWAY.w - 80} y={RUNWAY.y + 8 + i * 10} w={60} d={5} tone="mark" ink="none" />
          </g>
        ))}
        <IsoLabel at={[RUNWAY.x + 100, RUNWAY_CENTER_Y + 8, 0]} face="top" size={18}>
          06R
        </IsoLabel>
        <IsoLabel at={[RUNWAY.x + RUNWAY.w - 136, RUNWAY_CENTER_Y + 8, 0]} face="top" size={18}>
          24L
        </IsoLabel>

        {/* Рулёжка и соединения */}
        <Plate x={TAXIWAY.x} y={TAXIWAY.y} w={TAXIWAY.w} d={TAXIWAY.d} r={4} tone="asphalt" />
        <Plate x={TAXIWAY.x + 20} y={TAXIWAY.y + TAXIWAY.d} w={30} d={RUNWAY.y - TAXIWAY.y - TAXIWAY.d} tone="asphalt" ink="hair" />
        <Plate x={TAXIWAY.x + TAXIWAY.w - 50} y={TAXIWAY.y + TAXIWAY.d} w={30} d={RUNWAY.y - TAXIWAY.y - TAXIWAY.d} tone="asphalt" ink="hair" />
        <Plate x={TAXIWAY.x + 10} y={TAXIWAY.y + TAXIWAY.d / 2 - 1} w={TAXIWAY.w - 20} d={2} tone="warn" ink="none" />

        {edgeLights.map((x, i) => (
          <g key={x}>
            <Beacon at={[x, RUNWAY.y - 3, 0]} size={1.4} tone="lit" period={2.4} delay={i * 0.12} />
            <Beacon at={[x, RUNWAY.y + RUNWAY.d + 3, 0]} size={1.4} tone="lit" period={2.4} delay={i * 0.12} />
          </g>
        ))}
        {/* «Бегущий огонь» системы приближения */}
        {Array.from({ length: APPROACH_LIGHTS }, (_, i) => (
          <Beacon key={i} at={[RUNWAY.x - 24 - i * 22, RUNWAY_CENTER_Y, 0]} size={1.8} tone="signal" period={1.2} delay={(APPROACH_LIGHTS - i) * 0.12} />
        ))}
      </IsoGroup>

      {/* Перрон и служебная дорога */}
      <IsoGroup dim={dimApron}>
        <Plate x={APRON.x} y={APRON.y} w={APRON.w} d={APRON.d} r={6} tone="asphalt" />
        <Plate x={APRON.x + 30} y={APRON.y + APRON.d} w={30} d={TAXIWAY.y - APRON.y - APRON.d} tone="asphalt" ink="hair" />
        <Plate x={APRON.x + APRON.w - 80} y={APRON.y + APRON.d} w={30} d={TAXIWAY.y - APRON.y - APRON.d} tone="asphalt" ink="hair" />
        <Plate x={APRON.x} y={SERVICE_ROAD_Y - 9} w={APRON.w + 210} d={18} r={4} tone="asphalt" ink="hair" />
        <Plate x={DEPOT.x} y={DEPOT.y} w={DEPOT.w} d={DEPOT.d} r={4} tone="asphalt" ink="hair" />
        {STANDS.map((x, i) => (
          <g key={x}>
            {/* Осевая линия заруливания и номер стоянки */}
            <Plate x={x - 1} y={APRON.y + 8} w={2} d={STAND_CENTER_Y + 70 - APRON.y} tone="warn" ink="none" />
            <IsoLabel at={[x + 8, STAND_CENTER_Y + 80, 0]} face="top" size={11}>
              {`${i + 11}`}
            </IsoLabel>
          </g>
        ))}
      </IsoGroup>

      {/* Площадка аналитики (ИИ-прогноз) */}
      <IsoGroup dim={dimForecast}>
        <Plate x={FORECAST_YARD.x} y={FORECAST_YARD.y} w={FORECAST_YARD.w} d={FORECAST_YARD.d} r={8} tone="paper" dashed />
      </IsoGroup>

      {/* Подъездная дорога */}
      <IsoGroup dim={dimRoad}>
        <Plate x={ROAD.x} y={ROAD.y} w={ROAD.w} d={ROAD.d} r={4} tone="asphalt" />
        {roadDashes.map((x) => (
          <Plate key={x} x={x} y={ROAD.y + ROAD.d / 2 - 1} w={ROAD_DASH.w} d={2} tone="mark" ink="none" />
        ))}
      </IsoGroup>

      {/* Парковка */}
      <IsoGroup dim={dimParking}>
        <Plate x={PARKING.x} y={PARKING.y} w={PARKING.w} d={PARKING.d} r={6} tone="asphalt" />
        <Plate x={PARKING.x + PARKING.w - 46} y={PARKING.y + PARKING.d} w={32} d={ROAD.y - PARKING.y - PARKING.d} tone="asphalt" ink="hair" />
        {PARKING_ROWS.map((rowY) =>
          Array.from({ length: PARKING_COLS }, (_, col) => (
            <Plate
              key={`${rowY}-${col}`}
              x={PARKING.x + 14 + col * (PARKING_SPOT.w + PARKING_SPOT.gap)}
              y={rowY}
              w={PARKING_SPOT.w}
              d={PARKING_SPOT.d}
              tone="asphalt"
              ink="hair"
              dashed
            />
          )),
        )}
      </IsoGroup>
    </g>
  );
}
