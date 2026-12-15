import { useEffect, useState } from 'react';
import { loadPrivacyConfig, readConsent, saveConsent, type ConsentState } from '@/services/analytics/tracker';

type Settings = {
  bannerTitle: string;
  bannerBody: string;
  privacyUrl: string;
  cookieUrl: string;
  categories?: Record<string, { label?: string; description?: string }>;
};

const DEFAULT: Settings = {
  bannerTitle: 'Cookies and privacy',
  bannerBody:
    'AAIRI uses strictly necessary cookies to run this website. With your permission we also use analytics cookies to understand visits and content engagement. You can change this choice at any time.',
  privacyUrl: '/privacy',
  cookieUrl: '/privacy',
};

export function CookieConsent() {
  const [open, setOpen] = useState(false);
  const [settingsPanel, setSettingsPanel] = useState(false);
  const [config, setConfig] = useState<Settings>(DEFAULT);
  const [analytics, setAnalytics] = useState(false);
  const [functional, setFunctional] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    const existing = readConsent();
    if (!existing) setOpen(true);
    else {
      setAnalytics(existing.analytics);
      setFunctional(existing.functional);
      setMarketing(existing.marketing);
    }
    void loadPrivacyConfig().then((item) => {
      if (item) setConfig(item);
    });
    const reopen = () => {
      const current = readConsent();
      if (current) {
        setAnalytics(current.analytics);
        setFunctional(current.functional);
        setMarketing(current.marketing);
      }
      setOpen(true);
      setSettingsPanel(true);
    };
    window.addEventListener('aairi:open-cookie-settings', reopen);
    return () => window.removeEventListener('aairi:open-cookie-settings', reopen);
  }, []);

  async function choose(choice: ConsentState['choice']) {
    if (choice === 'all') {
      await saveConsent({ choice, analytics: true, functional: true, marketing: true });
    } else if (choice === 'necessary') {
      await saveConsent({ choice, analytics: false, functional: false, marketing: false });
    } else {
      await saveConsent({ choice, analytics, functional, marketing });
    }
    setOpen(false);
    setSettingsPanel(false);
  }

  if (!open) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-[60] p-3 sm:p-4">
      <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-surface p-5 shadow-[0_16px_50px_rgba(15,28,22,0.18)]">
        <p className="font-display text-sm font-extrabold uppercase tracking-[0.16em] text-primary">NDPA notice</p>
        <h2 className="mt-2 font-display text-xl font-extrabold text-fg">{config.bannerTitle}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">{config.bannerBody}</p>
        <p className="mt-2 text-xs text-muted">
          Read the{' '}
          <a href={config.privacyUrl} className="font-semibold text-primary underline-offset-2 hover:underline">
            privacy policy
          </a>
          . Strictly necessary cookies stay on so the site can function.
        </p>

        {settingsPanel ? (
          <div className="mt-4 space-y-3 rounded-xl border border-border p-3 text-sm">
            <label className="flex items-start gap-3">
              <input type="checkbox" checked disabled className="mt-1" />
              <span>
                <strong className="text-fg">Strictly necessary</strong>
                <span className="mt-0.5 block text-xs text-muted">Always on. Security, sessions and essential functions.</span>
              </span>
            </label>
            <label className="flex items-start gap-3">
              <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} className="mt-1" />
              <span>
                <strong className="text-fg">Analytics</strong>
                <span className="mt-0.5 block text-xs text-muted">Visitor numbers, page views, traffic sources and article engagement.</span>
              </span>
            </label>
            <label className="flex items-start gap-3">
              <input type="checkbox" checked={functional} onChange={(e) => setFunctional(e.target.checked)} className="mt-1" />
              <span>
                <strong className="text-fg">Functional</strong>
                <span className="mt-0.5 block text-xs text-muted">Remembers preferences such as theme.</span>
              </span>
            </label>
            <label className="flex items-start gap-3">
              <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} className="mt-1" />
              <span>
                <strong className="text-fg">Marketing</strong>
                <span className="mt-0.5 block text-xs text-muted">Campaign attribution only (UTM). No advertising profiles.</span>
              </span>
            </label>
          </div>
        ) : null}

        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          <button
            type="button"
            onClick={() => void choose('all')}
            className="rounded-full bg-primary px-4 py-2.5 text-sm font-bold text-primary-fg hover:opacity-90"
          >
            Accept all
          </button>
          <button
            type="button"
            onClick={() => void choose('necessary')}
            className="rounded-full border border-border px-4 py-2.5 text-sm font-semibold text-fg hover:bg-hover"
          >
            Decline optional cookies
          </button>
          {settingsPanel ? (
            <button
              type="button"
              onClick={() => void choose('custom')}
              className="rounded-full border border-primary px-4 py-2.5 text-sm font-semibold text-primary"
            >
              Save choices
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSettingsPanel(true)}
              className="rounded-full px-4 py-2.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              Cookie settings
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function openCookieSettings() {
  window.dispatchEvent(new Event('aairi:open-cookie-settings'));
}
