import { CheckCircle2, MessageCircle } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';
import { useSiteSettings } from '../hooks/use-data';
import { trackEvent } from '../lib/analytics';
import { buildWhatsAppLink } from '../lib/whatsapp';

export default function ThankYouPage() {
  const [searchParams] = useSearchParams();
  const { data: settings } = useSiteSettings();
  const type = searchParams.get('type') || 'contact';
  const name = searchParams.get('name') || '';
  const ref = searchParams.get('ref') || '';

  const copyByType: Record<string, { heading: string; detail: string; waText: string }> = {
    viewing: {
      heading: 'Viewing Request Received',
      detail: `Thank you${name ? `, ${name}` : ''}. Our inspection coordinator has received your viewing request${ref ? ` for property ${ref}` : ''} and will confirm your slot via your preferred contact method.`,
      waText: `Hi Olat Realtors, I just submitted a viewing request${ref ? ` for ${ref}` : ''} and would like to confirm my inspection slot.`,
    },
    consultation: {
      heading: 'Consultation Request Confirmed',
      detail: `Thank you${name ? `, ${name}` : ''}. A senior Olat Realtors advisor is reviewing your criteria and will reach out within 2 business hours.`,
      waText: 'Hi Olat Realtors, I just booked a consultation on your website and would like to connect with an advisor.',
    },
    listing: {
      heading: 'Property Submission Received',
      detail: `Thank you${name ? `, ${name}` : ''}. Our listing and verification desk has logged your property details and will contact you to schedule documentation review and photography.`,
      waText: 'Hi Olat Realtors, I just submitted my property details to list with your team.',
    },
    contact: {
      heading: 'Message Received',
      detail: `Thank you${name ? `, ${name}` : ''}. Your enquiry is now with our advisory desk and a team member will reply shortly.`,
      waText: 'Hi Olat Realtors, I just sent a message via your contact page and would like to follow up.',
    },
  };

  const info = copyByType[type] || copyByType.contact;
  const waHref = buildWhatsAppLink(settings?.whatsapp_number || '2348035550194', info.waText);

  return (
    <>
      <SeoHead
        title={`${info.heading} | Olat Realtors`}
        description="Thank you for contacting Olat Realtors and Construction. Here are your next steps."
        noIndex
      />

      <section className="bg-[#FAF7F2] py-16 sm:py-24">
        <div className="mx-auto max-w-2xl px-4 sm:px-6">
          <div className="rounded-[12px] border border-[#E2DACC] bg-white p-8 text-center sm:p-12">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EDE3D1] text-[#0F3D2E]">
              <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
            </div>

            <h1 className="mt-5 text-3xl font-semibold text-[#1C2420]">{info.heading}</h1>
            <p className="mt-3 text-base leading-relaxed text-[#5E6B64]">{info.detail}</p>

            <div className="mt-8 rounded-[10px] border border-[#E2DACC] bg-[#FAF7F2] p-5 text-left text-sm text-[#1C2420]">
              <p className="font-semibold text-[#0F3D2E]">What Happens Next</p>
              <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-[#5E6B64]">
                <li>Your dedicated advisor reviews your requirements and prepares title notes.</li>
                <li>We contact you via your preferred channel during office hours (or faster on WhatsApp).</li>
                <li>You review verified documentation and cost schedules before any commitment.</li>
              </ol>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('whatsapp_click', { location: 'thank_you' })}
                className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-[#25D366] px-5 text-sm font-semibold text-[#0E291A] hover:bg-[#1FB858]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Continue on WhatsApp</span>
              </a>
              <Link
                to="/properties"
                className="inline-flex h-11 items-center rounded-[10px] bg-[#0F3D2E] px-5 text-sm font-medium text-[#FAF7F2] hover:bg-[#1A5C45]"
              >
                Browse More Properties
              </Link>
              <Link
                to="/"
                className="inline-flex h-11 items-center rounded-[10px] border border-[#E2DACC] bg-white px-5 text-sm font-medium text-[#1C2420] hover:border-[#0F3D2E]"
              >
                Return Home
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
