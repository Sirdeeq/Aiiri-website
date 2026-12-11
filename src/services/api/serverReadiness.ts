import type { DatabaseStatus, ReadinessSnapshot, ServerStatus } from '@/types/server.types';
import { fetchHealth, HealthCheckError, healthTimeoutMs, warmupWindowMs } from '@/services/api/health';

const RETRY_MS = [2000, 4000, 8000, 10000];
const STALE_MS = 60_000;

function jitter(ms: number) {
  const delta = ms * 0.2;
  return Math.round(ms - delta + Math.random() * delta * 2);
}

function isBrowserOffline() {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

export class ServerReadinessService {
  private listeners = new Set<() => void>();
  private inFlight: Promise<boolean> | null = null;
  private abort: AbortController | null = null;
  private warmupStartedAt: number | null = null;
  private retryIndex = 0;
  private listening = false;
  private snapshot: ReadinessSnapshot = {
    status: 'idle',
    ready: false,
    lastSuccessAt: null,
    attemptCount: 0,
    lastLatencyMs: null,
    lastError: null,
    database: 'unknown',
  };

  getSnapshot(): ReadinessSnapshot {
    return this.snapshot;
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  startWarmup() {
    this.bindConnectivity();
    if (isBrowserOffline()) {
      this.set({ status: 'offline', ready: false, lastError: 'No internet connection.' });
      return;
    }
    void this.ensureReady();
  }

  retry() {
    this.warmupStartedAt = Date.now();
    this.retryIndex = 0;
    return this.ensureReady({ force: true });
  }

  async ensureReady(options: { force?: boolean } = {}): Promise<boolean> {
    this.bindConnectivity();
    if (isBrowserOffline()) {
      this.set({ status: 'offline', ready: false, lastError: 'No internet connection.' });
      return false;
    }
    const fresh =
      this.snapshot.ready &&
      this.snapshot.lastSuccessAt != null &&
      Date.now() - this.snapshot.lastSuccessAt < STALE_MS;
    if (!options.force && fresh) return true;
    if (this.inFlight) return this.inFlight;
    this.inFlight = this.runLoop();
    try {
      return await this.inFlight;
    } finally {
      this.inFlight = null;
    }
  }

  private bindConnectivity() {
    if (this.listening || typeof window === 'undefined') return;
    this.listening = true;
    window.addEventListener('online', () => {
      this.warmupStartedAt = Date.now();
      this.retryIndex = 0;
      void this.ensureReady({ force: true });
    });
    window.addEventListener('offline', () => {
      this.abort?.abort();
      this.set({ status: 'offline', ready: false, lastError: 'No internet connection.' });
    });
  }

  private async runLoop(): Promise<boolean> {
    this.warmupStartedAt = this.warmupStartedAt ?? Date.now();
    while (true) {
      if (isBrowserOffline()) {
        this.set({ status: 'offline', ready: false, lastError: 'No internet connection.' });
        return false;
      }
      const ok = await this.checkOnce();
      if (ok) return true;
      if (this.snapshot.status === 'unavailable' && this.snapshot.lastError === 'Submission service is not configured.') {
        return false;
      }
      const elapsed = Date.now() - (this.warmupStartedAt ?? Date.now());
      if (elapsed >= warmupWindowMs()) {
        this.set({
          status: this.snapshot.status === 'degraded' ? 'degraded' : 'unavailable',
          ready: false,
        });
        return false;
      }
      const wait = jitter(RETRY_MS[Math.min(this.retryIndex, RETRY_MS.length - 1)]);
      this.retryIndex += 1;
      await this.delay(wait);
    }
  }

  private async checkOnce(): Promise<boolean> {
    this.abort?.abort();
    this.abort = new AbortController();
    const timeout = globalThis.setTimeout(() => this.abort?.abort(), healthTimeoutMs());
    const started = Date.now();
    this.set({
      status: this.snapshot.attemptCount === 0 ? 'checking' : 'warming',
      ready: false,
      attemptCount: this.snapshot.attemptCount + 1,
    });
    try {
      const data = await fetchHealth(this.abort.signal);
      this.retryIndex = 0;
      this.set({
        status: 'ready',
        ready: true,
        lastSuccessAt: Date.now(),
        lastLatencyMs: Date.now() - started,
        lastError: null,
        database: data.database === 'connected' ? 'connected' : 'unknown',
      });
      return true;
    } catch (err) {
      this.applyError(err, Date.now() - started);
      return false;
    } finally {
      globalThis.clearTimeout(timeout);
    }
  }

  private applyError(err: unknown, latency: number) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      this.set({
        status: 'warming',
        ready: false,
        lastLatencyMs: latency,
        lastError: 'The submission service is taking longer than usual.',
      });
      return;
    }
    if (err instanceof HealthCheckError) {
      let status: ServerStatus = 'warming';
      let database: DatabaseStatus = 'unknown';
      if (err.kind === 'config') status = 'unavailable';
      else if (err.kind === 'offline') status = 'offline';
      else if (err.httpStatus === 503) {
        status = 'degraded';
        database = 'disconnected';
      } else if (err.httpStatus && ![502, 503, 504].includes(err.httpStatus) && err.httpStatus < 500) {
        status = 'unavailable';
      }
      this.set({ status, ready: false, lastLatencyMs: latency, lastError: err.message, database });
      return;
    }
    this.set({
      status: 'warming',
      ready: false,
      lastLatencyMs: latency,
      lastError: 'We are establishing a connection.',
    });
  }

  private delay(ms: number) {
    return new Promise<void>((resolve) => {
      globalThis.setTimeout(resolve, ms);
    });
  }

  private set(patch: Partial<ReadinessSnapshot>) {
    this.snapshot = { ...this.snapshot, ...patch };
    this.listeners.forEach((listener) => listener());
  }
}

export const serverReadiness = new ServerReadinessService();
