import { Menu, Phone, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useSiteSettings } from '../hooks/use-data';
import { trackEvent } from '../lib/analytics';
import { cn } from '../lib/utils';

const NAV_ITEMS = [
  { label: 'Buy', to: '/buy' },
  { label: 'Rent', to: '/rent' },
  { label: 'Commercial', to: '/commercial' },
  { label: 'Land', to: '/land' },
  { label: 'Services', to: '/services' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: settings } = useSiteSettings();
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const phone = settings?.phone || '+234 803 555 0194';
  const telHref = `tel:${phone.replace(/[^\d+]/g, '')}`;

  return (
    <header
      className={cn(
        'sticky top-0 z-40 w-full border-b transition-colors duration-200',
        scrolled
          ? 'border-[#E2DACC] bg-[#FAF7F2]/92 backdrop-blur-md shadow-[0_2px_16px_rgba(28,36,32,0.05)]'
          : 'border-[#E2DACC]/70 bg-[#FAF7F2]'
      )}
    >
      <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 text-lg font-semibold tracking-tight text-[#0F3D2E] whitespace-nowrap shrink-0"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="32" height="32" rx="8" fill="#0F3D2E" />
            <path
              d="M8 15L16 8.5L24 15V23.5H18.5V18H13.5V23.5H8V15Z"
              stroke="#FAF7F2"
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            <circle cx="16" cy="13.8" r="1.6" fill="#B8925A" />
          </svg>
          <span>Olat Realtors</span>
        </Link>

        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-6">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'relative py-1 text-[14px] font-medium transition-colors whitespace-nowrap shrink-0 hover:text-[#0F3D2E]',
                  isActive
                    ? 'text-[#0F3D2E] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:bg-[#0F3D2E]'
                    : 'text-[#5E6B64]'
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-4 shrink-0">
          <a
            href={telHref}
            onClick={() => trackEvent('call_click', { location: 'header' })}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1C2420] hover:text-[#0F3D2E] whitespace-nowrap shrink-0 tabular-nums"
          >
            <Phone className="h-4 w-4 text-[#B8925A]" aria-hidden="true" />
            <span>{phone}</span>
          </a>
          <Link
            to="/book-consultation"
            className="inline-flex h-10 items-center justify-center rounded-[10px] bg-[#0F3D2E] px-4 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#1A5C45] whitespace-nowrap shrink-0"
          >
            Book a Viewing
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-[#E2DACC] bg-white text-[#1C2420] lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-[#E2DACC] bg-[#FAF7F2] px-4 pb-6 pt-4 lg:hidden"
        >
          <nav aria-label="Mobile Navigation" className="flex flex-col space-y-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'flex h-11 items-center rounded-[8px] px-3 text-[15px] font-medium transition-colors',
                    isActive
                      ? 'bg-[#EDE3D1] text-[#0F3D2E]'
                      : 'text-[#1C2420] hover:bg-[#EDE3D1]/60'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/sell"
              className="flex h-11 items-center rounded-[8px] px-3 text-[15px] font-medium text-[#1C2420] hover:bg-[#EDE3D1]/60"
            >
              List Your Property
            </NavLink>
          </nav>

          <div className="mt-4 flex flex-col gap-3 border-t border-[#E2DACC] pt-4">
            <a
              href={telHref}
              onClick={() => trackEvent('call_click', { location: 'mobile_drawer' })}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] border border-[#E2DACC] bg-white px-4 text-sm font-medium text-[#1C2420] tabular-nums"
            >
              <Phone className="h-4 w-4 text-[#0F3D2E]" aria-hidden="true" />
              <span>Call {phone}</span>
            </a>
            <Link
              to="/book-consultation"
              className="inline-flex h-11 items-center justify-center rounded-[10px] bg-[#0F3D2E] px-4 text-sm font-medium text-[#FAF7F2]"
            >
              Book a Viewing
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
