import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileCheck2,
  Home,
  Landmark,
  MapPin,
  MessageCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PropertyCard } from '../components/PropertyCard';
import { SeoHead } from '../components/SeoHead';
import { Button } from '../components/ui/button';
import { Select } from '../components/ui/fields';
import { Skeleton } from '../components/ui/skeleton';
import {
  useCategories,
  useHomepageContent,
  useLocations,
  useProperties,
  useSiteSettings,
  useTestimonials,
} from '../hooks/use-data';
import { trackEvent } from '../lib/analytics';
import { buildWhatsAppLink } from '../lib/whatsapp';

const BUDGET_PRESETS = [
  { label: 'Any Budget', min: '', max: '' },
  { label: 'Under ₦20M', min: '', max: '20000000' },
  { label: '₦20M – ₦100M', min: '20000000', max: '100000000' },
  { label: '₦100M – ₦350M', min: '100000000', max: '350000000' },
  { label: '₦350M+', min: '350000000', max: '' },
];

const SERVICES_OVERVIEW = [
  {
    id: 'property-sales',
    title: '01. Property Sales & Purchase',
    summary: 'End-to-end acquisition of title-verified homes and investment properties.',
    icon: Home,
  },
  {
    id: 'residential-rentals',
    title: '02. Residential Rentals & Leasing',
    summary: 'Clear annual rent packages with zero surprise fees or unvetted landlords.',
    icon: Building2,
  },
  {
    id: 'commercial-brokerage',
    title: '03. Commercial Brokerage',
    summary: 'Grade-A offices, retail flagships, and industrial hubs for growing firms.',
    icon: Landmark,
  },
  {
    id: 'property-management',
    title: '04. Property Management',
    summary: 'Tenant vetting, rent collection, and preventive facility upkeep for landlords.',
    icon: ShieldCheck,
  },
  {
    id: 'investment-advisory',
    title: '05. Investment Advisory',
    summary: 'Yield modeling and safe acquisition pathways for local and diaspora buyers.',
    icon: TrendingUp,
  },
  {
    id: 'valuation-inspection',
    title: '06. Valuation & Inspection',
    summary: 'Independent structural inspections, market comparables, and survey checks.',
    icon: FileCheck2,
  },
  {
    id: 'land-development',
    title: '07. Land & Development',
    summary: 'Chartable plots with clean C of O, Gazette, or Governor’s Consent.',
    icon: Compass,
  },
  {
    id: 'property-marketing',
    title: '08. Property Marketing',
    summary: 'Editorial photography, verified staging, and qualified buyer placement.',
    icon: Sparkles,
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { data: homepage } = useHomepageContent();
  const { data: properties, isLoading: propsLoading } = useProperties();
  const { data: categories } = useCategories();
  const { data: locations } = useLocations();
  const { data: testimonials } = useTestimonials(true);
  const { data: settings } = useSiteSettings();

  const [searchMode, setSearchMode] = useState<'sale' | 'rent'>('sale');
  const [searchLocation, setSearchLocation] = useState('');
  const [searchCategory, setSearchCategory] = useState('');
  const [searchBudgetIdx, setSearchBudgetIdx] = useState('0');
  const [testimonialIndex, setTestimonialIndex] = useState(0);

  const featuredProperties = useMemo(
    () => (properties || []).filter((p) => p.is_featured).slice(0, 6),
    [properties]
  );

  const browseCategories = useMemo(() => {
    const slugs = ['houses', 'apartments', 'commercial', 'land'];
    const allProps = properties || [];
    return slugs.map((slug) => {
      const cat = (categories || []).find((c) => c.slug === slug);
      const count = allProps.filter((p) => p.category?.slug === slug).length;
      const routeMap: Record<string, string> = {
        houses: '/buy?category=houses',
        apartments: '/properties?category=apartments',
        commercial: '/commercial',
        land: '/land',
      };
      const imageMap: Record<string, string> = {
        houses: '/images/maitama-residence.jpg',
        apartments: '/images/ikoyi-penthouse.jpg',
        commercial: '/images/vi-commercial-office.jpg',
        land: '/images/prime-land-estate.jpg',
      };
      return {
        slug,
        name: cat?.name || slug,
        description: cat?.description || '',
        count,
        to: routeMap[slug],
        image: imageMap[slug],
      };
    });
  }, [categories, properties]);

  const approvedTestimonials = testimonials || [];
  const activeTestimonial =
    approvedTestimonials.length > 0
      ? approvedTestimonials[testimonialIndex % approvedTestimonials.length]
      : null;

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set('type', searchMode);
    if (searchLocation) params.set('location', searchLocation);
    if (searchCategory) params.set('category', searchCategory);
    const budget = BUDGET_PRESETS[Number(searchBudgetIdx) || 0];
    if (budget?.min) params.set('minPrice', budget.min);
    if (budget?.max) params.set('maxPrice', budget.max);
    navigate(`/properties?${params.toString()}`);
  };

  const whatsappHref = buildWhatsAppLink(
    settings?.whatsapp_number || '2348035550194',
    "Hi Olat Realtors, I'd like to speak with an advisor about verified properties."
  );

  const agentJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: 'Olat Realtors and Construction',
    description:
      'The Trusted Real Estate Partner for Better Property Decisions in Nigeria.',
    url: typeof window !== 'undefined' ? window.location.origin : 'https://olatrealtors.com',
    telephone: settings?.phone || '+234 803 555 0194',
    email: settings?.email || 'advisory@olatrealtors.com',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Suite 204, Admiralty Plaza, Admiralty Way, Lekki Phase 1',
      addressLocality: 'Lagos',
      addressCountry: 'NG',
    },
  };

  return (
    <>
      <SeoHead
        title="Olat Realtors & Construction | Verified Properties in Nigeria"
        description="The Trusted Real Estate Partner for Better Property Decisions. Browse title-verified homes, apartments, offices, and land across Lagos and Abuja."
        image={homepage?.hero_image_url || '/images/hero-lekki-villa.jpg'}
        jsonLd={agentJsonLd}
      />

      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-[#0F3D2E] text-[#FAF7F2]">
        <img
          src={homepage?.hero_image_url || '/images/hero-lekki-villa.jpg'}
          alt="Contemporary verified luxury villa in Lekki Phase 1, Lagos"
          width={1920}
          height={1080}
          loading="eager"
          decoding="sync"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F3D2E]/95 via-[#0F3D2E]/82 to-[#0F3D2E]/55" />

        <div className="relative mx-auto max-w-[1280px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="max-w-4xl">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#B8925A]">
              Olat Realtors &amp; Construction · Lagos &amp; Abuja
            </p>
            <h1 className="mt-3 max-w-3xl text-[36px] font-semibold leading-[1.12] tracking-tight text-[#FAF7F2] sm:text-[48px] lg:text-[56px] [text-wrap:balance]">
              {homepage?.hero_title || 'Find Verified Properties You Can Trust'}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#EDE3D1] sm:text-lg">
              {homepage?.hero_subtitle ||
                'From title-checked family homes in Lekki and Maitama to Grade-A offices in Victoria Island, Olat Realtors guides every step with transparent pricing and responsive advisory.'}
            </p>

            {/* Search Bar */}
            <form
              onSubmit={handleHeroSearch}
              aria-label="Search verified properties"
              className="mt-8 rounded-[12px] border border-white/15 bg-[#FAF7F2] p-4 text-[#1C2420] shadow-[0_20px_50px_rgba(0,0,0,0.22)] sm:p-5"
            >
              <div className="mb-4 inline-flex rounded-[8px] bg-[#EDE3D1] p-1" role="group" aria-label="Listing type">
                <button
                  type="button"
                  onClick={() => setSearchMode('sale')}
                  className={`rounded-[6px] px-4 py-1.5 text-sm font-medium transition-colors ${
                    searchMode === 'sale'
                      ? 'bg-[#0F3D2E] text-[#FAF7F2]'
                      : 'text-[#1C2420] hover:text-[#0F3D2E]'
                  }`}
                >
                  Buy
                </button>
                <button
                  type="button"
                  onClick={() => setSearchMode('rent')}
                  className={`rounded-[6px] px-4 py-1.5 text-sm font-medium transition-colors ${
                    searchMode === 'rent'
                      ? 'bg-[#0F3D2E] text-[#FAF7F2]'
                      : 'text-[#1C2420] hover:text-[#0F3D2E]'
                  }`}
                >
                  Rent
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label htmlFor="hero-location" className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#5E6B64]">
                    Location
                  </label>
                  <Select
                    id="hero-location"
                    value={searchLocation}
                    onChange={(e) => setSearchLocation(e.target.value)}
                  >
                    <option value="">All Corridors</option>
                    {(locations || []).map((loc) => (
                      <option key={loc.id} value={loc.slug}>
                        {loc.name}
                      </option>
                    ))}
                  </Select>
                </div>

                <div>
                  <label htmlFor="hero-type" className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#5E6B64]">
                    Property Type
                  </label>
                  <Select
                    id="hero-type"
                    value={searchCategory}
                    onChange={(e) => setSearchCategory(e.target.value)}
                  >
                    <option value="">All Types</option>
                    {(categories || []).map((cat) => (
                      <option key={cat.id} value={cat.slug}>
                        {cat.name}
                      </option>
                    ))}
                  </Select>
                </div>

                <div>
                  <label htmlFor="hero-budget" className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#5E6B64]">
                    Budget
                  </label>
                  <Select
                    id="hero-budget"
                    value={searchBudgetIdx}
                    onChange={(e) => setSearchBudgetIdx(e.target.value)}
                  >
                    {BUDGET_PRESETS.map((b, idx) => (
                      <option key={b.label} value={String(idx)}>
                        {b.label}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="flex items-end">
                  <Button type="submit" className="w-full" size="md">
                    <Search className="h-4 w-4" aria-hidden="true" />
                    <span>Search Properties</span>
                  </Button>
                </div>
              </div>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/book-consultation"
                className="inline-flex h-11 items-center justify-center rounded-[10px] border border-[#FAF7F2]/40 bg-white/10 px-5 text-sm font-medium text-[#FAF7F2] backdrop-blur-sm transition-colors hover:bg-white/20"
              >
                Book a Consultation
              </Link>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('whatsapp_click', { location: 'hero' })}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] bg-[#25D366] px-5 text-sm font-semibold text-[#0E291A] transition-colors hover:bg-[#1FB858]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TRUST STRIP */}
      <section className="border-b border-[#E2DACC] bg-[#EDE3D1]">
        <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {(homepage?.stats || []).map((stat) => (
              <div key={stat.label} className="border-l border-[#0F3D2E]/20 pl-4 first:border-l-0 first:pl-0">
                <p className="text-3xl font-semibold text-[#0F3D2E] tabular-nums">{stat.value}</p>
                <p className="mt-1 text-sm font-medium text-[#1C2420]">{stat.label}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 border-t border-[#E2DACC] pt-4 text-center text-xs font-medium uppercase tracking-[0.16em] text-[#5E6B64]">
            Verified Listings · Transparent Pricing · Responsive Agents
          </div>
        </div>
      </section>

      {/* 3. FEATURED PROPERTIES */}
      <section className="bg-[#FAF7F2] py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#B8925A]">
                Curated Portfolio
              </p>
              <h2 className="mt-1.5 text-[30px] font-semibold tracking-tight text-[#1C2420] sm:text-[36px]">
                Featured Verified Properties
              </h2>
            </div>
            <Link
              to="/properties"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F3D2E] hover:text-[#1A5C45]"
            >
              <span>View all listings</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {propsLoading
              ? Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-[390px] w-full" />
                ))
              : featuredProperties.map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
          </div>
        </div>
      </section>

      {/* 4. BROWSE BY CATEGORY */}
      <section className="bg-[#EDE3D1]/65 py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#B8925A]">
              Explore By Asset Class
            </p>
            <h2 className="mt-1.5 text-[30px] font-semibold tracking-tight text-[#1C2420] sm:text-[36px]">
              Browse by Category
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {browseCategories.map((cat) => (
              <Link
                key={cat.slug}
                to={cat.to}
                className="group overflow-hidden rounded-[12px] border border-[#E2DACC] bg-white transition-shadow hover:shadow-md"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[#EDE3D1]">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    width={600}
                    height={375}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium text-[#1C2420] group-hover:text-[#0F3D2E]">
                      {cat.name}
                    </h3>
                    <span className="text-xs font-semibold text-[#0F3D2E] tabular-nums">
                      {cat.count} {cat.count === 1 ? 'listing' : 'listings'}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-[#5E6B64] line-clamp-2">{cat.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. WHY CHOOSE US */}
      <section className="bg-[#FAF7F2] py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#B8925A]">
              Built To Eliminate Guesswork
            </p>
            <h2 className="mt-1.5 text-[30px] font-semibold tracking-tight text-[#1C2420] sm:text-[36px]">
              Why Discerning Buyers Choose Olat Realtors
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: ShieldCheck,
                title: 'Verified Titles Only',
                body: 'Every property goes through registry charting and ownership confirmation before it ever appears on our site.',
              },
              {
                icon: Wallet,
                title: 'No Hidden Costs',
                body: 'Rentals and sales show full agency, legal, and caution breakdowns upfront so you can budget with certainty.',
              },
              {
                icon: MessageCircle,
                title: 'Fast, Accountable Response',
                body: 'Direct access to dedicated advisors via phone and WhatsApp—no endless ghosting or unscheduled runarounds.',
              },
              {
                icon: Building2,
                title: 'Construction-Backed Eye',
                body: 'With our engineering and construction heritage, we spot structural and drainage issues before you commit.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-[12px] border border-[#E2DACC] bg-white p-6"
                >
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] bg-[#EDE3D1] text-[#0F3D2E]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-lg font-medium text-[#1C2420]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5E6B64]">{item.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. SERVICES OVERVIEW */}
      <section className="bg-[#EDE3D1]/65 py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#B8925A]">
                Full-Lifecycle Advisory
              </p>
              <h2 className="mt-1.5 text-[30px] font-semibold tracking-tight text-[#1C2420] sm:text-[36px]">
                Our 8 Real Estate &amp; Construction Services
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F3D2E] hover:text-[#1A5C45]"
            >
              <span>Explore all services</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES_OVERVIEW.map((srv) => {
              const Icon = srv.icon;
              return (
                <Link
                  key={srv.id}
                  to={`/services#${srv.id}`}
                  className="group flex flex-col justify-between rounded-[12px] border border-[#E2DACC] bg-white p-5 transition-colors hover:border-[#0F3D2E]"
                >
                  <div>
                    <Icon className="h-5 w-5 text-[#B8925A]" aria-hidden="true" />
                    <h3 className="mt-3 text-base font-semibold text-[#1C2420] group-hover:text-[#0F3D2E]">
                      {srv.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#5E6B64]">{srv.summary}</p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#0F3D2E]">
                    Learn more <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. HOW IT WORKS */}
      <section className="bg-[#FAF7F2] py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#B8925A]">
              Simple &amp; Structured Process
            </p>
            <h2 className="mt-1.5 text-[30px] font-semibold tracking-tight text-[#1C2420] sm:text-[36px]">
              How We Help You Close With Confidence
            </h2>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {[
              {
                step: 'Step 01',
                title: 'Tell us what you need',
                desc: 'Share your preferred corridor, budget, timeline, and purpose—whether buying from Lagos, Abuja, or the diaspora.',
              },
              {
                step: 'Step 02',
                title: 'View verified options',
                desc: 'We shortlist only title-checked properties, share complete cost breakdowns, and coordinate physical or live video inspections.',
              },
              {
                step: 'Step 03',
                title: 'Close with confidence',
                desc: 'Our legal and valuation partners support your independent search, contract review, and smooth handover.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-[12px] border border-[#E2DACC] bg-white p-6"
              >
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B8925A]">
                  {item.step}
                </span>
                <h3 className="mt-2 text-xl font-medium text-[#1C2420]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5E6B64]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. TESTIMONIALS CAROUSEL */}
      {activeTestimonial && (
        <section className="bg-[#EDE3D1] py-16 sm:py-20">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#B8925A]">
                  Client Stories
                </p>
                <h2 className="mt-1.5 text-[30px] font-semibold tracking-tight text-[#1C2420] sm:text-[36px]">
                  Trusted Across Nigeria &amp; The Diaspora
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous testimonial"
                  onClick={() =>
                    setTestimonialIndex((prev) =>
                      prev === 0 ? approvedTestimonials.length - 1 : prev - 1
                    )
                  }
                  className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[#E2DACC] bg-white text-[#1C2420] hover:border-[#0F3D2E]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  aria-label="Next testimonial"
                  onClick={() =>
                    setTestimonialIndex((prev) => (prev + 1) % approvedTestimonials.length)
                  }
                  className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[#E2DACC] bg-white text-[#1C2420] hover:border-[#0F3D2E]"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="mt-8 rounded-[12px] border border-[#E2DACC] bg-white p-8 sm:p-10">
              <div className="flex items-center gap-1 text-[#B8925A]" aria-label={`${activeTestimonial.rating} out of 5 stars`}>
                {Array.from({ length: activeTestimonial.rating }).map((_, idx) => (
                  <Star key={idx} className="h-4 w-4 fill-current" aria-hidden="true" />
                ))}
              </div>
              <blockquote className="mt-4 max-w-3xl text-lg leading-relaxed text-[#1C2420] sm:text-xl">
                “{activeTestimonial.quote}”
              </blockquote>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#E2DACC] pt-4">
                <div>
                  <p className="font-semibold text-[#1C2420]">{activeTestimonial.client_name}</p>
                  <p className="text-sm text-[#5E6B64]">{activeTestimonial.client_role}</p>
                </div>
                <Link
                  to="/testimonials"
                  className="text-sm font-semibold text-[#0F3D2E] hover:underline"
                >
                  Read all client reviews
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 9. LOCATIONS WE COVER */}
      <section className="bg-[#FAF7F2] py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#B8925A]">
              Active Markets
            </p>
            <h2 className="mt-1.5 text-[30px] font-semibold tracking-tight text-[#1C2420] sm:text-[36px]">
              Prime Locations We Cover
            </h2>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(locations || []).map((loc) => {
              const count = (properties || []).filter((p) => p.location_id === loc.id).length;
              return (
                <Link
                  key={loc.id}
                  to={`/properties?location=${loc.slug}`}
                  className="flex items-center justify-between rounded-[12px] border border-[#E2DACC] bg-white p-5 transition-colors hover:border-[#0F3D2E]"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#EDE3D1] text-[#0F3D2E]">
                      <MapPin className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-medium text-[#1C2420]">{loc.name}</h3>
                      <p className="text-xs text-[#5E6B64]">{loc.state}</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-[#0F3D2E] tabular-nums">
                    {count} {count === 1 ? 'listing' : 'listings'}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. FINAL CTA BAND */}
      <section className="bg-[#0F3D2E] py-16 text-[#FAF7F2] sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#B8925A]">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Verified Advisory Desk</span>
              </div>
              <h2 className="mt-2 text-[30px] font-semibold tracking-tight sm:text-[36px] [text-wrap:balance]">
                {homepage?.final_cta_title || 'Ready to make a better property decision?'}
              </h2>
              <p className="mt-3 text-base text-[#EDE3D1]">
                {homepage?.final_cta_subtitle ||
                  'Speak directly with a senior Olat Realtors advisor for verified options, title due diligence, or a private inspection.'}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/book-consultation"
                className="inline-flex h-12 items-center justify-center rounded-[10px] bg-[#FAF7F2] px-6 text-sm font-semibold text-[#0F3D2E] transition-colors hover:bg-[#EDE3D1]"
              >
                Book a Consultation
              </Link>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('whatsapp_click', { location: 'final_cta' })}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-[10px] bg-[#25D366] px-6 text-sm font-semibold text-[#0E291A] transition-colors hover:bg-[#1FB858]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
