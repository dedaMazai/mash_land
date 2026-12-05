import { CONTACTS } from './contacts';

/**
 * Реквизиты оператора персональных данных (152-ФЗ, ст. 18.1).
 * Единственный источник для политики, согласия, футера и письма с заявкой
 */
export const OPERATOR = {
  // TODO(уточнить): полное наименование юрлица, ИНН, ОГРН и адрес правообладателя PDP
  fullNameRu: 'PIONEER DIGITAL',
  shortNameRu: 'PIONEER DIGITAL',
  fullNameEn: 'PIONEER DIGITAL',
  shortNameEn: 'PIONEER DIGITAL',
  /** ИНН; пустая строка — не выводится */
  inn: '',
  /** ОГРН юрлица; пустая строка — не выводится в документах */
  ogrn: '',
  okved: '62.01',
  regionRu: 'г. Москва',
  regionEn: 'Moscow, Russia',
  email: CONTACTS.email,
  site: 'gopdp.ru',
} as const;

/** Регистрационные номера оператора одной строкой: «ИНН …, ОГРН …» */
export function operatorIds(locale: 'ru' | 'en'): string {
  const ids: string[] = [];
  if (OPERATOR.inn) ids.push(locale === 'ru' ? `ИНН ${OPERATOR.inn}` : `Taxpayer ID (INN) ${OPERATOR.inn}`);
  if (OPERATOR.ogrn) ids.push(locale === 'ru' ? `ОГРН ${OPERATOR.ogrn}` : `OGRN ${OPERATOR.ogrn}`);
  return ids.join(', ');
}

/** Регистрационные номера и адрес оператора одной строкой — без пустых частей */
export function operatorLine(locale: 'ru' | 'en'): string {
  return [operatorIds(locale), locale === 'ru' ? OPERATOR.regionRu : OPERATOR.regionEn].filter(Boolean).join(', ');
}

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
