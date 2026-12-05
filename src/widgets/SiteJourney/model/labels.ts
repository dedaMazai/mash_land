import type { ZoneId } from './zones';

/** Тексты участка, которые рисует его слой: i18n `journey.scene.zones.<участок>` */
export type ZoneSceneText = Readonly<Record<string, string>>;

/** Надписи на постройках общего плана */
export interface ObjectLabels {
  street: string;
  fence: string;
  tenders: string;
  pto: string;
  warehouse: string;
  frame: string;
  section: string;
  uk: string;
  control: string;
  server: string;
  norm: string;
  nextPhase: string;
  sales: string;
  showroom: string;
}

/** Переведённые подписи, которые сцена рисует внутри SVG */
export interface SceneLabels {
  sceneAria: string;
  /** Префикс подписи меток для скринридера: «Открыть участок» */
  openZone: string;
  /** Короткие названия участков на метках карты */
  names: Record<ZoneId, string>;
  objects: ObjectLabels;
  zones: Record<ZoneId, ZoneSceneText>;
}
