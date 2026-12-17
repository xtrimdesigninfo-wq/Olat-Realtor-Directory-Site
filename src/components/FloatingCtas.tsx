import { Calendar, MessageCircle, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSiteSettings } from '../hooks/use-data';
import { trackEvent } from '../lib/analytics';
import { buildWhatsAppLink } from '../lib/whatsapp';

interface FloatingCtasProps {
  whatsappMessage?: string;
}

export function FloatingCtas({
  whatsappMessage = "Hi Olat Realtors, I'd like guidance on verified properties in Nigeria.",
}: FloatingCtasProps) {
  const { data: settings } = useSiteSettings();
  const phone = settings?.phone || '+234 803 555 0194';
  const whatsappNumber = settings?.whatsapp_number || '2348035550194';
  const waHref = buildWhatsAppLink(whatsappNumber, whatsappMessage);
  const telHref = `tel:${phone.replace(/[^\d+]/g, '')}`;

  return (
    <>
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackEvent('whatsapp_click', { location: 'floating_desktop' })}
        aria-label="Chat with Olat Realtors on WhatsApp"
        className="fixed bottom-6 right-6 z-40 hidden md:inline-flex items-center gap-2.5 rounded-full bg-[#25D366] px-5 py-3 text-sm font-semibold text-[#0E291A] shadow-[0_10px_28px_rgba(15,61,46,0.22)] transition-transform duration-150 hover:scale-[1.03] hover:bg-[#1FB858]"
      >
        <MessageCircle className="h-5 w-5" aria-hidden="true" />
        <span>Chat on WhatsApp</span>
      </a>

      <div
        role="region"
        aria-label="Quick Mobile Actions"
        className="fixed inset-x-0 bottom-0 z-40 grid h-14 grid-cols-3 border-t border-[#E2DACC] bg-[#FAF7F2]/95 backdrop-blur-md md:hidden"
      >
        <a
          href={telHref}
          onClick={() => trackEvent('call_click', { location: 'mobile_sticky_bar' })}
          className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#1C2420] border-r border-[#E2DACC]"
        >
          <Phone className="h-4 w-4 text-[#0F3D2E]" aria-hidden="true" />
          <span>Call</span>
        </a>
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent('whatsapp_click', { location: 'mobile_sticky_bar' })}
          className="flex items-center justify-center gap-1.5 bg-[#25D366] text-xs font-semibold text-[#0E291A]"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          <span>WhatsApp</span>
        </a>
        <Link
          to="/book-consultation"
          className="flex items-center justify-center gap-1.5 bg-[#0F3D2E] text-xs font-semibold text-[#FAF7F2]"
        >
          <Calendar className="h-4 w-4" aria-hidden="true" />
          <span>Book Viewing</span>
        </Link>
      </div>
    </>
  );
}
