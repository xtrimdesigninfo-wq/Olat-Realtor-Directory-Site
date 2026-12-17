import { Award, Building2, CheckCircle2, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';
import { useSiteSettings } from '../hooks/use-data';

const TEAM = [
  {
    name: 'Olatunji Adewale, ANIVS',
    role: 'Managing Principal & Lead Advisor',
    bio: 'Over 14 years advising private families, banks, and diaspora investors across Lagos and Abuja residential and commercial corridors.',
  },
  {
    name: 'Engr. Kemi Olawale, COREN',
    role: 'Head of Construction & Technical Inspections',
    bio: 'Civil and structural engineer overseeing pre-purchase structural audits, estate infrastructure reviews, and turnkey construction delivery.',
  },
  {
    name: 'Barr. Ibrahim Musa',
    role: 'Title & Due Diligence Lead',
    bio: 'Coordinates Alausa, Ikoyi Federal Registry, and AGIS title charting, Governor’s Consent perfection, and transaction documentation.',
  },
];

export default function AboutPage() {
  const { data: settings } = useSiteSettings();
  const cacNumber = settings?.cac_number || 'RC 1849203';

  return (
    <>
      <SeoHead
        title="About Olat Realtors and Construction | Trusted Nigerian Brokerage"
        description="Learn about Olat Realtors and Construction, our CAC registration, leadership team, and commitment to verified real estate in Nigeria."
      />

      <section className="border-b border-[#E2DACC] bg-[#EDE3D1]/65 py-14 sm:py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#B8925A]">
            Our Story &amp; Governance
          </p>
          <h1 className="mt-2 max-w-3xl text-[32px] font-semibold tracking-tight text-[#1C2420] sm:text-[44px] [text-wrap:balance]">
            The Trusted Real Estate Partner for Better Property Decisions
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#5E6B64]">
            Olat Realtors and Construction was founded to fix what frustrates property seekers in
            Nigeria most: unverified listings, opaque pricing, and unaccountable middlemen.
          </p>
          <p className="mt-3 text-sm font-semibold text-[#0F3D2E]">
            Corporate Affairs Commission (CAC) Registration: {cacNumber}
          </p>
        </div>
      </section>

      <section className="bg-[#FAF7F2] py-16">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-[#1C2420] sm:text-3xl">
              Brokerage Discipline Meets Construction Expertise
            </h2>
            <p className="text-base leading-relaxed text-[#5E6B64]">
              Many agencies focus strictly on closing a quick commission. Because Olat Realtors
              operates alongside an experienced construction and engineering practice, we evaluate
              properties on two essential fronts: legal title soundness and physical build
              integrity.
            </p>
            <p className="text-base leading-relaxed text-[#5E6B64]">
              From a 2-bedroom corporate apartment in Victoria Island to a 2,400 sqm development
              parcel in Lekki or a family residence in Maitama, every instruction is backed by
              documented title checks, upfront cost schedules, and responsive communication.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              {
                icon: ShieldCheck,
                title: 'Zero Fake Listings',
                desc: 'Every property listed is physically inspected and mandated directly with verified owners or developers.',
              },
              {
                icon: CheckCircle2,
                title: 'Full Fee Transparency',
                desc: 'Agency, legal, caution, and statutory perfection costs are stated clearly upfront.',
              },
              {
                icon: Building2,
                title: 'Engineering Oversight',
                desc: 'Structural drainage, foundation quality, and finishing standards checked before recommendation.',
              },
              {
                icon: Award,
                title: 'Accountable Follow-Through',
                desc: 'Dedicated single-point advisors from first WhatsApp enquiry to handover.',
              },
            ].map((val) => {
              const Icon = val.icon;
              return (
                <div
                  key={val.title}
                  className="rounded-[12px] border border-[#E2DACC] bg-white p-5"
                >
                  <Icon className="h-5 w-5 text-[#B8925A]" aria-hidden="true" />
                  <h3 className="mt-3 font-semibold text-[#1C2420]">{val.title}</h3>
                  <p className="mt-1 text-sm text-[#5E6B64]">{val.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-t border-[#E2DACC] bg-[#EDE3D1]/65 py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-semibold text-[#1C2420] sm:text-3xl">Leadership Team</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {TEAM.map((member) => (
              <div
                key={member.name}
                className="rounded-[12px] border border-[#E2DACC] bg-white p-6"
              >
                <p className="text-xs font-medium uppercase tracking-wider text-[#B8925A]">
                  {member.role}
                </p>
                <h3 className="mt-1.5 text-xl font-semibold text-[#1C2420]">{member.name}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[#5E6B64]">{member.bio}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap gap-3">
            <Link
              to="/properties"
              className="inline-flex h-11 items-center rounded-[10px] bg-[#0F3D2E] px-5 text-sm font-medium text-[#FAF7F2] hover:bg-[#1A5C45]"
            >
              Browse Verified Properties
            </Link>
            <Link
              to="/book-consultation"
              className="inline-flex h-11 items-center rounded-[10px] border border-[#E2DACC] bg-white px-5 text-sm font-medium text-[#1C2420] hover:border-[#0F3D2E]"
            >
              Book a Consultation
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
