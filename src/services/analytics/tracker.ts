import { getApiBaseUrl } from '@/services/api/client';

export const AAIRI_PROPERTY = 'aairi';
const CONSENT_KEY = 'aairi_cookie_consent_v1';
const VISITOR_KEY = 'aairi_vid';
const SESSION_KEY = 'aairi_sid';
const SESSION_AT = 'aairi_sid_at';
const SESSION_MS = 30 * 60 * 1000;

export type ConsentState = {
  choice: 'all' | 'custom' | 'necessary';
  analytics: boolean;
  functional: boolean;
  marketing: boolean;
  visitorId: string;
  updatedAt: string;
};

function uuid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function apiRoot() {
  const base = getApiBaseUrl();
  if (!base) return null;
  return base.replace(/\/+$/, '');
}

export function readConsent(): ConsentState | null {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as ConsentState;
  } catch {
    return null;
  }
}

export function visitorId() {
  const consent = readConsent();
  if (consent?.visitorId) return consent.visitorId;
  let id = localStorage.getItem(VISITOR_KEY);
  if (!id) {
    id = uuid();
    localStorage.setItem(VISITOR_KEY, id);
  }
  return id;
}

function sessionId() {
  const now = Date.now();
  const last = Number(sessionStorage.getItem(SESSION_AT) || 0);
  let id = sessionStorage.getItem(SESSION_KEY);
  if (!id || now - last > SESSION_MS) {
    id = uuid();
    sessionStorage.setItem(SESSION_KEY, id);
  }
  sessionStorage.setItem(SESSION_AT, String(now));
  return id;
}

function utm() {
  const params = new URLSearchParams(window.location.search);
  return {
    utmSource: params.get('utm_source') || undefined,
    utmMedium: params.get('utm_medium') || undefined,
    utmCampaign: params.get('utm_campaign') || undefined,
  };
}

async function post(path: string, body: unknown) {
  const root = apiRoot();
  if (!root) return null;
  try {
    const response = await fetch(`${root}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
      keepalive: true,
    });
    return response.json().catch(() => null);
  } catch {
    return null;
  }
}

export async function saveConsent(next: Omit<ConsentState, 'visitorId' | 'updatedAt'>) {
  const state: ConsentState = {
    ...next,
    visitorId: visitorId(),
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(CONSENT_KEY, JSON.stringify(state));
  await post('/api/v1/analytics/consent', {
    property: AAIRI_PROPERTY,
    visitorId: state.visitorId,
    choice: state.choice,
    analytics: state.analytics,
    functional: state.functional,
    marketing: state.marketing,
  });
  window.dispatchEvent(new Event('aairi:consent-changed'));
  return state;
}

export function canTrackAnalytics() {
  return Boolean(readConsent()?.analytics);
}

export function track(events: Array<Record<string, unknown>>) {
  const consent = readConsent();
  if (!consent?.analytics) return;
  const payload = {
    property: AAIRI_PROPERTY,
    visitorId: visitorId(),
    sessionId: sessionId(),
    consent: {
      analytics: consent.analytics,
      functional: consent.functional,
      marketing: consent.marketing,
    },
    events: events.map((event) => ({
      ...utm(),
      referrer: document.referrer || undefined,
      ...event,
    })),
  };
  void post('/api/v1/analytics/track', payload);
}

export function trackPageView(path = window.location.pathname, title = document.title) {
  track([{ type: 'page_view', path, title }]);
}

export function trackContentView(contentId: number, path = window.location.pathname, title = document.title) {
  track([{ type: 'content_view', contentId, path, title }]);
}

export function trackPing(path = window.location.pathname, durationMs = 15000) {
  track([{ type: 'page_ping', path, title: document.title, durationMs }]);
}

export async function toggleLike(contentId: number, liked: boolean) {
  if (!canTrackAnalytics()) return null;
  const root = apiRoot();
  if (!root) return null;
  const visitor = visitorId();
  const response = await fetch(`${root}/api/v1/content/${contentId}/like${liked ? '' : `?visitorId=${encodeURIComponent(visitor)}`}`, {
    method: liked ? 'POST' : 'DELETE',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ property: AAIRI_PROPERTY, visitorId: visitor }),
  });
  const payload = await response.json().catch(() => null);
  return payload?.data as { likes: number; liked: boolean } | null;
}

export async function fetchEngagement(contentId: number) {
  const root = apiRoot();
  if (!root) return { likes: 0, liked: false };
  const visitor = readConsent()?.visitorId || localStorage.getItem(VISITOR_KEY) || '';
  const response = await fetch(
    `${root}/api/v1/content/${contentId}/engagement?property=${AAIRI_PROPERTY}&visitorId=${encodeURIComponent(visitor)}`,
  );
  const payload = await response.json().catch(() => null);
  return (payload?.data as { likes: number; liked: boolean }) || { likes: 0, liked: false };
}

export async function recordDownload(contentId: number) {
  if (!canTrackAnalytics()) return;
  await post(`/api/v1/media/${contentId}/download`, { property: AAIRI_PROPERTY, visitorId: visitorId() });
}

export async function loadPrivacyConfig() {
  const root = apiRoot();
  if (!root) return null;
  try {
    const response = await fetch(`${root}/api/v1/analytics/privacy-config?property=${AAIRI_PROPERTY}`);
    const payload = await response.json();
    return payload?.data?.settings ?? null;
  } catch {
    return null;
  }
}
