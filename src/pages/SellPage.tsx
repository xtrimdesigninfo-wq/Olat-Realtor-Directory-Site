import { Camera, CheckCircle2, ShieldCheck, Users } from 'lucide-react';
import { LeadForm } from '../components/LeadForm';
import { SeoHead } from '../components/SeoHead';

export default function SellPage() {
  return (
    <>
      <SeoHead
        title="List Your Property With Olat Realtors | Verified Nigerian Brokerage"
        description="Sell or lease your residential, commercial, or land property faster with verified buyer screening, editorial photography, and transparent advisory."
      />

      <section className="border-b border-[#E2DACC] bg-[#EDE3D1]/65 py-14 sm:py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#B8925A]">
            For Property Owners &amp; Developers
          </p>
          <h1 className="mt-2 max-w-2xl text-[32px] font-semibold tracking-tight text-[#1C2420] sm:text-[44px] [text-wrap:balance]">
            List Your Property With Confidence
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#5E6B64]">
            We present your property professionally, pre-qualify prospective buyers and corporate
            tenants, and coordinate transparent closing without time-wasting inspections.
          </p>
        </div>
      </section>

      <section className="bg-[#FAF7F2] py-14 sm:py-16">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 lg:col-span-5">
            <h2 className="text-2xl font-semibold text-[#1C2420]">
              Why Owners Mandate Olat Realtors
            </h2>

            {[
              {
                icon: ShieldCheck,
                title: 'Pre-Vetted Serious Buyers',
                desc: 'We qualify buyer readiness, timeline, and proof of capacity before scheduling physical viewings.',
              },
              {
                icon: Camera,
                title: 'Editorial Property Presentation',
                desc: 'High-resolution photography, floor summaries, and verified title highlights that earn buyer trust immediately.',
              },
              {
                icon: Users,
                title: 'Direct Diaspora & Corporate Reach',
                desc: 'Access qualified Nigerian diaspora investors and corporate relocation desks looking for clean, titled assets.',
              },
              {
                icon: CheckCircle2,
                title: 'Standard Clear Mandate Terms',
                desc: 'Written agency agreements with clear statutory commission terms and zero unauthorized markups.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex gap-4 rounded-[12px] border border-[#E2DACC] bg-white p-5"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#EDE3D1] text-[#0F3D2E]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#1C2420]">{item.title}</h3>
                    <p className="mt-1 text-sm text-[#5E6B64]">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-[12px] border border-[#E2DACC] bg-white p-6 sm:p-8 lg:col-span-7">
            <h2 className="text-2xl font-semibold text-[#1C2420]">Submit Your Property Details</h2>
            <p className="mt-1.5 mb-6 text-sm text-[#5E6B64]">
              A senior listing advisor will review your submission and schedule a valuation and
              title check within 24 business hours.
            </p>
            <LeadForm mode="listing" />
          </div>
        </div>
      </section>
    </>
  );
}
