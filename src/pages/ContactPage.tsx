import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { LeadForm } from '../components/LeadForm';
import { SeoHead } from '../components/SeoHead';
import { useSiteSettings } from '../hooks/use-data';
import { trackEvent } from '../lib/analytics';
import { buildWhatsAppLink } from '../lib/whatsapp';

export default function ContactPage() {
  const { data: settings } = useSiteSettings();
  const phone = settings?.phone || '+234 803 555 0194';
  const email = settings?.email || 'advisory@olatrealtors.com';
  const address =
    settings?.address ||
    'Suite 204, Admiralty Plaza, Admiralty Way, Lekki Phase 1, Lagos, Nigeria';
  const officeHours =
    settings?.office_hours || 'Mon – Fri: 8:30 AM – 6:00 PM | Sat: 10:00 AM – 4:00 PM';
  const mapQuery = settings?.map_embed_query || 'Admiralty Way, Lekki Phase 1, Lagos, Nigeria';
  const waHref = buildWhatsAppLink(
    settings?.whatsapp_number || '2348035550194',
    "Hi Olat Realtors, I'd like to speak with your advisory office."
  );

  return (
    <>
      <SeoHead
        title="Contact Olat Realtors and Construction | Lagos & Abuja"
        description="Reach Olat Realtors and Construction by phone, WhatsApp, or email, or visit our Lekki Phase 1 advisory office."
      />

      <section className="border-b border-[#E2DACC] bg-[#EDE3D1]/65 py-14 sm:py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#B8925A]">
            Speak With An Advisor
          </p>
          <h1 className="mt-2 text-[32px] font-semibold tracking-tight text-[#1C2420] sm:text-[44px]">
            Contact Olat Realtors
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#5E6B64]">
            Direct, accountable communication from your first question to handover. Visit our Lekki
            Phase 1 office or reach us via phone, WhatsApp, or the form below.
          </p>
        </div>
      </section>

      <section className="bg-[#FAF7F2] py-14 sm:py-16">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 lg:col-span-5">
            <div className="space-y-4 rounded-[12px] border border-[#E2DACC] bg-white p-6">
              <h2 className="text-xl font-semibold text-[#1C2420]">Office Details</h2>

              <div className="flex items-start gap-3 text-sm">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#0F3D2E]" aria-hidden="true" />
                <div>
                  <p className="font-medium text-[#1C2420]">Head Office</p>
                  <p className="text-[#5E6B64]">{address}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#0F3D2E]" aria-hidden="true" />
                <div>
                  <p className="font-medium text-[#1C2420]">Direct Phone</p>
                  <a
                    href={`tel:${phone.replace(/[^\d+]/g, '')}`}
                    onClick={() => trackEvent('call_click', { location: 'contact_page' })}
                    className="text-[#0F3D2E] hover:underline tabular-nums"
                  >
                    {phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#0F3D2E]" aria-hidden="true" />
                <div>
                  <p className="font-medium text-[#1C2420]">Email</p>
                  <a href={`mailto:${email}`} className="text-[#0F3D2E] hover:underline">
                    {email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#0F3D2E]" aria-hidden="true" />
                <div>
                  <p className="font-medium text-[#1C2420]">Office Hours</p>
                  <p className="text-[#5E6B64]">{officeHours}</p>
                </div>
              </div>

              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('whatsapp_click', { location: 'contact_page' })}
                className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-[#25D366] px-4 text-sm font-semibold text-[#0E291A] hover:bg-[#1FB858]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>

            <div className="overflow-hidden rounded-[12px] border border-[#E2DACC] bg-[#EDE3D1]">
              <iframe
                title="Olat Realtors Office Location Map"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
                className="h-72 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          <div className="rounded-[12px] border border-[#E2DACC] bg-white p-6 sm:p-8 lg:col-span-7">
            <h2 className="text-2xl font-semibold text-[#1C2420]">Send Us a Message</h2>
            <p className="mt-1.5 mb-6 text-sm text-[#5E6B64]">
              Tell us what you need and our team will respond promptly through your preferred
              channel.
            </p>
            <LeadForm mode="contact" />
          </div>
        </div>
      </section>
    </>
  );
}
