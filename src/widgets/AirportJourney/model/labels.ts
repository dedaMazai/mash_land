/** Переведённые подписи, которые сцена рисует внутри SVG */
export interface SceneLabels {
  sceneAria: string;
  /** Префикс подписи меток для скринридера: «Открыть отделение» */
  openDepartment: string;
  departments: {
    aodb: string;
    rms: string;
    coreon: string;
    informing: string;
    twin: string;
    forecast: string;
    gis: string;
    rosa: string;
    parking: string;
    erp: string;
  };
  aodb: { schedule: string; integration: string };
  rms: { dispatcher: string; travel: string; arrived: string };
  coreon: { lanes: readonly string[]; now: string };
  informing: { departures: string; boarding: string; gate: string; update: string };
  twin: {
    horizon: string;
    flows: string;
    months: readonly string[];
    /** Пассажиропоток месяца, млн: «4,5 млн пасс.» */
    flowValue: (value: number) => string;
  };
  forecast: { forecast: string; fact: string; accuracy: string };
  gis: { birds: string; layer: string };
  rosa: { event: string; checklist: string; tag: string };
  parking: { free: string; plate: string; violation: string };
  erp: { floors: readonly string[] };
  /** Надписи на фасадах и кровлях зданий */
  buildings: { terminal: string; gates: string; hub: string; atc: string; hangar: string; forecastYard: string };
}
