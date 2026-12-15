import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { AnnouncementBar } from '@/components/layout/AnnouncementBar';
import { WhatsAppJoinWidget } from '@/components/community/WhatsAppJoinWidget';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { AnalyticsListener } from '@/components/analytics/AnalyticsListener';
import { CookieConsent } from '@/components/privacy/CookieConsent';
import { SiteUtilities } from '@/components/navigation/SiteUtilities';

interface MainLayoutProps {
  children: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-fg"
      >
        Skip to main content
      </a>
      <AnnouncementBar />
      <Header />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
      <SiteUtilities />
      <WhatsAppJoinWidget />
      <CookieConsent />
      <AnalyticsListener />
    </div>
  );
}
