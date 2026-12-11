import { useRef, useState } from 'react';
import { useServerReadiness } from '@/hooks/useServerReadiness';
import { ApiClientError } from '@/services/api/client';

function createIdempotencyKey() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `idem_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
}

function isUncertainFailure(err: unknown) {
  if (err instanceof ApiClientError) {
    return err.status === 0 || err.status >= 500 || err.code === 'REQUEST_FAILED';
  }
  return true;
}

export function useProtectedSubmission() {
  const readiness = useServerReadiness();
  const [submitting, setSubmitting] = useState(false);
  const keyRef = useRef(createIdempotencyKey());

  async function runProtected<T>(submit: (idempotencyKey: string) => Promise<T>): Promise<T | null> {
    const ready = await readiness.ensureReady();
    if (!ready) return null;
    setSubmitting(true);
    try {
      const result = await submit(keyRef.current);
      keyRef.current = createIdempotencyKey();
      return result;
    } catch (err) {
      if (!isUncertainFailure(err)) {
        keyRef.current = createIdempotencyKey();
      }
      throw err;
    } finally {
      setSubmitting(false);
    }
  }

  return {
    ...readiness,
    submitting,
    runProtected,
    idempotencyKey: keyRef.current,
  };
}
