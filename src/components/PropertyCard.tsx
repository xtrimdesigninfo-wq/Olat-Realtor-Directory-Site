import { Bath, BedDouble, Check, Compass, Maximize2, Scale, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCompare } from '../context/CompareContext';
import { formatListingTypeLabel, formatPropertyPrice } from '../lib/formatters';
import type { Property } from '../types/database';
import { PropertyImageFrame } from './PropertyImageFrame';
import { VirtualTourModal } from './VirtualTourModal';

interface PropertyCardProps {
  property: Property;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const { isSelected, toggleProperty } = useCompare();
  const [tourOpen, setTourOpen] = useState(false);
  const selected = isSelected(property.id);

  const imageSrc =
    property.cover_image_url || property.images?.[0]?.url || '/images/hero-lekki-villa.jpg';

  return (
    <article className="group flex flex-col overflow-hidden rounded-[12px] border border-[#E2DACC] bg-white transition-shadow duration-200 hover:shadow-[0_12px_30px_-10px_rgba(15,61,46,0.12)]">
      <div className="relative overflow-hidden">
        <Link
          to={`/properties/${property.slug}`}
          className="relative block overflow-hidden focus-visible:outline-2 focus-visible:outline-[#0F3D2E]"
        >
          <PropertyImageFrame
            src={imageSrc}
            alt={property.images?.[0]?.alt_text || property.title}
            imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/55 to-transparent" />
          <div className="absolute left-3 top-3 flex items-center gap-2">
            <span className="rounded-[6px] bg-[#0F3D2E] px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-[#FAF7F2]">
              {formatListingTypeLabel(property.listing_type)}
            </span>
            {property.is_featured && (
              <span className="rounded-[6px] bg-[#FAF7F2]/95 px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-[#1C2420]">
                Featured
              </span>
            )}
          </div>
          {property.is_verified && (
            <div className="absolute bottom-3 left-3 flex items-center gap-1.5 text-xs font-medium text-[#FAF7F2]">
              <ShieldCheck className="h-4 w-4 text-[#B8925A]" aria-hidden="true" />
              <span>Verified Title</span>
            </div>
          )}
        </Link>

        <button
          type="button"
          onClick={() => setTourOpen(true)}
          aria-label={`Open 360 degree Virtual Tour for ${property.title}`}
          className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1.5 rounded-[8px] border border-white/20 bg-[#1C2420]/85 px-2.5 py-1.5 text-xs font-medium text-[#FAF7F2] backdrop-blur-sm transition-colors hover:bg-[#0F3D2E] focus-visible:outline-2 focus-visible:outline-[#FAF7F2] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Compass className="h-3.5 w-3.5 text-[#B8925A]" aria-hidden="true" />
          <span>Virtual Tour</span>
        </button>
      </div>

      <VirtualTourModal
        property={property}
        open={tourOpen}
        onClose={() => setTourOpen(false)}
      />

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#5E6B64]">
            <span>{property.location?.name || 'Nigeria'}</span>
            <span aria-hidden="true">·</span>
            <span>{property.title_document}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{property.reference_code}</span>
          </div>

          <Link to={`/properties/${property.slug}`} className="block">
            <h3 className="text-lg font-medium leading-snug text-[#1C2420] transition-colors group-hover:text-[#0F3D2E] line-clamp-2">
              {property.title}
            </h3>
          </Link>

          <p className="mt-2.5 text-[24px] font-semibold tracking-tight text-[#0F3D2E] tabular-nums">
            {formatPropertyPrice(property.price, property.price_period)}
          </p>
        </div>

        <div className="mt-4 space-y-3 border-t border-[#E2DACC] pt-3.5">
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#5E6B64] tabular-nums">
            {property.bedrooms > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <BedDouble className="h-4 w-4 text-[#B8925A]" aria-hidden="true" />
                {property.bedrooms} {property.bedrooms === 1 ? 'Bed' : 'Beds'}
              </span>
            )}
            {property.bathrooms > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <Bath className="h-4 w-4 text-[#B8925A]" aria-hidden="true" />
                {property.bathrooms} {property.bathrooms === 1 ? 'Bath' : 'Baths'}
              </span>
            )}
            {property.size_sqm && (
              <span className="inline-flex items-center gap-1.5">
                <Maximize2 className="h-4 w-4 text-[#B8925A]" aria-hidden="true" />
                {property.size_sqm.toLocaleString('en-NG')} sqm
              </span>
            )}
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => toggleProperty(property)}
              aria-pressed={selected}
              aria-label={
                selected
                  ? `Remove ${property.title} from comparison`
                  : `Compare ${property.title}`
              }
              className={`inline-flex h-8 items-center gap-1.5 rounded-[8px] border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selected
                  ? 'border-[#0F3D2E] bg-[#0F3D2E] text-[#FAF7F2]'
                  : 'border-[#E2DACC] bg-[#FAF7F2] text-[#1C2420] hover:border-[#0F3D2E] hover:text-[#0F3D2E]'
              }`}
            >
              {selected ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Scale className="h-3.5 w-3.5 text-[#B8925A]" aria-hidden="true" />
              )}
              <span>{selected ? 'Selected' : 'Compare'}</span>
            </button>

            <Link
              to={`/properties/${property.slug}`}
              className="text-xs font-semibold text-[#0F3D2E] hover:underline whitespace-nowrap shrink-0"
            >
              View Details
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
