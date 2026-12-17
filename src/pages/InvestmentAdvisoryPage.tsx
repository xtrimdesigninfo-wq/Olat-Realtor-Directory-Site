import { Compass, Globe2, LineChart, ShieldCheck } from 'lucide-react';
import { LeadForm } from '../components/LeadForm';
import { SeoHead } from '../components/SeoHead';

export default function InvestmentAdvisoryPage() {
  return (
    <>
      <SeoHead
        title="Real Estate Investment & Diaspora Advisory | Olat Realtors"
        description="Safe, transparent Nigerian real estate investment advisory for local portfolio builders and Nigerians in the diaspora."
      />

      <section className="border-b border-[#E2DACC] bg-[#0F3D2E] py-16 text-[#FAF7F2]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#B8925A]">
            For Local &amp; Diaspora Investors
          </p>
          <h1 className="mt-2 max-w-3xl text-[32px] font-semibold tracking-tight sm:text-[46px] [text-wrap:balance]">
            Invest in Nigerian Real Estate Without Compromising on Verification
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#EDE3D1]">
            Built for professionals in Lagos, Abuja, the UK, North America, and Europe who want
            clean titles, verifiable survey coordinates, and disciplined yield projections.
          </p>
        </div>
      </section>

      <section className="bg-[#FAF7F2] py-16">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 lg:col-span-6">
            <h2 className="text-2xl font-semibold text-[#1C2420] sm:text-3xl">
              How We Protect Diaspora &amp; Portfolio Capital
            </h2>

            {[
              {
                icon: Globe2,
                title: 'Remote-Ready Due Diligence',
                desc: 'We release survey coordinates and redacted title copies so your independent lawyer or surveyor can verify directly at the land registry before funds move.',
              },
              {
                icon: LineChart,
                title: 'Realistic Yield & Cashflow Modeling',
                desc: 'No inflated 25% promises—we share grounded net rental yields, vacancy realities, and service charge impacts across Lekki, Ikoyi, Victoria Island, and Abuja.',
              },
              {
                icon: Compass,
                title: 'Live Video Inspections & Milestone Audits',
                desc: 'Scheduled live walkthroughs for off-plan or land investments with dated progress reports from our construction engineers.',
              },
              {
                icon: ShieldCheck,
                title: 'Clean Exit & Resale Liquidity Focus',
                desc: 'We prioritize high-demand corridors and bankable title documents so your asset remains liquid whenever you decide to exit or refinance.',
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

          <div className="rounded-[12px] border border-[#E2DACC] bg-white p-6 sm:p-8 lg:col-span-6">
            <h2 className="text-2xl font-semibold text-[#1C2420]">
              Book an Investment Strategy Session
            </h2>
            <p className="mt-1.5 mb-6 text-sm text-[#5E6B64]">
              Speak one-on-one with our advisory desk via video call, phone, or WhatsApp.
            </p>
            <LeadForm
              mode="consultation"
              defaultService="Real Estate Investment Advisory"
              submitLabel="Book Investment Session"
            />
          </div>
        </div>
      </section>
    </>
  );
}
