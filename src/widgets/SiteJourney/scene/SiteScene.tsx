'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { useReducedMotion } from 'framer-motion';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import type { FocusRect, WorldBounds } from '@/src/shared/lib/iso';
import { IsoScene } from '@/src/shared/ui/Iso';
import {
  CHECKPOINT,
  FLOOR_RECT,
  NORM_OFFICE,
  PTO_OFFICE,
  SALES,
  SERVER,
  SHOWROOM,
  TENDER_OFFICE,
} from '../model/layout';
import type { SceneLabels } from '../model/labels';
import { frameTones, sectionCells } from '../model/state';
import { MAP_VIEW, isDimmed, isZone, stepCamera, type SceneTag, type View, type ZoneId } from '../model/zones';
import { useIsoCamera } from '../lib/useIsoCamera';
import { Frame, Section } from './parts/Building';
import { CabinBlock, Checkpoint } from './parts/Cabins';
import { FenceBack, FenceFront } from './parts/Fence';
import { Ground } from './parts/Ground';
import { ControlRoom, Crane, NextPhase, Pavilion, UkOffice, Warehouse } from './parts/Structures';
import { BimLayer } from './layers/BimLayer';
import { ControlLayer } from './layers/ControlLayer';
import { HandoverLayer } from './layers/HandoverLayer';
import { MapLayer } from './layers/MapLayer';
import { MaterialsLayer } from './layers/MaterialsLayer';
import { MobileLayer } from './layers/MobileLayer';
import { OperationLayer } from './layers/OperationLayer';
import { PlanningLayer } from './layers/PlanningLayer';
import { ReadinessLayer } from './layers/ReadinessLayer';
import { SalesLayer } from './layers/SalesLayer';
import { TendersLayer } from './layers/TendersLayer';
import { WorksLayer } from './layers/WorksLayer';
import type { ZoneLayerProps } from './layers/common';
import cls from './SiteScene.module.scss';

/** Сколько гаснет слой прежнего участка, прежде чем камера тронется */
const FADE_OUT_MS = 320;

const LAYERS: Record<ZoneId, (props: ZoneLayerProps) => ReactElement> = {
  tenders: TendersLayer,
  planning: PlanningLayer,
  materials: MaterialsLayer,
  works: WorksLayer,
  mobile: MobileLayer,
  readiness: ReadinessLayer,
  sales: SalesLayer,
  handover: HandoverLayer,
  operation: OperationLayer,
  control: ControlLayer,
  bim: BimLayer,
};

const LAYER_ORDER = Object.keys(LAYERS) as ZoneId[];

/** Что показывает сцена: участок (или общий план) и шаг его истории */
interface Shot {
  view: View;
  step: number;
}

const cameraOf = (shot: Shot): WorldBounds => (isZone(shot.view) ? stepCamera(shot.view, shot.step) : shot.view.camera);

interface SiteSceneProps {
  view: View;
  /** Шаг истории участка (на общем плане — 0) */
  step: number;
  focus: FocusRect;
  /** Сколько пикселей сверху закрыто шапкой */
  insetTop?: number;
  labels: SceneLabels;
  hovered: ZoneId | null;
  onHover: (id: ZoneId | null) => void;
  onSelect: (id: ZoneId) => void;
  className?: string;
}

/**
 * Изометрическая стройплощадка. Переходы идут строго по очереди, ничего не смешивая:
 * - смена участка: слой прежнего гаснет → камера перелетает (сцена неподвижна) → слой нового проявляется;
 * - смена шага: если у шага свой кадр — сначала камера, потом актёры; иначе актёры сразу.
 */
