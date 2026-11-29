'use client';

import { useEffect, useRef } from 'react';
import { subscribeTicker, type TickHandler } from './ticker';

/**
 * Подписка компонента на общий тикер. Обработчик хранится в ref,
 * поэтому его можно передавать инлайном без пересоздания подписки.
 */
export function useTicker(handler: TickHandler, enabled = true): void {
  const ref = useRef<TickHandler>(handler);

  useEffect(() => {
    ref.current = handler;
  });

  useEffect(() => {
    if (!enabled) return undefined;
    return subscribeTicker((time, dt) => ref.current(time, dt));
  }, [enabled]);
}
