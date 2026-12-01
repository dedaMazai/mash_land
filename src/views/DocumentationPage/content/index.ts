import { documentationEn } from './en';
import { documentationRu } from './ru';
import type { DocumentationContent } from './types';

export const getDocumentation = (locale: string): DocumentationContent =>
  locale === 'ru' ? documentationRu : documentationEn;

export type { DocEntry, DocKind, DocModule, DocSystem, DocumentationContent } from './types';
