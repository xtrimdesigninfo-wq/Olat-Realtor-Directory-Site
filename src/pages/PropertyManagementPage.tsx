import { CheckCircle2, ClipboardCheck, ShieldCheck, Wrench } from 'lucide-react';
import { LeadForm } from '../components/LeadForm';
import { SeoHead } from '../components/SeoHead';

export default function PropertyManagementPage() {
  return (
    <>
      <SeoHead
        title="Property Management for Nigerian Landlords | Olat Realtors"
        description="Protect your rental income and building condition with vetted tenants, prompt rent remittance, and transparent maintenance reporting."
      />

      <section className="border-b border-[#E2DACC] bg-[#0F3D2E] py-16 text-[#FAF7F2]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#B8925A]">
            For Residential &amp; Commercial Landlords
          </p>
          <h1 className="mt-2 max-w-3xl text-[32px] font-semibold tracking-tight sm:text-[46px] [text-wrap:balance]">
            Consistent Rental Income Without Day-to-Day Landlord Stress
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#EDE3D1]">
            Whether you live in Lagos, Abuja, or overseas, Olat Realtors handles tenant screening,
            rent enforcement, and preventive building care with clear quarterly statements.
          </p>
        </div>
      </section>

      <section className="bg-[#FAF7F2] py-16">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 lg:col-span-6">
            <h2 className="text-2xl font-semibold text-[#1C2420] sm:text-3xl">
              Structured Stewardship For Your Asset
            </h2>
            <p className="text-base text-[#5E6B64]">
              Poor management erodes property value faster than market cycles. Our combined
              brokerage and construction engineering team protects both cash flow and structure.
            </p>

            <div className="grid gap-4">
              {[
                {
                  icon: ShieldCheck,
                  title: 'Rigorous Tenant Vetting',
                  desc: 'Employment, corporate guarantee, and previous landlord verification before any keys are handed over.',
                },
                {
                  icon: ClipboardCheck,
                  title: 'Transparent Rent & Service Administration',
                  desc: 'Automated renewal reminders, timely collection, and itemized statements with zero unapproved deductions.',
                },
                {
                  icon: Wrench,
                  title: 'Construction-Backed Maintenance',
                  desc: 'Routine plumbing, electrical, waterproofing, and generator audits handled by vetted technicians with owner sign-off.',
                },
                {
                  icon: CheckCircle2,
                  title: 'Quarterly Photo & Condition Reports',
                  desc: 'Detailed digital inspection packs delivered to local and diaspora landlords every quarter.',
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
          </div>

          <div className="rounded-[12px] border border-[#E2DACC] bg-white p-6 sm:p-8 lg:col-span-6">
            <h2 className="text-2xl font-semibold text-[#1C2420]">
              Request a Property Management Proposal
            </h2>
            <p className="mt-1.5 mb-6 text-sm text-[#5E6B64]">
              Tell us about your unit or estate and we will prepare a tailored management fee and
              yield schedule.
            </p>
            <LeadForm
              mode="consultation"
              defaultService="Property Management"
              submitLabel="Request Management Proposal"
            />
          </div>
        </div>
      </section>
    </>
  );
}
