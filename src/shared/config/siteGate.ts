import 'server-only';

/**
 * Только для сервера (proxy.ts, app/api/unlock) и намеренно не в баррели config:
 * её импортируют клиентские компоненты, и пароль попал бы в JS браузера.
 *
 * Закрытый доступ к лендингу: без верного пароля вместо страниц отдаётся форма входа
 * (proxy.ts), пароль проверяет app/api/unlock. Пароль захардкожен намеренно.
 */
export const SITE_PASSWORD = 'svo2026';

export const SITE_GATE_COOKIE = 'site_gate';

/** Срок жизни cookie доступа, секунды (30 дней) */
export const SITE_GATE_MAX_AGE = 60 * 60 * 24 * 30;

/** Значение cookie — хэш пароля, сам пароль в браузер не попадает */
export async function siteGateToken(): Promise<string> {
  const data = new TextEncoder().encode(`kod-otkrytiya:${SITE_PASSWORD}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/** Только относительный путь внутри сайта, чтобы форму нельзя было использовать для редиректа наружу */
export function safeNextPath(raw: unknown): string {
  if (typeof raw !== 'string' || !raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/\\')) {
    return '/';
  }
  return raw;
}
