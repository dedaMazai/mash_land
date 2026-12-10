import type { DocSystemSlug } from '@/src/shared/config';

/**
 * Каталог документации к системам: описания документов. Файлы и версии — в реестре
 * DOC_SHELVES (src/shared/config/documentation.ts), связь по DocEntry.id.
 * Как и юридические тексты, хранится типизированным
 * контентом, а не в i18n-словаре: рендерится на сервере и не попадает в клиентский бандл
 */

export type DocKind = 'spec' | 'manual' | 'overview' | 'procurement';

export interface DocEntry {
  /** Стабильный id: якорь #doc-{id} — не менять после публикации */
  id: string;
  kind: DocKind;
  title: string;
  summary: string;
  /** Основные разделы документа — по оглавлению файла */
  outline: readonly string[];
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
  /** Отделение на карте аэропорта: /#{mapHash} откроет его карточку */
  mapHash: string;
  documents: readonly DocEntry[];
  modules: readonly DocModule[];
}

export interface DocumentationContent {
  systems: Readonly<Record<DocSystemSlug, DocSystem>>;
  procurement: readonly DocEntry[];
}
