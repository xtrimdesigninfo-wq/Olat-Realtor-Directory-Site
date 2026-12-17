import {
  ArrowLeft,
  Bath,
  BedDouble,
  Car,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Expand,
  FileCheck2,
  MapPin,
  Maximize2,
  MessageCircle,
  Phone,
  PlayCircle,
  Scale,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { LeadForm } from '../components/LeadForm';
import { MortgageCalculator } from '../components/MortgageCalculator';
import { PriceTrendsChart } from '../components/PriceTrendsChart';
import { PropertyCard } from '../components/PropertyCard';
import { PropertyImageFrame } from '../components/PropertyImageFrame';
import { SeoHead } from '../components/SeoHead';
import { Skeleton } from '../components/ui/skeleton';
import { useCompare } from '../context/CompareContext';
import { useProperties, usePropertyBySlug, useSiteSettings } from '../hooks/use-data';
import { trackEvent } from '../lib/analytics';
import {
  calculateTotalRentalPackage,
  formatDateShort,
  formatListingTypeLabel,
  formatNaira,
  formatPropertyPrice,
} from '../lib/formatters';
import { buildPropertyWhatsAppMessage, buildWhatsAppLink } from '../lib/whatsapp';

export default function PropertyDetailPage() {
  const { slug = '' } = useParams();
  const { data: property, isLoading } = usePropertyBySlug(slug);
  const { data: allProperties } = useProperties(false);
  const { data: settings } = useSiteSettings();

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const { isSelected, toggleProperty } = useCompare();

  useEffect(() => {
    setActiveImageIdx(0);
    setLightboxOpen(false);
  }, [slug]);

  useEffect(() => {
    if (property) {
      trackEvent('property_view', {
        property_id: property.id,
        reference_code: property.reference_code,
        price: property.price,
      });
    }
  }, [property]);

  const gallery = useMemo(() => {
    if (!property) return [];
    if (property.images && property.images.length > 0) return property.images;
    return [
      {
        id: 'cover',
        property_id: property.id,
        storage_path: 'cover',
        url: property.cover_image_url || '/images/hero-lekki-villa.jpg',
        alt_text: property.title,
        sort_order: 0,
      },
    ];
  }, [property]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight') setActiveImageIdx((i) => (i + 1) % gallery.length);
      if (e.key === 'ArrowLeft')
        setActiveImageIdx((i) => (i === 0 ? gallery.length - 1 : i - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, gallery.length]);

  const similarProperties = useMemo(() => {
    if (!allProperties) return [];
    if (!property) return allProperties.slice(0, 3);
    return allProperties
      .filter(
        (p) =>
          p.id !== property.id &&
          (p.category_id === property.category_id || p.location_id === property.location_id)
      )
      .slice(0, 3);
  }, [allProperties, property]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="mt-6 h-[460px] w-full" />
        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <Skeleton className="h-96 lg:col-span-2" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <>
        <SeoHead
          title="Property Unavailable | Olat Realtors"
          description="This property is no longer available. Explore similar verified properties in Nigeria."
          noIndex
        />
        <section className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8">
          <div className="rounded-[12px] border border-[#E2DACC] bg-white p-8 text-center sm:p-12">
            <h1 className="text-2xl font-semibold text-[#1C2420] sm:text-3xl">
              This property is no longer available
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-sm text-[#5E6B64]">
              It may have been sold, leased, or archived after verification review. Browse similar
              verified listings below or speak with an advisor for off-market alternatives.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/properties"
                className="inline-flex h-11 items-center rounded-[10px] bg-[#0F3D2E] px-5 text-sm font-medium text-[#FAF7F2] hover:bg-[#1A5C45]"
              >
                Browse All Properties
              </Link>
              <Link
                to="/book-consultation"
                className="inline-flex h-11 items-center rounded-[10px] border border-[#E2DACC] bg-white px-5 text-sm font-medium text-[#1C2420] hover:border-[#0F3D2E]"
              >
                Request Custom Search
              </Link>
            </div>
          </div>

          {similarProperties.length > 0 && (
            <div className="mt-14">
              <h2 className="text-2xl font-semibold text-[#1C2420]">Similar Verified Listings</h2>
              <div className="mt-6 grid gap-6 md:grid-cols-3">
                {similarProperties.map((p) => (
                  <PropertyCard key={p.id} property={p} />
                ))}
              </div>
            </div>
          )}
        </section>
      </>
    );
  }

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
  const whatsappNumber = settings?.whatsapp_number || '2348035550194';
  const phone = settings?.phone || '+234 803 555 0194';

  const waMessage = buildPropertyWhatsAppMessage(
    property.title,
    property.reference_code,
    currentUrl
  );
  const waHref = buildWhatsAppLink(whatsappNumber, waMessage);
  const shareWaHref = `https://wa.me/?text=${encodeURIComponent(
    `Take a look at this verified property from Olat Realtors: ${property.title} (${property.reference_code}) – ${currentUrl}`
  )}`;

  const rentalPackage = calculateTotalRentalPackage(property);
  const mapQuery =
    property.latitude && property.longitude
      ? `${property.latitude},${property.longitude}`
      : property.address;

  const listingJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: property.title,
    description: property.description,
    url: currentUrl,
    image: gallery.map((img) =>
      img.url.startsWith('http')
        ? img.url
        : `${typeof window !== 'undefined' ? window.location.origin : ''}${img.url}`
    ),
    offers: {
      '@type': 'Offer',
      price: property.price,
      priceCurrency: 'NGN',
      availability: 'https://schema.org/InStock',
    },
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      toast.success('Property link copied to clipboard.');
    } catch {
      toast.error('Unable to copy link automatically.');
    }
  };

  const activeImage = gallery[activeImageIdx] || gallery[0];

  return (
    <>
      <SeoHead
        title={property.meta_title || `${property.title} | Olat Realtors`}
        description={property.meta_description || property.description.slice(0, 155)}
        image={activeImage?.url}
        jsonLd={listingJsonLd}
      />

      <div className="bg-[#FAF7F2] py-8 sm:py-12">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/properties"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F3D2E] hover:underline"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Verified Listings</span>
            </Link>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleProperty(property)}
                aria-pressed={isSelected(property.id)}
                className={`inline-flex h-9 items-center gap-1.5 rounded-[8px] border px-3 text-xs font-medium transition-colors cursor-pointer ${
                  isSelected(property.id)
                    ? 'border-[#0F3D2E] bg-[#0F3D2E] text-[#FAF7F2]'
                    : 'border-[#E2DACC] bg-white text-[#1C2420] hover:border-[#0F3D2E]'
                }`}
              >
                {isSelected(property.id) ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Scale className="h-3.5 w-3.5 text-[#B8925A]" aria-hidden="true" />
                )}
                <span>{isSelected(property.id) ? 'In Compare' : 'Compare'}</span>
              </button>
              <a
                href={shareWaHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-[#E2DACC] bg-white px-3 text-xs font-medium text-[#1C2420] hover:border-[#0F3D2E]"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#25D366]" aria-hidden="true" />
                <span>Share</span>
              </a>
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-[#E2DACC] bg-white px-3 text-xs font-medium text-[#1C2420] hover:border-[#0F3D2E]"
              >
                <Copy className="h-3.5 w-3.5 text-[#0F3D2E]" aria-hidden="true" />
                <span>Copy Link</span>
              </button>
            </div>
          </div>

          {/* Gallery */}
          <div className="grid gap-4 lg:grid-cols-12">
            <div className="relative lg:col-span-9">
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Open fullscreen image gallery"
                className="group relative block w-full overflow-hidden rounded-[12px] border border-[#E2DACC] text-left"
              >
                <PropertyImageFrame
                  src={activeImage.url}
                  alt={activeImage.alt_text || property.title}
                  aspectClass="aspect-[16/10] lg:aspect-auto lg:h-[440px]"
                  priority
                />
                <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-[8px] bg-[#1C2420]/80 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
                  <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                  View Fullscreen ({activeImageIdx + 1}/{gallery.length})
                </span>
              </button>
            </div>

            <div className="grid grid-cols-4 gap-3 lg:col-span-3 lg:grid-cols-1 lg:content-start">
              {gallery.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  aria-label={`View photo ${idx + 1}: ${img.alt_text || property.title}`}
                  className={`overflow-hidden rounded-[10px] border-2 transition-opacity ${
                    idx === activeImageIdx
                      ? 'border-[#0F3D2E] opacity-100'
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <PropertyImageFrame src={img.url} alt={img.alt_text || property.title} />
                </button>
              ))}
            </div>
          </div>

          {/* Main Content + Sticky Sidebar */}
          <div className="mt-10 grid gap-10 lg:grid-cols-12">
            <div className="space-y-8 lg:col-span-8">
              <div className="border-b border-[#E2DACC] pb-6">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#5E6B64]">
                  <span className="font-semibold text-[#0F3D2E]">
                    {formatListingTypeLabel(property.listing_type)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">Ref: {property.reference_code}</span>
                  <span aria-hidden="true">·</span>
                  <span>{property.category?.name || 'Property'}</span>
                  {property.is_verified && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#0F3D2E]">
                        <ShieldCheck className="h-4 w-4 text-[#B8925A]" aria-hidden="true" />
                        Verified Title ({formatDateShort(property.verified_at)})
                      </span>
                    </>
                  )}
                </div>

                <h1 className="mt-2.5 text-[28px] font-semibold leading-tight tracking-tight text-[#1C2420] sm:text-[36px]">
                  {property.title}
                </h1>

                <p className="mt-2 flex items-center gap-1.5 text-sm text-[#5E6B64]">
                  <MapPin className="h-4 w-4 shrink-0 text-[#B8925A]" aria-hidden="true" />
                  <span>{property.address}</span>
                </p>

                <p className="mt-4 text-[30px] font-semibold text-[#0F3D2E] tabular-nums sm:text-[34px]">
                  {formatPropertyPrice(property.price, property.price_period)}
                </p>

                {/* Key Specs */}
                <div className="mt-6 grid grid-cols-2 gap-4 rounded-[12px] border border-[#E2DACC] bg-white p-5 sm:grid-cols-4">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-[#5E6B64]">
                      Bedrooms
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-lg font-semibold text-[#1C2420] tabular-nums">
                      <BedDouble className="h-4 w-4 text-[#B8925A]" aria-hidden="true" />
                      {property.bedrooms || '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-[#5E6B64]">
                      Bathrooms
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-lg font-semibold text-[#1C2420] tabular-nums">
                      <Bath className="h-4 w-4 text-[#B8925A]" aria-hidden="true" />
                      {property.bathrooms || '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-[#5E6B64]">
                      Plot / Floor Size
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-lg font-semibold text-[#1C2420] tabular-nums">
                      <Maximize2 className="h-4 w-4 text-[#B8925A]" aria-hidden="true" />
                      {property.size_sqm ? `${property.size_sqm.toLocaleString('en-NG')} sqm` : '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-[#5E6B64]">
                      Parking
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-lg font-semibold text-[#1C2420] tabular-nums">
                      <Car className="h-4 w-4 text-[#B8925A]" aria-hidden="true" />
                      {property.parking_spaces ? `${property.parking_spaces} bays` : '—'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Transparent Total Package Breakdown (for rentals or fees present) */}
              {rentalPackage.hasBreakdown && (
                <section aria-labelledby="package-heading" className="rounded-[12px] border border-[#E2DACC] bg-[#EDE3D1]/65 p-6">
                  <h2 id="package-heading" className="text-xl font-semibold text-[#1C2420]">
                    Transparent Total Package Breakdown
                  </h2>
                  <p className="mt-1 text-sm text-[#5E6B64]">
                    Every statutory fee is disclosed upfront — no hidden charges on inspection day.
                  </p>
                  <dl className="mt-4 divide-y divide-[#E2DACC] text-sm">
                    <div className="flex justify-between py-2.5">
                      <dt className="text-[#5E6B64]">Base Annual Rent</dt>
                      <dd className="font-medium text-[#1C2420] tabular-nums">
                        {formatNaira(rentalPackage.baseRent)}
                      </dd>
                    </div>
                    <div className="flex justify-between py-2.5">
                      <dt className="text-[#5E6B64]">Agency Fee</dt>
                      <dd className="font-medium text-[#1C2420] tabular-nums">
                        {formatNaira(rentalPackage.agencyFee)}
                      </dd>
                    </div>
                    <div className="flex justify-between py-2.5">
                      <dt className="text-[#5E6B64]">Legal / Agreement Fee</dt>
                      <dd className="font-medium text-[#1C2420] tabular-nums">
                        {formatNaira(rentalPackage.legalFee)}
                      </dd>
                    </div>
                    <div className="flex justify-between py-2.5">
                      <dt className="text-[#5E6B64]">Refundable Caution Deposit</dt>
                      <dd className="font-medium text-[#1C2420] tabular-nums">
                        {formatNaira(rentalPackage.cautionFee)}
                      </dd>
                    </div>
                    <div className="flex justify-between pt-3 text-base font-semibold text-[#0F3D2E]">
                      <dt>Total Initial Package</dt>
                      <dd className="tabular-nums">{formatNaira(rentalPackage.totalInitialPackage)}</dd>
                    </div>
                  </dl>
                </section>
              )}

              {/* Title & Verification Box */}
              <section className="rounded-[12px] border border-[#E2DACC] bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <FileCheck2 className="mt-0.5 h-6 w-6 text-[#0F3D2E]" aria-hidden="true" />
                    <div>
                      <h2 className="text-lg font-semibold text-[#1C2420]">
                        Title Document: {property.title_document}
                      </h2>
                      <p className="text-sm text-[#5E6B64]">
                        {property.is_verified
                          ? `Verified by Olat Realtors Legal & Survey Desk on ${formatDateShort(property.verified_at)}.`
                          : 'Due diligence documentation available upon request.'}
                      </p>
                    </div>
                  </div>
                  {property.video_url && (
                    <a
                      href={property.video_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-[10px] border border-[#0F3D2E] px-4 py-2 text-sm font-medium text-[#0F3D2E] hover:bg-[#0F3D2E] hover:text-white transition-colors"
                    >
                      <PlayCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Watch Video Tour</span>
                    </a>
                  )}
                </div>
              </section>

              {/* Mortgage Repayment Calculator (for sale properties) */}
              {property.listing_type === 'sale' && (
                <MortgageCalculator
                  propertyPrice={property.price}
                  propertyTitle={property.title}
                  propertyRef={property.reference_code}
                />
              )}

              {/* Historical Price Trends Chart */}
              <PriceTrendsChart property={property} allProperties={allProperties || []} />

              {/* Description */}
              <section>
                <h2 className="text-xl font-semibold text-[#1C2420]">Property Overview</h2>
                <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-[#5E6B64]">
                  {property.description}
                </p>
              </section>

              {/* Amenities */}
              {property.amenities.length > 0 && (
                <section>
                  <h2 className="text-xl font-semibold text-[#1C2420]">Features &amp; Amenities</h2>
                  <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                    {property.amenities.map((amenity) => (
                      <li
                        key={amenity}
                        className="flex items-center gap-2.5 rounded-[10px] border border-[#E2DACC] bg-white px-4 py-3 text-sm font-medium text-[#1C2420]"
                      >
                        <Check className="h-4 w-4 shrink-0 text-[#0F3D2E]" aria-hidden="true" />
                        <span>{amenity}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Map */}
              <section>
                <h2 className="text-xl font-semibold text-[#1C2420]">Location Map</h2>
                <p className="mt-1 text-sm text-[#5E6B64]">{property.address}</p>
                <div className="mt-4 overflow-hidden rounded-[12px] border border-[#E2DACC] bg-[#EDE3D1]">
                  <iframe
                    title={`Map showing ${property.address}`}
                    src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
                    className="h-72 w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </section>
            </div>

            {/* Sticky Sidebar */}
            <aside className="lg:col-span-4">
              <div className="sticky top-24 space-y-5 rounded-[12px] border border-[#E2DACC] bg-white p-6 shadow-[0_12px_32px_rgba(15,61,46,0.06)]">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-[#B8925A]">
                    Ref {property.reference_code}
                  </p>
                  <h2 className="mt-1 text-xl font-semibold text-[#1C2420]">
                    Schedule a Private Viewing
                  </h2>
                  <p className="mt-1 text-sm text-[#5E6B64]">
                    Inspect in person or request a live video walkthrough with an advisor.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent('whatsapp_click', {
                        location: 'property_sidebar',
                        property_ref: property.reference_code,
                      })
                    }
                    className="inline-flex h-11 items-center justify-center gap-1.5 rounded-[10px] bg-[#25D366] px-3 text-sm font-semibold text-[#0E291A] hover:bg-[#1FB858]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>
                  <a
                    href={`tel:${phone.replace(/[^\d+]/g, '')}`}
                    onClick={() =>
                      trackEvent('call_click', {
                        location: 'property_sidebar',
                        property_ref: property.reference_code,
                      })
                    }
                    className="inline-flex h-11 items-center justify-center gap-1.5 rounded-[10px] border border-[#E2DACC] bg-[#FAF7F2] px-3 text-sm font-medium text-[#1C2420] hover:border-[#0F3D2E]"
                  >
                    <Phone className="h-4 w-4 text-[#0F3D2E]" aria-hidden="true" />
                    <span>Call Advisor</span>
                  </a>
                </div>

                <div className="border-t border-[#E2DACC] pt-4">
                  <LeadForm
                    mode="viewing"
                    propertyId={property.id}
                    propertyTitle={property.title}
                    propertyRef={property.reference_code}
                    compact
                  />
                </div>
              </div>
            </aside>
          </div>

          {/* Similar Properties */}
          {similarProperties.length > 0 && (
            <section className="mt-16 border-t border-[#E2DACC] pt-12">
              <h2 className="text-2xl font-semibold text-[#1C2420]">Similar Verified Properties</h2>
              <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {similarProperties.map((p) => (
                  <PropertyCard key={p.id} property={p} />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Fullscreen Lightbox */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Property photos lightbox"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/92 p-4"
        >
          <button
            type="button"
            aria-label="Close lightbox"
            onClick={() => setLightboxOpen(false)}
            className="absolute right-5 top-5 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-6 w-6" />
          </button>

          <div className="relative flex w-full max-w-5xl items-center justify-center">
            {gallery.length > 1 && (
              <button
                type="button"
                aria-label="Previous photo"
                onClick={() =>
                  setActiveImageIdx((i) => (i === 0 ? gallery.length - 1 : i - 1))
                }
                className="mr-3 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
            )}

            <img
              src={activeImage.url}
              alt={activeImage.alt_text || property.title}
              className="max-h-[80vh] w-auto rounded-[10px] object-contain"
            />

            {gallery.length > 1 && (
              <button
                type="button"
                aria-label="Next photo"
                onClick={() => setActiveImageIdx((i) => (i + 1) % gallery.length)}
                className="ml-3 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            )}
          </div>

          <p className="mt-4 text-sm text-white/85">
            {activeImage.alt_text || property.title} ({activeImageIdx + 1} of {gallery.length})
          </p>
        </div>
      )}
    </>
  );
}
