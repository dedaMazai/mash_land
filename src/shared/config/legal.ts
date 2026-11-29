import { CONTACTS } from './contacts';

/**
 * Реквизиты оператора персональных данных (152-ФЗ, ст. 18.1).
 * Единственный источник для политики, согласия, футера и письма с заявкой
 */
export const OPERATOR = {
  fullNameRu: 'ООО «Код открытия»',
  shortNameRu: 'ООО «Код открытия»',
  fullNameEn: 'Kod Otkrytiya LLC',
  shortNameEn: 'Kod Otkrytiya LLC',
  inn: '0000000000', // TODO
  ogrnip: '0000000000000', // TODO
  regionRu: 'г. Москва',
  regionEn: 'Moscow, Russia',
  email: CONTACTS.email,
  site: 'cd-it.ru',
} as const;

export interface LegalVersion {
  version: string;
  /** Дата вступления в силу, ISO yyyy-mm-dd — фиксированная, не вычисляется */
  effectiveDate: string;
}

export const PRIVACY_POLICY_VERSION: LegalVersion = {
  version: '2.0',
  effectiveDate: '2026-10-02',
};

export const PD_CONSENT_VERSION: LegalVersion = {
  version: '1.0',
  effectiveDate: '2026-10-02',
};

/**
 * Версия схемы cookie-согласия: при изменении состава аналитики увеличить —
 * баннер покажется снова всем, кто соглашался на старый набор
 */
export const COOKIE_CONSENT_VERSION = 1;
