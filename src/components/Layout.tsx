import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { captureUtmParams, trackEvent } from '../lib/analytics';
import { CompareDockAndModal } from './CompareModal';
import { FloatingCtas } from './FloatingCtas';
import { Footer } from './Footer';
import { Header } from './Header';

interface LayoutProps {
  children: ReactNode;
  whatsappMessage?: string;
}

export function ScrollToTop() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    captureUtmParams();
    trackEvent('page_view', { page_path: pathname + search });
  }, [pathname, search]);

  return null;
}

export function PublicLayout({ children, whatsappMessage }: LayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF7F2] text-[#1C2420]">
      <Header />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
      <CompareDockAndModal />
      <FloatingCtas whatsappMessage={whatsappMessage} />
    </div>
  );
}
