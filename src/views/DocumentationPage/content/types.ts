import type { DocSystemSlug } from '@/src/shared/config';

/**
 * Каталог документации к системам. Как и юридические тексты, хранится типизированным
 * контентом, а не в i18n-словаре: рендерится на сервере и не попадает в клиентский бандл
 */

export type DocKind = 'spec' | 'manual' | 'overview' | 'procurement';

export interface DocEntry {
  /** Стабильный id: якорь #doc-{id} — не менять после публикации */
  id: string;
  kind: DocKind;
  title: string;
  summary: string;
  /** Основные разделы документа */
  outline: readonly string[];
  /**
   * Ссылка на файл. Пока файлов на сайте нет — поле не заполнено,
   * и вместо скачивания показывается «по запросу» со ссылкой на заявку
   */
  file?: string;
}

export interface DocModule {
  title: string;
  items: readonly string[];
}

export interface DocSystem {
  slug: DocSystemSlug;
  code: string;
  name: string;
  lead: string;
  /** Участок стройплощадки: /#{mapHash} откроет его историю на схеме */
  mapHash: string;
  documents: readonly DocEntry[];
  modules: readonly DocModule[];
}

export interface DocumentationContent {
  systems: Readonly<Record<DocSystemSlug, DocSystem>>;
  procurement: readonly DocEntry[];
}
