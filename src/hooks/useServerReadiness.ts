import { useSyncExternalStore } from 'react';
import { serverReadiness } from '@/services/api/serverReadiness';

export function useServerReadiness() {
  const snapshot = useSyncExternalStore(
    (listener) => serverReadiness.subscribe(listener),
    () => serverReadiness.getSnapshot(),
    () => serverReadiness.getSnapshot(),
  );

  return {
    ...snapshot,
    retry: () => serverReadiness.retry(),
    ensureReady: (options?: { force?: boolean }) => serverReadiness.ensureReady(options),
  };
}
