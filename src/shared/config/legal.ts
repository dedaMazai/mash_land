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
  inn: '9704032083',
  /** ОГРН юрлица; пустая строка — не выводится в документах */
  ogrn: '',
  okved: '62.01',
  regionRu: '101000, г. Москва, ул. Покровка, д. 47А',
  regionEn: '47A Pokrovka St., Moscow 101000, Russia',
  email: CONTACTS.email,
  site: 'cd-it.ru',
} as const;

/** Регистрационные номера оператора одной строкой: «ИНН …, ОГРН …» */
export function operatorIds(locale: 'ru' | 'en'): string {
  const inn = locale === 'ru' ? `ИНН ${OPERATOR.inn}` : `Taxpayer ID (INN) ${OPERATOR.inn}`;
  if (!OPERATOR.ogrn) return inn;
  return locale === 'ru' ? `${inn}, ОГРН ${OPERATOR.ogrn}` : `${inn}, OGRN ${OPERATOR.ogrn}`;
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
