import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

/** Выбор языка: /ru, /en; страницы сайта открыты всем */
export default createMiddleware(routing);

export const config = {
  matcher: '/((?!api|trpc|_next|_vercel|.*\\..*).*)'
};
