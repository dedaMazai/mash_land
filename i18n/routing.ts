import {defineRouting} from 'next-intl/routing';

/**
 * Русская версия — без префикса, адреса прежнего сайта cd-it.ru сохраняются (/documents/aos/0.2, /parking).
 * Английская версия нового сайта пока не публикуется: /en отдаёт прежний англоязычный лендинг
 * (public/en, см. proxy.ts), а переводы en.json остаются в паритете с ru.json до запуска.
 */
export const routing = defineRouting({
  locales: ['en', 'ru'],
  defaultLocale: 'ru',
  localePrefix: 'as-needed',
  // Язык не угадываем по браузеру и cookie: «/» всегда русская версия, как на прежнем сайте
  localeDetection: false,
});

/** Прежний англоязычный лендинг: public/en/index.html */
export const LEGACY_EN_PATH = '/en';
