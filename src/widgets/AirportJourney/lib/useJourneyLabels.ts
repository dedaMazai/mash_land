'use client';

import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import type { SceneLabels } from '../model/labels';

const toStrings = (value: unknown): string[] => (Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : []);

/** Подписи сцены из i18n `journey.scene` */
export function useSceneLabels(): SceneLabels {
  const t = useTranslations('journey.scene');

  return useMemo<SceneLabels>(
    () => ({
      sceneAria: t('aria'),
      openDepartment: t('openDepartment'),
      departments: {
        aodb: t('departments.aodb'),
        rms: t('departments.rms'),
        coreon: t('departments.coreon'),
        informing: t('departments.informing'),
        twin: t('departments.twin'),
        forecast: t('departments.forecast'),
        gis: t('departments.gis'),
        rosa: t('departments.rosa'),
        parking: t('departments.parking'),
        erp: t('departments.erp'),
      },
      aodb: { schedule: t('aodb.schedule'), integration: t('aodb.integration') },
      rms: { dispatcher: t('rms.dispatcher'), travel: t('rms.travel'), arrived: t('rms.arrived') },
      coreon: { lanes: toStrings(t.raw('coreon.lanes')), now: t('coreon.now') },
      informing: {
        departures: t('informing.departures'),
        boarding: t('informing.boarding'),
        gate: t('informing.gate'),
        update: t('informing.update'),
      },
      twin: {
        horizon: t('twin.horizon'),
        flows: t('twin.flows'),
        months: toStrings(t.raw('twin.months')),
        flowValue: (value: number) => t('twin.flowValue', { value }),
      },
      forecast: { forecast: t('forecast.forecast'), fact: t('forecast.fact'), accuracy: t('forecast.accuracy') },
      gis: { birds: t('gis.birds'), layer: t('gis.layer') },
      rosa: { event: t('rosa.event'), checklist: t('rosa.checklist'), tag: t('rosa.tag') },
      parking: { free: t('parking.free'), plate: t('parking.plate'), violation: t('parking.violation') },
      erp: { floors: toStrings(t.raw('erp.floors')) },
      buildings: {
        terminal: t('buildings.terminal'),
        gates: t('buildings.gates'),
        hub: t('buildings.hub'),
        atc: t('buildings.atc'),
        hangar: t('buildings.hangar'),
        forecastYard: t('buildings.forecastYard'),
      },
    }),
    [t],
  );
}

export { toStrings };
