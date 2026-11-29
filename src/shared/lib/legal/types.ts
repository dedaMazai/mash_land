/**
 * Структура юридических документов (политика, согласие).
 * Текст хранится как типизированный контент, а не в i18n-словаре:
 * так он не попадает в клиентский бандл каждой страницы и поддерживает таблицы и списки
 */

/** Ссылка: `/path` — внутренняя (локаль добавится сама), `#id` — якорь, иначе — внешняя */
export interface LegalLink {
  text: string;
  href: string;
}

export interface LegalStrong {
  strong: string;
}

export type LegalInline = string | LegalLink | LegalStrong;

/** Строка или последовательность фрагментов со ссылками и выделением */
export type LegalRichText = string | readonly LegalInline[];

export interface LegalParagraphBlock {
  type: 'paragraph';
  text: LegalRichText;
}

export interface LegalListBlock {
  type: 'list';
  ordered?: boolean;
  items: readonly LegalRichText[];
}

export interface LegalTableBlock {
  type: 'table';
  /** Подпись таблицы для скринридеров и печати */
  caption: string;
  columns: readonly string[];
  rows: readonly (readonly LegalRichText[])[];
}

export interface LegalNoteBlock {
  type: 'note';
  text: LegalRichText;
}

export interface LegalDefinitionsBlock {
  type: 'definitions';
  items: readonly { term: string; text: LegalRichText }[];
}

export type LegalBlock =
  | LegalParagraphBlock
  | LegalListBlock
  | LegalTableBlock
  | LegalNoteBlock
  | LegalDefinitionsBlock;

export interface LegalSection {
  /** Стабильный id для якорей — не менять после публикации */
  id: string;
  title: string;
  blocks: readonly LegalBlock[];
}

export interface LegalDocument {
  title: string;
  /** Короткое пояснение под заголовком */
  lead: string;
  /** Выжимка простым языком (layered notice) — не заменяет основной текст */
  summary?: {
    title: string;
    items: readonly LegalRichText[];
  };
  /** Оговорка о переводе — для не основной языковой версии */
  translationNote?: string;
  sections: readonly LegalSection[];
}
