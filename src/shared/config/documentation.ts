/**
 * Документация к системам. Адреса страниц: /documents/{slug}/{version},
 * у систем без версий (как РОСА на прежнем сайте) — /documents/{slug}.
 * Порядок DOC_SYSTEMS — порядок карточек и навигации «предыдущая / следующая»
 */
export const DOC_SYSTEMS = ['aos', 'gis', 'coreon', 'rosa'] as const;

export type DocSystemSlug = (typeof DOC_SYSTEMS)[number];

export const DOCS_PATH = '/documents';

/** Страница «Копаркинг» — адрес прежнего сайта */
export const PARKING_PATH = '/parking';

/**
 * Версии документации по системам, новая — первой. Пустой список — документы без версий.
 * Новая версия: папка storage/documents/{slug}/{version}, запись в DOC_SHELVES и сюда — в начало
 */
export const DOC_VERSIONS: Readonly<Record<DocSystemSlug, readonly string[]>> = {
  aos: ['0.2'],
  gis: ['0.4'],
  coreon: ['0.3'],
  rosa: [],
};

export const isDocSystem = (value: string): value is DocSystemSlug =>
  (DOC_SYSTEMS as readonly string[]).includes(value);

/** Актуальная версия документации системы; undefined — у системы нет версий */
export const latestDocVersion = (slug: DocSystemSlug): string | undefined => DOC_VERSIONS[slug][0];

export const isDocVersion = (slug: DocSystemSlug, version: string): boolean => DOC_VERSIONS[slug].includes(version);

/** Адрес страницы документации: каталог, система или версия системы */
export const docsPath = (slug?: DocSystemSlug, version?: string): string => {
  if (!slug) return DOCS_PATH;
  return version ? `${DOCS_PATH}/${slug}/${version}` : `${DOCS_PATH}/${slug}`;
};

/** Ссылка на актуальную документацию системы — без лишнего перехода через /documents/{slug} */
export const latestDocsPath = (slug: DocSystemSlug): string => docsPath(slug, latestDocVersion(slug));

/* ------------------------------------------------------------------------------------------
 * Хранилище файлов: storage/documents/{collection}/{version?}/{file}.
 * Папка лежит вне public/, поэтому прямых ссылок на файлы нет (404) — файл отдаёт только
 * обработчик /download/{collection}/{version?}/docs/{file} (app/download/[...path]/route.ts),
 * и только если файл есть в этом реестре.
 * ---------------------------------------------------------------------------------------- */

export type DocCollection = DocSystemSlug | 'parking' | 'procurement';

export interface StoredDocument {
  /** id записи в контенте документации (DocEntry.id) */
  id: string;
  /** Имя файла в хранилище и в адресе скачивания (латиница, без пробелов) */
  file: string;
  /** Имя, под которым файл сохранится у посетителя (как на прежнем сайте) */
  saveAs: string;
  /** Прежние имена файла — для переадресации со старого API (/api/documents/…/downloadDocument) */
  legacyNames?: readonly string[];
}

export interface DocShelf {
  collection: DocCollection;
  /** Версия документации; без версии — файлы лежат прямо в папке коллекции */
  version?: string;
  documents: readonly StoredDocument[];
}

