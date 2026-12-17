type AnalyticsEventName =
  | 'page_view'
  | 'property_view'
  | 'whatsapp_click'
  | 'call_click'
  | 'viewing_request'
  | 'consultation_request'
  | 'listing_submission'
  | 'contact_submission';

const UTM_STORAGE_KEY = 'olat_utm_params';

export interface UtmParams {
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let initialized = false;

export function initAnalytics(): void {
  if (initialized || typeof window === 'undefined') return;
  const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID;
  if (!measurementId) return;

  initialized = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', measurementId, { send_page_view: false });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(script);
}

export function trackEvent(
  eventName: AnalyticsEventName,
  params?: Record<string, string | number | boolean | undefined>
): void {
  if (typeof window === 'undefined') return;
  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, params || {});
  }
}

export function captureUtmParams(): UtmParams {
  if (typeof window === 'undefined') {
    return { utm_source: null, utm_medium: null, utm_campaign: null };
  }

  const search = new URLSearchParams(window.location.search);
  const src = search.get('utm_source');
  const med = search.get('utm_medium');
  const camp = search.get('utm_campaign');

  if (src || med || camp) {
    const captured: UtmParams = {
      utm_source: src,
      utm_medium: med,
      utm_campaign: camp,
    };
    try {
      sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(captured));
    } catch {
      // Ignore storage errors
    }
    return captured;
  }

  try {
    const raw = sessionStorage.getItem(UTM_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as UtmParams;
  } catch {
    // Ignore storage errors
  }

  return { utm_source: null, utm_medium: null, utm_campaign: null };
}
