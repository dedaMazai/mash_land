'use client';

import { memo, useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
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
import { MAP_VIEW, isDimmed, isZone, stepCamera, type SceneTag, type View, type ViewId, type ZoneId } from '../model/zones';
import { useIsoCamera } from '../lib/useIsoCamera';
import { Frame, Section } from './parts/Building';
import { CabinBlock, Checkpoint } from './parts/Cabins';
import { FenceBack, FenceFront } from './parts/Fence';
import { Ground } from './parts/Ground';
import { ControlRoom, CraneJib, CraneMast, NextPhase, Pavilion, UkOffice, Warehouse } from './parts/Structures';
import { Ambient } from './layers/Ambient';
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

/** Участки, где история идёт на верхнем перекрытии каркаса: кран стоит, груз над ней не висит */
const FRAME_TOP_ZONES: readonly ViewId[] = ['planning', 'works', 'mobile'];
/** Где фон прячется, чтобы не мешать истории: двор у ворот, штаб ПТО, тротуар у павильонов */
const YARD_ZONES: readonly ViewId[] = ['tenders', 'materials'];
const FOREMAN_ZONES: readonly ViewId[] = ['planning', 'works', 'mobile'];
const PLAZA_ZONES: readonly ViewId[] = ['tenders', 'sales', 'handover'];

/** Сколько гаснет слой прежнего участка, прежде чем камера тронется */
const FADE_OUT_MS = 320;

/** Слои мемоизированы: наведение на метки перерисовывает сцену, но не истории участков */
const LAYERS: Record<ZoneId, ComponentType<ZoneLayerProps>> = {
  tenders: memo(TendersLayer),
  planning: memo(PlanningLayer),
  materials: memo(MaterialsLayer),
  works: memo(WorksLayer),
  mobile: memo(MobileLayer),
  readiness: memo(ReadinessLayer),
  sales: memo(SalesLayer),
  handover: memo(HandoverLayer),
  operation: memo(OperationLayer),
  control: memo(ControlLayer),
  bim: memo(BimLayer),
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

  // Куда летит камера и что сейчас показывают слои (null — переход между участками).
  // Один объект на старте: камера «уже приземлилась» там, что и показано
  const [first] = useState<Shot>(() => ({ view, step }));
  const [camera, setCamera] = useState<Shot>(first);
  const [shown, setShown] = useState<Shot | null>(first);
  /** Кадр, где камера действительно стоит (последняя посадка) — отличает «летит» от «на месте» */
  const landed = useRef<Shot>(first);

  useEffect(() => {
    const next: Shot = { view, step };
    if (view.id === camera.view.id && step === camera.step) {
      // Переход отменили до вылета (быстрые нажатия, затем возврат): камера не трогалась,
      // а слои уже погашены — возвращаем их, иначе сцена так и осталась бы пустой и некликабельной
      if (shown === camera || landed.current !== camera) return undefined;
      const id = window.setTimeout(() => setShown(camera), 0);
      return () => window.clearTimeout(id);
    }
    if (view.id === camera.view.id) {
      // Тот же участок: при новом кадре слои ждут посадки камеры, иначе шаг меняется сразу.
      // Если камера ещё летит к прошлому шагу, новый шаг покажет onSettled — не посреди полёта
      const sameShot = cameraOf(next) === cameraOf(camera);
      const id = window.setTimeout(() => {
        if (sameShot && landed.current === camera) {
          landed.current = next;
          setShown(next);
        }
        setCamera(next);
      }, 0);
      return () => window.clearTimeout(id);
    }
    const fade = window.setTimeout(() => setShown(null), 0);
    const fly = window.setTimeout(() => setCamera(next), reduced ? 0 : FADE_OUT_MS);
    return () => {
      window.clearTimeout(fade);
      window.clearTimeout(fly);
    };
  }, [view, step, camera, shown, reduced]);

  const onSettled = useCallback(() => {
    landed.current = camera;
    setShown(camera);
  }, [camera]);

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
  const inZone = (zones: readonly ViewId[]) => id !== null && zones.includes(id);

  return (
    // На общем плане подписи на гранях скрыты: в масштабе карты они мельче 5px и только рябят
    <div ref={containerRef} className={classNames(cls.stage, { [cls.mapView]: current.id === 'map' }, className)}>
      <IsoScene viewBox={viewBox} label={labels.sceneAria} svgRef={svgRef} floor={FLOOR_RECT} className={cls.svg}>
        <Ground dimSite={dim('fence')} dimPlaza={dim('plaza')} street={objects.street} />
        <FenceBack dim={dim('fence')} />

        {/* Дальний ряд: следующая очередь, склад, корпус, штаб ПТО, кран, готовая секция */}
        <NextPhase dim={dim('ghost')} label={objects.nextPhase} />
        <Warehouse dim={dim('warehouse')} label={objects.warehouse} />
        <Frame dim={dim('frame')} floorTones={tones} label={objects.frame} />
        <CabinBlock box={PTO_OFFICE} dim={dim('pto') && id !== 'mobile' && id !== 'materials'} label={objects.pto} />
        {/* Мачта крана стоит за готовой секцией: секция рисуется после и закрывает её низ.
            Стрела, трос и груз — выше всех корпусов, поэтому рисуются после секции */}
        <CraneMast dim={dim('crane') && id !== 'planning'} />
        <Section dim={dim('section')} cells={cells} label={objects.section} />
        <CraneJib dim={dim('crane') && id !== 'planning'} working={!inZone(FRAME_TOP_ZONES)} />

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

        {/* Фоновая жизнь: улица, бетоновоз во дворе, прораб, пешеходы */}
        <Ambient
          dimStreet={dim('plaza')}
          dimSite={dim('fence')}
          hideYard={inZone(YARD_ZONES)}
          hideForeman={inZone(FOREMAN_ZONES)}
          hidePlaza={inZone(PLAZA_ZONES)}
        />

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
