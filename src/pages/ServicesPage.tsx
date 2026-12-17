import {
  ArrowRight,
  Building2,
  Compass,
  FileCheck2,
  Home,
  Landmark,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';

const SERVICES = [
  {
    id: 'property-sales',
    title: '01. Property Sales & Purchase',
    icon: Home,
    summary:
      'Guided residential acquisition and disposal across Lagos and Abuja with strict title verification before commitment.',
    deliverables: [
      'Title search coordination at Alausa, Ikoyi, or AGIS registries',
      'Market price benchmarking and structured offer negotiation',
      'Contract review coordination with your legal counsel',
    ],
    ctaLabel: 'Book Sales Consultation',
    ctaTo: '/book-consultation?service=Property%20Sales%20%26%20Purchase',
  },
  {
    id: 'residential-rentals',
    title: '02. Residential Rentals & Leasing',
    icon: Building2,
    summary:
      'Curated serviced apartments, terraces, and family homes with every statutory fee disclosed from day one.',
    deliverables: [
      'Upfront total initial package breakdowns (rent, agency, legal, caution)',
      'Verified landlord ownership and estate service charge clarity',
      'Move-in condition checklists and tenancy agreement coordination',
    ],
    ctaLabel: 'Browse Rentals',
    ctaTo: '/rent',
  },
  {
    id: 'commercial-brokerage',
    title: '03. Commercial Brokerage',
    icon: Landmark,
    summary:
      'Grade-A corporate office floors, retail showrooms, and logistics warehouses matched to operational requirements.',
    deliverables: [
      'Victoria Island, Ikoyi, Ikeja, and Abuja CBD commercial sourcing',
      'Lease term structuring, fit-out periods, and parking allocations',
      'Zoning and commercial land-use verification',
    ],
    ctaLabel: 'View Commercial Listings',
    ctaTo: '/commercial',
  },
  {
    id: 'property-management',
    title: '04. Property Management',
    icon: ShieldCheck,
    summary:
      'Hands-free asset stewardship for individual landlords, institutional owners, and diaspora property holders.',
    deliverables: [
      'Comprehensive corporate & individual tenant background vetting',
      'Prompt rent collection, lease renewals, and remittance statements',
      'Scheduled preventive maintenance and vetted artisan oversight',
    ],
    ctaLabel: 'Explore Property Management',
    ctaTo: '/property-management',
  },
  {
    id: 'investment-advisory',
    title: '05. Real Estate Investment Advisory',
    icon: TrendingUp,
    summary:
      'Data-backed acquisition planning for high-yield rental portfolios, off-plan developments, and diaspora wealth preservation.',
    deliverables: [
      'Rental yield, capital appreciation, and exit liquidity modeling',
      'Developer track-record and structural quality audits',
      'Remote video inspections and independent surveyor introductions',
    ],
    ctaLabel: 'Explore Investment Advisory',
    ctaTo: '/investment-advisory',
  },
  {
    id: 'valuation-inspection',
    title: '06. Valuation & Inspection Coordination',
    icon: FileCheck2,
    summary:
      'Objective property condition assessments and fair market valuations backed by our construction team.',
    deliverables: [
      'Structural, dampness, drainage, and MEP visual inspections',
      'Comparable market sales evidence to prevent overpaying',
      'Written pre-purchase condition & remediation cost notes',
    ],
    ctaLabel: 'Request Inspection Advisory',
    ctaTo: '/book-consultation?service=Valuation%20%26%20Inspection%20Coordination',
  },
  {
    id: 'land-development',
    title: '07. Land & Development Opportunities',
    icon: Compass,
    summary:
      'Clean, chartable residential and mixed-use plots plus joint-venture development advisory.',
    deliverables: [
      'Survey plan coordinates shared upfront for independent charting',
      'C of O, Governor’s Consent, Gazette, and Excision verification',
      'Soil, flood-level, and construction feasibility advisory',
    ],
    ctaLabel: 'Explore Verified Land',
    ctaTo: '/land',
  },
  {
    id: 'property-marketing',
    title: '08. Property Marketing',
    icon: Sparkles,
    summary:
      'Strategic digital presentation and targeted buyer outreach for verified private sellers and estate developers.',
    deliverables: [
      'Architectural photography and clean specification briefs',
      'Qualified buyer and diaspora investor distribution',
      'Transparent weekly enquiry and inspection reporting',
    ],
    ctaLabel: 'List Your Property',
    ctaTo: '/sell',
  },
];

export default function ServicesPage() {
  return (
    <>
      <SeoHead
        title="Real Estate Services in Nigeria | Olat Realtors & Construction"
        description="Explore all 8 Olat Realtors services: property sales, residential rentals, commercial brokerage, property management, investment advisory, valuation, land, and marketing."
      />

      <section className="border-b border-[#E2DACC] bg-[#EDE3D1]/65 py-14 sm:py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#B8925A]">
            Comprehensive Real Estate Advisory
          </p>
          <h1 className="mt-2 max-w-3xl text-[32px] font-semibold tracking-tight text-[#1C2420] sm:text-[44px] [text-wrap:balance]">
            Every Service Designed Around Safer, Smarter Property Decisions
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#5E6B64]">
            Whether you are acquiring your family residence, leasing corporate headquarters, or
            investing from abroad, our brokerage and construction specialists work under one
            accountable roof.
          </p>
        </div>
      </section>

      <section className="bg-[#FAF7F2] py-14 sm:py-16">
        <div className="mx-auto max-w-[1280px] space-y-6 px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2">
            {SERVICES.map((srv) => {
              const Icon = srv.icon;
              return (
                <article
                  key={srv.id}
                  id={srv.id}
                  className="flex scroll-mt-24 flex-col justify-between rounded-[12px] border border-[#E2DACC] bg-white p-7"
                >
                  <div>
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] bg-[#EDE3D1] text-[#0F3D2E]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h2 className="mt-4 text-2xl font-semibold text-[#1C2420]">{srv.title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#5E6B64]">{srv.summary}</p>
                    <ul className="mt-4 space-y-2 border-t border-[#E2DACC] pt-4 text-sm text-[#1C2420]">
                      {srv.deliverables.map((d) => (
                        <li key={d} className="flex items-start gap-2">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B8925A]" aria-hidden="true" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6">
                    <Link
                      to={srv.ctaTo}
                      className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-[#0F3D2E] px-4 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#1A5C45]"
                    >
                      <span>{srv.ctaLabel}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
