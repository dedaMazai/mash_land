'use client';

import { useCallback, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import type { FocusRect } from '@/src/shared/lib/iso';
import { IsoGroup, IsoScene } from '@/src/shared/ui/Iso';
import { FLOOR_RECT, STANDS, STAND_CENTER_Y } from '../model/layout';
import type { SceneLabels } from '../model/labels';
import { isDimmed, type Zone } from '../model/zones';
import { useIsoCamera } from '../lib/useIsoCamera';
import { Aircraft, Placed } from './parts/Aircraft';
import { Hangar, Hub, JetBridges, Office, Terminal, Tower } from './parts/Buildings';
import { Ground } from './parts/Ground';
import { RoadTraffic, Takeoff } from './layers/Ambient';
import { AodbLayer, CoreonLayer, RmsLayer, ServiceVehicles } from './layers/ApronLayers';
import { InformingInterior, TwinLayer } from './layers/TerminalLayers';
import {
  DepartmentTags,
  ErpLayer,
  ForecastLayer,
  GisLayer,
  ParkedCars,
  ParkingLayer,
  ParkingMarks,
  RosaLayer,
  TaxiingAircraft,
} from './layers/FieldLayers';
import { useStepper } from './layers/common';
import cls from './AirportScene.module.scss';

const STAND_POSE = { axis: 'y', sign: -1 } as const;
const ERP_FLOOR_MS = 1400;

interface AirportSceneProps {
  zone: Zone;
  focus: FocusRect;
  labels: SceneLabels;
  className?: string;
}

/**
 * Изометрический аэропорт. Камера летает между зонами, объекты вне фокуса
 * гаснут, слой текущей зоны проявляется со своей анимацией.
 */
export function AirportScene({ zone, focus, labels, className }: AirportSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const reduced = useReducedMotion() ?? false;
  // Слои и затемнение переключаются после приземления камеры: в полёте сцена неподвижна
  const [shown, setShown] = useState(zone);
  const onSettled = useCallback(() => setShown(zone), [zone]);
  const viewBox = useIsoCamera({
    containerRef,
    svgRef,
    bounds: zone.camera,
    focus,
    instant: reduced,
    flyingClass: cls.flying,
    onSettled,
  });

  const id = shown.id;
  const dim = (tag: Parameters<typeof isDimmed>[1]) => isDimmed(shown, tag);
  const apronBusy = id === 'rms' || id === 'coreon';
  const xray = id === 'parking' || id === 'erp';
  const litFloor = useStepper(id === 'erp', ERP_FLOOR_MS, labels.erp.floors.length);

  return (
    <div ref={containerRef} className={classNames(cls.stage, className)}>
      <IsoScene viewBox={viewBox} label={labels.sceneAria} svgRef={svgRef} floor={FLOOR_RECT} className={cls.svg}>
        <Ground
          dimAirfield={dim('airfield')}
          dimApron={dim('apron')}
          dimParking={dim('parking')}
          dimRoad={dim('road')}
          dimForecast={dim('forecast')}
        />

        {/* Landside: парковка и бэк-офис */}
        <ParkingMarks active={id === 'parking'} />
        <IsoGroup dim={dim('parking')}>
          <ParkedCars showTarget={id !== 'parking'} />
        </IsoGroup>
        <Office dim={dim('office')} floors={labels.erp.floors} litFloor={id === 'erp' ? litFloor : -1} />
        <ParkingLayer active={id === 'parking'} labels={labels} />
        <IsoGroup dim={dim('road')}>
          <RoadTraffic />
        </IsoGroup>

        {/* Ряд зданий (в зонах landside — «рентген», чтобы не заслонять парковку и офис) */}
        <IsoGroup ghost={xray}>
          <Hub dim={dim('hub')} />
          <ForecastLayer active={id === 'forecast'} labels={labels} />
          <Terminal
            dim={dim('terminal')}
            roofLifted={id === 'informing'}
            interior={<InformingInterior active={id === 'informing'} labels={labels} />}
          />
          <Tower dim={dim('tower')} />

          {/* Перрон */}
          <JetBridges dim={dim('terminal')} />
          <IsoGroup dim={dim('aircraft')}>
            {STANDS.map((x) => (
              <Placed key={x} at={[x, STAND_CENTER_Y, 0]}>
                <Aircraft pose={STAND_POSE} tail={x === STANDS[1] ? 'navy' : 'signal'} />
              </Placed>
            ))}
          </IsoGroup>
          <Hangar dim={dim('hangar')} />
        </IsoGroup>
        <IsoGroup dim={dim('vehicles')}>
          <ServiceVehicles active={apronBusy} />
        </IsoGroup>

        {/* Лётное поле */}
        <TaxiingAircraft active={id === 'gis'} />
        <IsoGroup dim={dim('aircraft') && id !== 'rosa'}>
          <Takeoff />
        </IsoGroup>

        {/* Надстройки зон */}
        <AodbLayer active={id === 'aodb'} labels={labels} />
        <RmsLayer active={id === 'rms'} labels={labels} />
        <CoreonLayer active={id === 'coreon'} labels={labels} />
        <TwinLayer active={id === 'twin'} labels={labels} />
        <GisLayer active={id === 'gis'} labels={labels} />
        <RosaLayer active={id === 'rosa'} labels={labels} />
        <ErpLayer active={id === 'erp'} labels={labels} />
        <DepartmentTags active={id === 'finale'} labels={labels} />
      </IsoScene>
    </div>
  );
}
