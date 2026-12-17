import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSiteSettings } from '../hooks/use-data';
import { trackEvent } from '../lib/analytics';

export function Footer() {
  const { data: settings } = useSiteSettings();
  const year = new Date().getFullYear();

  const phone = settings?.phone || '+234 803 555 0194';
  const email = settings?.email || 'advisory@olatrealtors.com';
  const address =
    settings?.address ||
    'Suite 204, Admiralty Plaza, Admiralty Way, Lekki Phase 1, Lagos, Nigeria';
  const officeHours =
    settings?.office_hours || 'Mon – Fri: 8:30 AM – 6:00 PM | Sat: 10:00 AM – 4:00 PM';
  const cacNumber = settings?.cac_number || 'RC 1849203';

  return (
    <footer className="border-t border-[#E2DACC] bg-[#0F3D2E] text-[#FAF7F2] pb-20 md:pb-0">
      <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5 text-lg font-semibold">
              <span>Olat Realtors &amp; Construction</span>
            </Link>
            <p className="text-sm leading-relaxed text-[#EDE3D1]/90">
              The Trusted Real Estate Partner for Better Property Decisions. We help families,
              corporates, and diaspora investors buy, lease, and manage verified Nigerian real
              estate with complete transparency.
            </p>
            <p className="text-xs font-medium text-[#B8925A]">CAC Registered · {cacNumber}</p>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#B8925A]">
              Explore Properties
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#EDE3D1]/90">
              <li>
                <Link to="/buy" className="hover:text-white transition-colors">
                  Properties for Sale
                </Link>
              </li>
              <li>
                <Link to="/rent" className="hover:text-white transition-colors">
                  Residential Rentals
                </Link>
              </li>
              <li>
                <Link to="/commercial" className="hover:text-white transition-colors">
                  Commercial Brokerage
                </Link>
              </li>
              <li>
                <Link to="/land" className="hover:text-white transition-colors">
                  Land &amp; Development
                </Link>
              </li>
              <li>
                <Link to="/sell" className="hover:text-white transition-colors">
                  List Your Property
                </Link>
              </li>
              <li>
                <Link to="/testimonials" className="hover:text-white transition-colors">
                  Client Testimonials
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#B8925A]">
              Advisory &amp; Services
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#EDE3D1]/90">
              <li>
                <Link to="/services" className="hover:text-white transition-colors">
                  All 8 Real Estate Services
                </Link>
              </li>
              <li>
                <Link to="/property-management" className="hover:text-white transition-colors">
                  Property Management
                </Link>
              </li>
              <li>
                <Link to="/investment-advisory" className="hover:text-white transition-colors">
                  Investment &amp; Diaspora Advisory
                </Link>
              </li>
              <li>
                <Link to="/book-consultation" className="hover:text-white transition-colors">
                  Book a Consultation
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About Olat Realtors
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact Office
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#B8925A]">
              Office &amp; Direct Desk
            </h2>
            <ul className="space-y-3 text-sm text-[#EDE3D1]/90">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B8925A]" aria-hidden="true" />
                <span>{address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#B8925A]" aria-hidden="true" />
                <a
                  href={`tel:${phone.replace(/[^\d+]/g, '')}`}
                  onClick={() => trackEvent('call_click', { location: 'footer' })}
                  className="hover:text-white tabular-nums"
                >
                  {phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#B8925A]" aria-hidden="true" />
                <a href={`mailto:${email}`} className="hover:text-white">
                  {email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#B8925A]" aria-hidden="true" />
                <span>{officeHours}</span>
              </li>
            </ul>

            <div className="flex flex-wrap gap-3 pt-2 text-xs font-medium text-[#EDE3D1]">
              {settings?.instagram && (
                <a
                  href={settings.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white underline-offset-4 hover:underline"
                >
                  Instagram
                </a>
              )}
              {settings?.linkedin && (
                <a
                  href={settings.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white underline-offset-4 hover:underline"
                >
                  LinkedIn
                </a>
              )}
              {settings?.facebook && (
                <a
                  href={settings.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white underline-offset-4 hover:underline"
                >
                  Facebook
                </a>
              )}
              {settings?.x && (
                <a
                  href={settings.x}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white underline-offset-4 hover:underline"
                >
                  X
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/15 pt-8 text-xs text-[#EDE3D1]/80 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {year} Olat Realtors and Construction. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/privacy-policy" className="hover:text-white">
              Privacy Policy (NDPA 2023)
            </Link>
            <Link to="/terms" className="hover:text-white">
              Terms of Use
            </Link>
            <Link to="/admin/login" className="hover:text-white">
              Staff Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
