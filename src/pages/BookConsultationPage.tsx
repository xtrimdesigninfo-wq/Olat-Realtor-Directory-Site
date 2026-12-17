import { CheckCircle2 } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { LeadForm } from '../components/LeadForm';
import { SeoHead } from '../components/SeoHead';

export default function BookConsultationPage() {
  const [searchParams] = useSearchParams();
  const defaultService = searchParams.get('service') || '';

  return (
    <>
      <SeoHead
        title="Book a Property Consultation | Olat Realtors & Construction"
        description="Schedule a private property advisory session or verified inspection with Olat Realtors in Lagos, Abuja, or remotely from the diaspora."
      />

      <section className="border-b border-[#E2DACC] bg-[#EDE3D1]/65 py-14 sm:py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#B8925A]">
            Private Advisory Desk
          </p>
          <h1 className="mt-2 max-w-2xl text-[32px] font-semibold tracking-tight text-[#1C2420] sm:text-[44px] [text-wrap:balance]">
            Book a Consultation or Guided Viewing
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#5E6B64]">
            Share your criteria, budget, and preferred timeline. A senior Olat Realtors advisor
            will prepare a tailored shortlist of verified options and coordinate viewings.
          </p>
        </div>
      </section>

      <section className="bg-[#FAF7F2] py-14 sm:py-16">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-5 lg:col-span-5">
            <h2 className="text-2xl font-semibold text-[#1C2420]">What Happens Next</h2>
            <ul className="space-y-4 text-sm text-[#5E6B64]">
              {[
                'A dedicated advisor reviews your budget, corridor preference, and timeline within 2 business hours.',
                'You receive verified property dossiers including title document status and full cost breakdowns.',
                'We schedule physical inspections or live video tours for diaspora clients.',
                'Zero obligation—only move forward when documentation meets your solicitor’s satisfaction.',
              ].map((step) => (
                <li
                  key={step}
                  className="flex items-start gap-3 rounded-[12px] border border-[#E2DACC] bg-white p-4"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0F3D2E]" aria-hidden="true" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[12px] border border-[#E2DACC] bg-white p-6 sm:p-8 lg:col-span-7">
            <h2 className="mb-5 text-2xl font-semibold text-[#1C2420]">Consultation Details</h2>
            <LeadForm mode="consultation" defaultService={defaultService} />
          </div>
        </div>
      </section>
    </>
  );
}