export const DOC_SHELVES: readonly DocShelf[] = [
  {
    collection: 'aos',
    version: '0.2',
    documents: [
      { id: 'aos-spec', file: 'description_functional_characteristics.docx', saveAs: 'Описание_функциональных_характеристик.docx' },
      { id: 'aos-assumptions', file: 'operation_guide_1_VARIATION_v2.docx', saveAs: 'Руководство_по_эксплуатации_«Допущения».docx' },
      { id: 'aos-schedule', file: 'operation_guide_2_AODB_v1.docx', saveAs: 'Руководство_по_эксплуатации_«Расписание».docx' },
      { id: 'aos-dispatch', file: 'operation_guide_3_RMS_fin.docx', saveAs: 'Руководство_по_эксплуатации_«Диспетчеризация».docx' },
      { id: 'aos-simulation', file: 'operation_guide_4_DT_v1.docx', saveAs: 'Руководство_по_эксплуатации_«Моделирование».docx' },
      { id: 'aos-fids', file: 'operation_guide_5_FIDS_fin.docx', saveAs: 'Руководство по эксплуатации «Визуальное_информирование_пассажиров».docx' },
      { id: 'aos-asis', file: 'operation_guide_6_ASIS_v2.docx', saveAs: 'Руководство по эксплуатации «Звуковое_информирование_пассажиров».docx' },
      { id: 'aos-mobile', file: 'operation_guide_mobile_v2.docx', saveAs: 'Руководство_по_эксплуатации_мобильного_приложения_«Инструмент_исполнителя».docx' },
    ],
  },
  {
    collection: 'gis',
    version: '0.4',
    documents: [
      { id: 'gis-spec', file: 'description_functional_characteristics_gis_0_4.docx', saveAs: 'Описание_функциональных_характеристик_«ГИС».docx' },
      { id: 'gis-dispatch', file: 'gis_dispatching_user_manual_0_4.docx', saveAs: 'Руководство_по_эксплуатации_«ГИС_Диспетчеризация».docx' },
      { id: 'gis-mobile', file: 'gis_mobile_app_user_manual_0_4.docx', saveAs: 'Руководство_по_эксплуатации_«ГИС_Мобильное_приложение».docx' },
      { id: 'gis-ornithology', file: 'gis_ornithology_user_manual_0_4.docx', saveAs: 'Руководство_по_эксплуатации_«Орнитология».docx' },
      { id: 'gis-assumptions', file: 'gis_variations_user_manual_0_4.docx', saveAs: 'Руководство_по_эксплуатации_«ГИС_Допущения».docx' },
    ],
  },
  {
    collection: 'coreon',
    version: '0.3',
    documents: [
      {
        id: 'coreon-spec',
        file: 'description_of_functional_characteristics_Code_Coreon_Discovery.pdf',
        saveAs: 'Coreon_Описание_функциональных_характеристик.pdf',
        legacyNames: ['description_of_functional_characteristics_Code_Coreon Discovery.pdf'],
      },
      { id: 'coreon-dispatch', file: 'manual_for_exp_coreon_scheduling.pdf', saveAs: 'Руководство_по_эксплуатации_«Диспетчеризация_Coreon».pdf' },
      { id: 'coreon-assumptions', file: 'manual_for_expl_Assumptions_Coreon.pdf', saveAs: 'Руководство_по_эксплуатации_«Допущения_Coreon».pdf' },
      { id: 'coreon-mobile', file: 'user_Manual_Coreon_Mobile_App.pdf', saveAs: 'Руководство_по_эксплуатации_«Мобильное_приложение_Coreon».pdf' },
    ],
  },
  {
    collection: 'rosa',
    documents: [
      {
        id: 'rosa-spec',
        file: 'Description_of_the_functional_characteristics_of_the_ROSA_Opening_Code.pdf',
        saveAs: 'Описание_функциональных_характеристик_РОСА.pdf',
      },
      { id: 'rosa-manual', file: 'Operating_Instructions_ROSA_Opening_Code.pdf', saveAs: 'Руководство_по_эксплуатации_РОСА.pdf' },
    ],
  },
  {
    collection: 'parking',
    documents: [
      { id: 'parking-manual', file: 'An_Exploration_Guide.pdf', saveAs: 'Руководство_по_эксплуатации_Копаркинг.pdf' },
      {
        id: 'parking-spec',
        file: 'description_of_the_parking_detection_code_characteristics_function.pdf',
        saveAs: 'Описание_функциональных_характеристик_Копаркинг.pdf',
      },
    ],
  },
  {
    collection: 'procurement',
    documents: [
      {
        id: 'procurement-regulation',
        file: 'Regulations_on_Purchases_in_LLC_Code_of_Opening.pdf',
        saveAs: 'Положение_о_закупках_в_ООО_Код_открытия.pdf',
      },
      {
        id: 'procurement-plan',
        file: 'Purchase_Plan_Code_of_Opening_for_2026.xlsx',
        saveAs: 'План_закупок_ООО_Код_открытия_на_2026_год.xlsx',
      },
    ],
  },
];

export const findDocShelf = (collection: string, version?: string): DocShelf | undefined =>
  DOC_SHELVES.find((shelf) => shelf.collection === collection && shelf.version === version);

/** Адрес скачивания: /download/aos/0.2/docs/{file} или /download/rosa/docs/{file} */
export const downloadPath = (shelf: DocShelf, entry: StoredDocument): string =>
  ['/download', shelf.collection, shelf.version, 'docs', encodeURIComponent(entry.file)]
    .filter((segment) => segment !== undefined)
    .join('/');

/** Формат файла по расширению: DOCX, PDF, XLSX */
export const documentFormat = (entry: StoredDocument): string =>
  entry.file.slice(entry.file.lastIndexOf('.') + 1).toUpperCase();
