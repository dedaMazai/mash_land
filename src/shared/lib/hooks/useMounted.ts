'use client';

import { useSyncExternalStore } from 'react';

const emptySubscribe = () => () => {};

/**
 * useMounted — true только после гидратации на клиенте.
 * Замена паттерна useEffect(() => setMounted(true)) без setState в эффекте.
 */
export function useMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}
