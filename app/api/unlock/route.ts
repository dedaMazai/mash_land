import { NextRequest, NextResponse } from 'next/server';
import {
  SITE_GATE_COOKIE,
  SITE_GATE_MAX_AGE,
  SITE_PASSWORD,
  safeNextPath,
  siteGateToken,
} from '@/src/shared/config';

// Относительный Location: за обратным прокси request.url указывает на внутренний адрес
function seeOther(location: string): NextResponse {
  return new NextResponse(null, { status: 303, headers: { Location: location, 'Cache-Control': 'no-store' } });
}

// Форма входа (proxy.ts) шлёт сюда пароль; верный — ставим cookie и возвращаем на исходную страницу
export async function POST(request: NextRequest) {
  const form = await request.formData();
  const password = form.get('password');
  const next = safeNextPath(form.get('next'));

  if (password !== SITE_PASSWORD) {
    const back = new URL(next, 'http://gate.local');
    back.searchParams.set('gate', 'error');
    return seeOther(`${back.pathname}${back.search}`);
  }

  const response = seeOther(next);
  response.cookies.set(SITE_GATE_COOKIE, await siteGateToken(), {
    httpOnly: true,
    sameSite: 'lax',
    secure: request.nextUrl.protocol === 'https:',
    path: '/',
    maxAge: SITE_GATE_MAX_AGE,
  });
  return response;
}
