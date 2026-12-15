import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { canTrackAnalytics, trackPageView, trackPing } from '@/services/analytics/tracker';

export function AnalyticsListener() {
  const { pathname, search } = useLocation();
  const started = useRef(Date.now());

  useEffect(() => {
    if (!canTrackAnalytics()) return undefined;
    started.current = Date.now();
    trackPageView(`${pathname}${search}`, document.title);
    const ping = window.setInterval(() => {
      if (document.visibilityState === 'visible') trackPing(pathname, 15000);
    }, 15000);
    return () => window.clearInterval(ping);
  }, [pathname, search]);

  useEffect(() => {
    const onConsent = () => {
      if (canTrackAnalytics()) trackPageView(window.location.pathname, document.title);
    };
    window.addEventListener('aairi:consent-changed', onConsent);
    return () => window.removeEventListener('aairi:consent-changed', onConsent);
  }, []);

  return null;
}
