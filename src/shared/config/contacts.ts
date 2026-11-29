/** Контакты компании — единый источник для шапки, футера, формы и разметки */
export const CONTACTS = {
  email: 'reception.co@cd-it.ru',
  phone: '+7 (498) 578-77-44',
  phoneHref: 'tel:+74985787744',
  addressRu: '101000, г. Москва, ул. Покровка, д. 47А',
  addressEn: '47A Pokrovka St., Moscow 101000, Russia',
  mapUrl: 'https://yandex.ru/maps/?text=%D0%9C%D0%BE%D1%81%D0%BA%D0%B2%D0%B0%2C%20%D0%9F%D0%BE%D0%BA%D1%80%D0%BE%D0%B2%D0%BA%D0%B0%2C%2047%D0%90',
  /** Пустая строка — канала нет, ссылки и вкладка Telegram не показываются */
  telegramChannel: '',
  telegramManager: '',
  telegramManagerHandle: '',
  vk: '',
} as const;

export const HAS_TELEGRAM = CONTACTS.telegramManager.length > 0;