export function SiteScene({ view, step, focus, insetTop, labels, hovered, onHover, onSelect, className }: SiteSceneProps) {
  const reduced = useReducedMotion() ?? false;
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  // Куда летит камера и что сейчас показывают слои (null — переход между участками)
  const [camera, setCamera] = useState<Shot>({ view, step });
  const [shown, setShown] = useState<Shot | null>({ view, step });

  useEffect(() => {
    if (view.id === camera.view.id && step === camera.step) return undefined;
    const next: Shot = { view, step };
    if (view.id === camera.view.id) {
      // Тот же участок: при новом кадре слои ждут посадки камеры, иначе шаг меняется сразу
      const sameShot = cameraOf(next) === cameraOf(camera);
      const id = window.setTimeout(() => {
        setCamera(next);
        if (sameShot) setShown(next);
      }, 0);
      return () => window.clearTimeout(id);
    }
    const fade = window.setTimeout(() => setShown(null), 0);
    const fly = window.setTimeout(() => setCamera(next), reduced ? 0 : FADE_OUT_MS);
    return () => {
      window.clearTimeout(fade);
      window.clearTimeout(fly);
    };
  }, [view, step, camera, reduced]);

  const onSettled = useCallback(() => setShown(camera), [camera]);

  const viewBox = useIsoCamera({
    containerRef,
    svgRef,
    bounds: cameraOf(camera),
    focus,
    insetTop,
    instant: reduced,
    flyingClass: cls.flying,
    onSettled,
  });

  // Во время перелёта ничего не гасим: сцена отъезжает «чистой»
  const current = shown?.view ?? MAP_VIEW;
  const id = shown?.view.id ?? null;
  const shownStep = shown?.step ?? 0;
  const dim = (tag: SceneTag) => isDimmed(current, tag);
  const tones = useMemo(() => frameTones(current.id, shownStep), [current.id, shownStep]);
  const cells = useMemo(() => sectionCells(current.id, shownStep), [current.id, shownStep]);
  const { objects } = labels;

  return (
    <div ref={containerRef} className={classNames(cls.stage, className)}>
      <IsoScene viewBox={viewBox} label={labels.sceneAria} svgRef={svgRef} floor={FLOOR_RECT} className={cls.svg}>
        <Ground dimSite={dim('fence')} dimPlaza={dim('plaza')} street={objects.street} />
        <FenceBack dim={dim('fence')} />

        {/* Дальний ряд: следующая очередь, склад, корпус, штаб ПТО, кран, готовая секция */}
        <NextPhase dim={dim('ghost')} label={objects.nextPhase} />
        <Warehouse dim={dim('warehouse')} label={objects.warehouse} />
        <Frame dim={dim('frame')} floorTones={tones} label={objects.frame} />
        <CabinBlock box={PTO_OFFICE} dim={dim('pto') && id !== 'mobile' && id !== 'materials'} label={objects.pto} />
        {/* Кран стоит за готовой секцией: секция рисуется после и закрывает низ мачты */}
        <Crane dim={dim('crane') && id !== 'planning'} swing={id === 'map'} />
        <Section dim={dim('section')} cells={cells} label={objects.section} />

        {/* Перед корпусами: управляющая компания; у правого забора — диспетчерская, серверная, нормоконтроль */}
        <UkOffice dim={dim('uk')} label={objects.uk} />
        <ControlRoom dim={dim('control')} label={objects.control} />
        <CabinBlock box={SERVER} dim={dim('backyard') && id !== 'mobile'} label={objects.server} />
        <CabinBlock box={NORM_OFFICE} dim={dim('backyard') && id !== 'works'} label={objects.norm} />

        {/* У ворот: КПП и тендерный офис */}
        <Checkpoint box={CHECKPOINT} dim={dim('tenders') && dim('gate')} />
        <CabinBlock box={TENDER_OFFICE} dim={dim('tenders')} label={objects.tenders} />
        <FenceFront dim={dim('fence') && dim('gate')} label={objects.fence} />

        {/* За забором, у улицы */}
        <Pavilion box={SALES} dim={dim('sales')} label={objects.sales} />
        <Pavilion box={SHOWROOM} dim={dim('showroom')} label={objects.showroom} />

        {/* Истории участков */}
        {LAYER_ORDER.map((zoneId) => {
          const Layer = LAYERS[zoneId];
          const on = id === zoneId;
          return <Layer key={zoneId} active={on} step={on ? shownStep : -1} text={labels.zones[zoneId]} />;
        })}

        {/* Карта кликов — поверх всего, только на общем плане */}
        <MapLayer
          active={id === 'map'}
          hovered={hovered}
          names={labels.names}
          ariaOpen={labels.openZone}
          onHover={onHover}
          onSelect={onSelect}
        />
      </IsoScene>
    </div>
  );
}
