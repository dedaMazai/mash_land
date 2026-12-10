export { CONTACTS, HAS_TELEGRAM } from './contacts';
export { OPERATOR, operatorIds, PRIVACY_POLICY_VERSION, PD_CONSENT_VERSION, COOKIE_CONSENT_VERSION } from './legal';
export type { LegalVersion } from './legal';
export { IS_STATIC_EXPORT } from './deploy';
export {
  DOC_SYSTEMS,
  DOC_VERSIONS,
  DOC_SHELVES,
  DOCS_PATH,
  PARKING_PATH,
  docsPath,
  latestDocsPath,
  latestDocVersion,
  isDocSystem,
  isDocVersion,
  findDocShelf,
  downloadPath,
  documentFormat,
} from './documentation';
export type { DocSystemSlug, DocCollection, DocShelf, StoredDocument } from './documentation';
