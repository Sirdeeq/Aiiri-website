import { describe, expect, it, vi } from 'vitest';
import { HealthCheckError, parseHealthResponse } from '@/services/api/health';
import { ServerReadinessService } from '@/services/api/serverReadiness';

describe('health response parsing', () => {
  it('accepts a ready JSON envelope', () => {
    const data = parseHealthResponse(
      200,
      'application/json',
      JSON.stringify({ success: true, data: { status: 'ready', database: 'connected' } }),
    );
    expect(data.database).toBe('connected');
  });

  it('rejects Render HTML startup pages', () => {
    expect(() => parseHealthResponse(503, 'text/html', '<!DOCTYPE html><html><body>Starting...</body></html>')).toThrow(
      HealthCheckError,
    );
  });

  it('rejects invalid JSON', () => {
    expect(() => parseHealthResponse(200, 'application/json', '{not-json')).toThrow(HealthCheckError);
  });

  it('treats database unavailability as a health failure', () => {
    expect(() =>
      parseHealthResponse(
        503,
        'application/json',
        JSON.stringify({ success: false, error: { code: 'DB_UNAVAILABLE', message: 'Database is not connected.' } }),
      ),
    ).toThrow(HealthCheckError);
  });
});

describe('server readiness singleton', () => {
  it('shares one in-flight check across overlapping ensureReady calls', async () => {
    vi.stubEnv('VITE_API_BASE_URL', 'https://example.test');
    const service = new ServerReadinessService();
    const originalFetch = globalThis.fetch;
    let calls = 0;
    globalThis.fetch = async () => {
      calls += 1;
      await new Promise((resolve) => setTimeout(resolve, 40));
      return new Response(JSON.stringify({ success: true, data: { status: 'ready', database: 'connected' } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    };
    try {
      const [a, b] = await Promise.all([service.ensureReady(), service.ensureReady()]);
      expect(a).toBe(true);
      expect(b).toBe(true);
      expect(calls).toBe(1);
    } finally {
      globalThis.fetch = originalFetch;
      vi.unstubAllEnvs();
    }
  });
});
