'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import type { FocusRect } from '@/src/shared/lib/iso';
import { IsoGroup, IsoScene } from '@/src/shared/ui/Iso';
import { FOREST_BACK, FOREST_FRONT } from '../model/forest';
import { FLOOR_RECT, STANDS, STAND_CENTER_Y } from '../model/layout';
import type { SceneLabels } from '../model/labels';
import { MAP_ZONE, isDimmed, type ProductId, type SceneTag, type Zone } from '../model/zones';
import { useIsoCamera } from '../lib/useIsoCamera';
import { Aircraft, Placed } from './parts/Aircraft';
import { Hangar, Hub, JetBridges, Office, Terminal, Tower } from './parts/Buildings';
import { Forest } from './parts/Forest';
import { Ground } from './parts/Ground';
import { RoadTraffic, Takeoff } from './layers/Ambient';
import { AodbLayer, CoreonCrew, CoreonLayer, RmsLayer, ServiceVehicles } from './layers/ApronLayers';
import { InformingInterior, InformingTag, TwinLayer } from './layers/TerminalLayers';
import {
  ErpLayer,
  ForecastLayer,
  GisLayer,
  GisPins,
  ParkedCars,
  ParkingLayer,
  ParkingTags,
  ParkingMarks,
  RosaLayer,
  TaxiingAircraft,
} from './layers/FieldLayers';
import { MapLayer } from './layers/MapLayer';
import { useStepper } from './layers/common';
import cls from './AirportScene.module.scss';

const STAND_POSE = { axis: 'y', sign: -1 } as const;
const ERP_FLOOR_MS = 1600;
/** Сколько гаснет слой прежней зоны, прежде чем камера тронется */
const FADE_OUT_MS = 320;

interface AirportSceneProps {
  zone: Zone;
  focus: FocusRect;
  /** Сколько пикселей сверху закрыто шапкой */
  insetTop?: number;
  labels: SceneLabels;
  hovered: ProductId | null;
  onHover: (id: ProductId | null) => void;
  onSelect: (id: ProductId) => void;
  className?: string;
}

/**
 * Изометрический аэропорт. Переход между состояниями идёт строго по очереди:
 * слой прежней зоны гаснет → камера перелетает (сцена в полёте неподвижна) →
 * после приземления проявляется слой новой зоны. Так ничего «старого» не мелькает.
 */
export function AirportScene({ zone, focus, insetTop, labels, hovered, onHover, onSelect, className }: AirportSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const reduced = useReducedMotion() ?? false;

  // Зона, к которой летит камера, и зона, чьи слои сейчас показаны (null — переход)
  const [cameraZone, setCameraZone] = useState<Zone>(zone);
  const [shown, setShown] = useState<Zone | null>(zone);

  useEffect(() => {
    if (zone.id === cameraZone.id) return undefined;
    const fade = window.setTimeout(() => setShown(null), 0);
    const fly = window.setTimeout(() => setCameraZone(zone), reduced ? 0 : FADE_OUT_MS);
    return () => {
      window.clearTimeout(fade);
      window.clearTimeout(fly);
    };
  }, [zone, cameraZone.id, reduced]);

  const onSettled = useCallback(() => setShown(cameraZone), [cameraZone]);

  const viewBox = useIsoCamera({
    containerRef,
    svgRef,
    bounds: cameraZone.camera,
    focus,
    insetTop,
    instant: reduced,
    flyingClass: cls.flying,
    onSettled,
  });

  // Во время перехода ничего не гасим: сцена отъезжает «чистой»
  const view = shown ?? MAP_ZONE;
  const id = shown?.id ?? null;
  const dim = (tag: SceneTag) => isDimmed(view, tag);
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
        <Forest trees={FOREST_BACK} dim={dim('forest')} />

        {/* Landside: парковка и бэк-офис */}
        <ParkingMarks active={id === 'parking'} />
        <IsoGroup dim={dim('parking')}>
          <ParkedCars showTarget={id !== 'parking'} />
        </IsoGroup>
        <Office dim={dim('office')} floors={labels.erp.floors} litFloor={id === 'erp' ? litFloor : -1} />
        <ParkingLayer active={id === 'parking'} />
        <IsoGroup dim={dim('road')}>
          <RoadTraffic />
        </IsoGroup>

        {/* Ряд зданий (в зонах landside — «рентген», чтобы не заслонять парковку и офис) */}
        <IsoGroup ghost={xray}>
          <Hub dim={dim('hub')} label={labels.buildings.hub} />
          <IsoGroup dim={dim('forecast')}>
            <ForecastLayer active={id === 'forecast'} labels={labels} />
          </IsoGroup>
          <Terminal
            dim={dim('terminal')}
            roofLifted={id === 'informing'}
            interior={<InformingInterior active={id === 'informing'} labels={labels} />}
            name={labels.buildings.terminal}
            gates={labels.buildings.gates}
          />
          <Tower dim={dim('tower')} label={labels.buildings.atc} />

          {/* Перрон */}
          <JetBridges dim={dim('terminal')} />
          <IsoGroup dim={dim('aircraft')}>
            {STANDS.map((x) => (
              <Placed key={x} at={[x, STAND_CENTER_Y, 0]}>
                <Aircraft pose={STAND_POSE} tail={x === STANDS[1] ? 'navy' : 'signal'} />
              </Placed>
            ))}
          </IsoGroup>
          <Hangar dim={dim('hangar')} label={labels.buildings.hangar} />
        </IsoGroup>
        {/* Наземные метки зон — до техники и самолётов: те проезжают поверх */}
        <CoreonCrew active={id === 'coreon'} />
        <GisPins active={id === 'gis'} />
        <IsoGroup dim={dim('vehicles')}>
          {/*
            Техника ездит всегда (кроме перелёта камеры — тогда стоит весь тикер): её положение считается
            от общего времени сцены, и если бы она замирала в части зон, на возврате к общему плану
            или к RMS машины перескакивали бы. Таймеры RMS идут по тому же времени.
          */}
          <ServiceVehicles active />
        </IsoGroup>

        {/* Лётное поле */}
        <TaxiingAircraft active={id === 'gis'} />
        <IsoGroup dim={dim('aircraft') && id !== 'rosa'}>
          <Takeoff />
        </IsoGroup>
        <Forest trees={FOREST_FRONT} dim={dim('forest')} />

        {/* Надстройки зон */}
        <InformingTag active={id === 'informing'} labels={labels} />
        <ParkingTags active={id === 'parking'} labels={labels} />
        <AodbLayer active={id === 'aodb'} labels={labels} />
        <RmsLayer active={id === 'rms'} labels={labels} />
        <CoreonLayer active={id === 'coreon'} labels={labels} />
        <TwinLayer active={id === 'twin'} labels={labels} />
        <GisLayer active={id === 'gis'} labels={labels} />
        <RosaLayer active={id === 'rosa'} labels={labels} />
        <ErpLayer active={id === 'erp'} labels={labels} />

        {/* Карта кликов — поверх всего, только на общем плане */}
        <MapLayer
          active={id === 'map'}
          hovered={hovered}
          names={labels.departments}
          ariaOpen={labels.openDepartment}
          onHover={onHover}
          onSelect={onSelect}
        />
      </IsoScene>
    </div>
  );
}
