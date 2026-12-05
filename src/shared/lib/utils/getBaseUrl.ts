/**
 * Получает базовый URL сайта в зависимости от окружения
 * @returns {string} Базовый URL сайта
 */
export function getBaseUrl(): string {
  if (process.env.NEXT_PUBLIC_BASE_URL) {
    return process.env.NEXT_PUBLIC_BASE_URL;
  }

  if (process.env.NODE_ENV === 'development') {
    return 'http://localhost:3003';
  }

  return 'https://gopdp.ru';
}
