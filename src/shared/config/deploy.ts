/**
 * Статическая сборка-зеркало для GitHub Pages (scripts/build-pages.sh).
 * Без сервера: нет API — заявки принимаются через Telegram,
 * блог собирается из постов Telegram-канала и пререндерится целиком.
 */
export const IS_STATIC_EXPORT = process.env.NEXT_PUBLIC_STATIC_EXPORT === '1';
