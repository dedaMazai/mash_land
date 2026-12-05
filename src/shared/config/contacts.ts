/**
 * Контакты PDP — единый источник для шапки, футера, формы и разметки.
 * Пустая строка — контакт не показывается.
 * TODO(уточнить): e-mail, телефон и адрес PIONEER DIGITAL — до этого показываем только e-mail.
 */
export const CONTACTS = {
  email: 'info@gopdp.ru',
  phone: '',
  phoneHref: '',
  addressRu: '',
  addressEn: '',
  mapUrl: '',
  telegramChannel: '',
  telegramManager: '',
  telegramManagerHandle: '',
  vk: '',
} as const;

export const HAS_TELEGRAM = CONTACTS.telegramManager.length > 0;
export const HAS_PHONE = CONTACTS.phone.length > 0;
export const HAS_ADDRESS = CONTACTS.addressRu.length > 0;
