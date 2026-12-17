import { ArrowRight, Bath, BedDouble, Car, MapPin, Maximize2, Scale, ShieldCheck, Trash2, X } from 'lucide-react';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCompare } from '../context/CompareContext';
import { MAX_COMPARE_PROPERTIES } from '../lib/compare-properties';
import {
  calculateTotalRentalPackage,
  formatListingTypeLabel,
  formatNaira,
  formatPropertyPrice,
} from '../lib/formatters';
import { PropertyImageFrame } from './PropertyImageFrame';
import { Button } from './ui/button';

export function CompareInlineBar() {
  const { comparedProperties, removeProperty, clearAll, openModal } = useCompare();

  if (comparedProperties.length === 0) return null;

  return (
    <div
      role="region"
      aria-label="Selected properties for comparison"
      className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#0F3D2E]/25 bg-white px-4 py-3 shadow-xs md:hidden"
    >
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-[#0F3D2E] tabular-nums">
          Compare ({comparedProperties.length}/{MAX_COMPARE_PROPERTIES})
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5E6B64]">
          {comparedProperties.map((p, idx) => (
            <span key={p.id} className="inline-flex items-center gap-1">
              {idx > 0 && <span aria-hidden="true">·</span>}
              <span className="max-w-[140px] truncate font-medium text-[#1C2420]">
                {p.reference_code}
              </span>
              <button
                type="button"
                onClick={() => removeProperty(p.id)}
                aria-label={`Remove ${p.title} from comparison`}
                className="inline-flex h-5 w-5 items-center justify-center rounded text-[#5E6B64] hover:bg-[#EDE3D1] hover:text-[#1C2420]"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={clearAll}
          className="text-xs font-medium text-[#5E6B64] hover:text-[#1C2420]"
        >
          Clear
        </button>
        <Button
          size="sm"
          onClick={openModal}
          disabled={comparedProperties.length < 2}
        >
          Compare ({comparedProperties.length})
        </Button>
      </div>
    </div>
  );
}

export function CompareDockAndModal() {
  const {
    comparedProperties,
    removeProperty,
    clearAll,
    isModalOpen,
    openModal,
    closeModal,
  } = useCompare();

  useEffect(() => {
    if (!isModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen, closeModal]);

  return (
    <>
      {/* Desktop Floating Compare Tray (bottom-left, opposite WhatsApp button) */}
      {comparedProperties.length > 0 && (
        <div
          role="region"
          aria-label="Property comparison tray"
          className="fixed bottom-6 left-6 z-40 hidden max-w-[calc(100vw-260px)] items-center gap-4 rounded-[12px] border border-[#E2DACC] bg-white px-4 py-3 shadow-[0_14px_34px_rgba(15,61,46,0.18)] md:flex"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0F3D2E] whitespace-nowrap shrink-0">
            <Scale className="h-4 w-4 text-[#B8925A]" aria-hidden="true" />
            <span className="tabular-nums">
              Compare ({comparedProperties.length}/{MAX_COMPARE_PROPERTIES})
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto">
            {comparedProperties.map((prop) => {
              const thumb =
                prop.cover_image_url || prop.images?.[0]?.url || '/images/hero-lekki-villa.jpg';
              return (
                <div
                  key={prop.id}
                  className="flex items-center gap-2 rounded-[8px] border border-[#E2DACC] bg-[#FAF7F2] py-1 pl-1.5 pr-2"
                >
                  <img
                    src={thumb}
                    alt={prop.title}
                    className="h-7 w-10 rounded-[4px] object-cover"
                  />
                  <div className="max-w-[130px] leading-tight">
                    <p className="truncate text-xs font-medium text-[#1C2420]">{prop.title}</p>
                    <p className="text-[11px] text-[#5E6B64] tabular-nums">{prop.reference_code}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeProperty(prop.id)}
                    aria-label={`Remove ${prop.title} from comparison`}
                    className="ml-0.5 inline-flex h-6 w-6 items-center justify-center rounded-[6px] text-[#5E6B64] hover:bg-[#EDE3D1] hover:text-[#1C2420]"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0 border-l border-[#E2DACC] pl-3">
            <button
              type="button"
              onClick={clearAll}
              className="text-xs font-medium text-[#5E6B64] hover:text-[#1C2420] px-2 py-1.5"
            >
              Clear
            </button>
            <Button
              size="sm"
              onClick={openModal}
              disabled={comparedProperties.length < 2}
              title={
                comparedProperties.length < 2
                  ? 'Select at least 2 properties to compare'
                  : 'Open side-by-side comparison'
              }
            >
              Compare ({comparedProperties.length})
            </Button>
          </div>
        </div>
      )}

      {/* Side-by-Side Comparison Modal */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="compare-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C2420]/65 p-3 sm:p-6 backdrop-blur-[2px]"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="flex max-h-[90vh] w-full max-w-[1100px] flex-col overflow-hidden rounded-[12px] border border-[#E2DACC] bg-[#FAF7F2] shadow-[0_24px_60px_rgba(15,61,46,0.28)]">
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-4 border-b border-[#E2DACC] bg-white px-5 py-4 sm:px-6">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#B8925A]">
                  Side-by-Side Comparison
                </p>
                <h2
                  id="compare-modal-title"
                  className="mt-0.5 text-xl font-semibold text-[#1C2420] sm:text-2xl"
                >
                  Compare Selected Properties ({comparedProperties.length})
                </h2>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={clearAll}
                  className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-[#E2DACC] bg-white px-3 text-xs font-medium text-[#5E6B64] hover:border-[#0F3D2E] hover:text-[#1C2420] whitespace-nowrap shrink-0"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear All</span>
                </button>
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Close comparison modal"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#E2DACC] bg-white text-[#1C2420] hover:border-[#0F3D2E]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Modal Table Body */}
            <div className="flex-1 overflow-auto p-4 sm:p-6">
              <div className="overflow-x-auto rounded-[12px] border border-[#E2DACC] bg-white">
                <table className="w-full min-w-[640px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#E2DACC] align-top">
                      <th
                        scope="col"
                        className="w-28 sm:w-44 bg-[#FAF7F2] p-3 sm:p-4 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#5E6B64]"
                      >
                        Property Overview
                      </th>
                      {comparedProperties.map((prop) => {
                        const imgSrc =
                          prop.cover_image_url ||
                          prop.images?.[0]?.url ||
                          '/images/hero-lekki-villa.jpg';
                        return (
                          <th key={prop.id} scope="col" className="min-w-[185px] sm:min-w-[220px] border-l border-[#E2DACC] p-3 sm:p-4 font-normal align-top">
                            <div className="relative overflow-hidden rounded-[8px]">
                              <PropertyImageFrame
                                src={imgSrc}
                                alt={prop.title}
                              />
                              <button
                                type="button"
                                onClick={() => removeProperty(prop.id)}
                                aria-label={`Remove ${prop.title} from comparison`}
                                className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-[6px] bg-white/95 text-[#1C2420] shadow-xs hover:bg-white"
                              >
                                <X className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                            <p className="mt-3 text-xs font-medium text-[#5E6B64]">
                              {formatListingTypeLabel(prop.listing_type)} ·{' '}
                              <span className="tabular-nums">{prop.reference_code}</span>
                            </p>
                            <Link
                              to={`/properties/${prop.slug}`}
                              onClick={closeModal}
                              className="mt-1 block text-base font-semibold leading-snug text-[#1C2420] hover:text-[#0F3D2E] hover:underline"
                            >
                              {prop.title}
                            </Link>
                          </th>
                        );
                      })}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#E2DACC] text-sm">
                    {/* Price */}
                    <tr>
                      <th scope="row" className="bg-[#FAF7F2] px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#5E6B64]">
                        Price
                      </th>
                      {comparedProperties.map((prop) => {
                        const pkg = calculateTotalRentalPackage(prop);
                        return (
                          <td key={prop.id} className="border-l border-[#E2DACC] px-4 py-3.5">
                            <p className="text-lg font-semibold text-[#0F3D2E] tabular-nums">
                              {formatPropertyPrice(prop.price, prop.price_period)}
                            </p>
                            {pkg.hasBreakdown && (
                              <p className="mt-0.5 text-xs text-[#5E6B64] tabular-nums">
                                Total initial package: {formatNaira(pkg.totalInitialPackage)}
                              </p>
                            )}
                          </td>
                        );
                      })}
                    </tr>

                    {/* Location */}
                    <tr>
                      <th scope="row" className="bg-[#FAF7F2] px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#5E6B64]">
                        Location
                      </th>
                      {comparedProperties.map((prop) => (
                        <td key={prop.id} className="border-l border-[#E2DACC] px-4 py-3.5">
                          <div className="flex items-start gap-1.5 font-medium text-[#1C2420]">
                            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B8925A]" aria-hidden="true" />
                            <span>
                              {prop.location?.name || 'Nigeria'}
                              {prop.location?.state ? `, ${prop.location.state}` : ''}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#5E6B64]">{prop.address}</p>
                        </td>
                      ))}
                    </tr>

                    {/* Property Type */}
                    <tr>
                      <th scope="row" className="bg-[#FAF7F2] px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#5E6B64]">
                        Property Type
                      </th>
                      {comparedProperties.map((prop) => (
                        <td key={prop.id} className="border-l border-[#E2DACC] px-4 py-3.5 font-medium text-[#1C2420]">
                          {prop.category?.name || 'Property'}
                        </td>
                      ))}
                    </tr>

                    {/* Bedrooms */}
                    <tr>
                      <th scope="row" className="bg-[#FAF7F2] px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#5E6B64]">
                        Bedrooms
                      </th>
                      {comparedProperties.map((prop) => (
                        <td key={prop.id} className="border-l border-[#E2DACC] px-4 py-3.5 tabular-nums text-[#1C2420]">
                          <span className="inline-flex items-center gap-1.5 font-medium">
                            <BedDouble className="h-4 w-4 text-[#B8925A]" aria-hidden="true" />
                            {prop.bedrooms > 0 ? `${prop.bedrooms} ${prop.bedrooms === 1 ? 'Bedroom' : 'Bedrooms'}` : 'N/A (Land / Commercial)'}
                          </span>
                        </td>
                      ))}
                    </tr>

                    {/* Bathrooms */}
                    <tr>
                      <th scope="row" className="bg-[#FAF7F2] px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#5E6B64]">
                        Bathrooms
                      </th>
                      {comparedProperties.map((prop) => (
                        <td key={prop.id} className="border-l border-[#E2DACC] px-4 py-3.5 tabular-nums text-[#1C2420]">
                          <span className="inline-flex items-center gap-1.5 font-medium">
                            <Bath className="h-4 w-4 text-[#B8925A]" aria-hidden="true" />
                            {prop.bathrooms > 0 ? `${prop.bathrooms} ${prop.bathrooms === 1 ? 'Bathroom' : 'Bathrooms'}` : '—'}
                          </span>
                        </td>
                      ))}
                    </tr>

                    {/* Plot / Floor Size */}
                    <tr>
                      <th scope="row" className="bg-[#FAF7F2] px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#5E6B64]">
                        Plot / Floor Size
                      </th>
                      {comparedProperties.map((prop) => (
                        <td key={prop.id} className="border-l border-[#E2DACC] px-4 py-3.5 tabular-nums text-[#1C2420]">
                          <span className="inline-flex items-center gap-1.5 font-medium">
                            <Maximize2 className="h-4 w-4 text-[#B8925A]" aria-hidden="true" />
                            {prop.size_sqm ? `${prop.size_sqm.toLocaleString('en-NG')} sqm` : '—'}
                          </span>
                        </td>
                      ))}
                    </tr>

                    {/* Parking */}
                    <tr>
                      <th scope="row" className="bg-[#FAF7F2] px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#5E6B64]">
                        Parking Spaces
                      </th>
                      {comparedProperties.map((prop) => (
                        <td key={prop.id} className="border-l border-[#E2DACC] px-4 py-3.5 tabular-nums text-[#1C2420]">
                          <span className="inline-flex items-center gap-1.5 font-medium">
                            <Car className="h-4 w-4 text-[#B8925A]" aria-hidden="true" />
                            {prop.parking_spaces ? `${prop.parking_spaces} bays` : '—'}
                          </span>
                        </td>
                      ))}
                    </tr>

                    {/* Title Document */}
                    <tr>
                      <th scope="row" className="bg-[#FAF7F2] px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#5E6B64]">
                        Title Document
                      </th>
                      {comparedProperties.map((prop) => (
                        <td key={prop.id} className="border-l border-[#E2DACC] px-4 py-3.5">
                          <p className="font-medium text-[#1C2420]">{prop.title_document}</p>
                          {prop.is_verified && (
                            <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-[#0F3D2E]">
                              <ShieldCheck className="h-3.5 w-3.5 text-[#B8925A]" aria-hidden="true" />
                              Verified Title
                            </p>
                          )}
                        </td>
                      ))}
                    </tr>

                    {/* Amenities */}
                    <tr>
                      <th scope="row" className="bg-[#FAF7F2] px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#5E6B64]">
                        Key Features
                      </th>
                      {comparedProperties.map((prop) => (
                        <td key={prop.id} className="border-l border-[#E2DACC] px-4 py-3.5 text-xs leading-relaxed text-[#5E6B64]">
                          {prop.amenities.length > 0 ? prop.amenities.slice(0, 5).join(' · ') : '—'}
                        </td>
                      ))}
                    </tr>

                    {/* Action Row */}
                    <tr>
                      <th scope="row" className="bg-[#FAF7F2] px-4 py-4 text-xs font-semibold uppercase tracking-wider text-[#5E6B64]">
                        Next Step
                      </th>
                      {comparedProperties.map((prop) => (
                        <td key={prop.id} className="border-l border-[#E2DACC] px-4 py-4">
                          <Link
                            to={`/properties/${prop.slug}`}
                            onClick={closeModal}
                            className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-[10px] bg-[#0F3D2E] px-4 text-xs font-semibold text-[#FAF7F2] transition-colors hover:bg-[#1A5C45]"
                          >
                            <span>View Property</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between border-t border-[#E2DACC] bg-white px-5 py-3.5 sm:px-6">
              <p className="text-xs text-[#5E6B64] tabular-nums">
                Comparing {comparedProperties.length} of {MAX_COMPARE_PROPERTIES} maximum properties
              </p>
              <Button variant="outline" size="sm" onClick={closeModal}>
                Done
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
