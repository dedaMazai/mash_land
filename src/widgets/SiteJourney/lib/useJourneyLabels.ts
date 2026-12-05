'use client';

import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import type { ObjectLabels, SceneLabels, ZoneSceneText } from '../model/labels';
import { ZONES, type ZoneId } from '../model/zones';

const toStrings = (value: unknown): string[] => (Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : []);

/** Плоский словарь строк из i18n-объекта (всё нестроковое отбрасывается) */
const toDict = (value: unknown): ZoneSceneText => {
  if (typeof value !== 'object' || value === null) return {};
  const entries = Object.entries(value).filter((entry): entry is [string, string] => typeof entry[1] === 'string');
  return Object.fromEntries(entries);
};

const OBJECT_KEYS: readonly (keyof ObjectLabels)[] = [
  'street',
  'fence',
  'tenders',
  'pto',
  'warehouse',
  'frame',
  'section',
  'uk',
  'control',
  'server',
  'norm',
  'nextPhase',
  'sales',
  'showroom',
];

/** Подписи сцены из i18n `journey.scene` и короткие названия участков `journey.zones.<id>.short` */
export function useSceneLabels(): SceneLabels {
  const t = useTranslations('journey');

  return useMemo<SceneLabels>(() => {
    const names = {} as Record<ZoneId, string>;
    const zones = {} as Record<ZoneId, ZoneSceneText>;
    for (const zone of ZONES) {
      names[zone.id] = t(`zones.${zone.id}.short`);
      zones[zone.id] = toDict(t.raw(`scene.zones.${zone.id}`));
    }
    const objects = Object.fromEntries(OBJECT_KEYS.map((key) => [key, t(`scene.objects.${key}`)])) as unknown as ObjectLabels;
    return { sceneAria: t('scene.aria'), openZone: t('scene.openZone'), names, objects, zones };
  }, [t]);
}

export { toStrings };
