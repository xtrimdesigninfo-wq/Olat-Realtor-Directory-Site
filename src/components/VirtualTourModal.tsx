import {
  AlertCircle,
  ArrowRight,
  CalendarCheck2,
  Compass,
  Link2,
  RotateCcw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useEffect, useId, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { formatListingTypeLabel, formatPropertyPrice } from '../lib/formatters';
import { getTourViewpoints, parseSafeEmbedUrl } from '../lib/virtual-tour';
import type { Property } from '../types/database';

interface VirtualTourModalProps {
  property: Property;
  open: boolean;
  onClose: () => void;
}

export function VirtualTourModal({ property, open, onClose }: VirtualTourModalProps) {
  const titleId = useId();
  const embedInputId = useId();
  const viewpoints = useMemo(() => getTourViewpoints(property), [property]);

  const [activeViewpointId, setActiveViewpointId] = useState<string>(viewpoints[0]?.id || '');
  const [panShift, setPanShift] = useState<boolean>(false);
  const [embedInput, setEmbedInput] = useState<string>('');
  const [activeEmbedUrl, setActiveEmbedUrl] = useState<string | null>(null);
  const [embedError, setEmbedError] = useState<string | null>(null);

  useEffect(() => {
    setActiveViewpointId(viewpoints[0]?.id || '');
    setPanShift(false);
    setEmbedInput('');
    setActiveEmbedUrl(null);
    setEmbedError(null);
  }, [property.id, open, viewpoints]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const activeViewpoint =
    viewpoints.find((vp) => vp.id === activeViewpointId) || viewpoints[0];
  const imageSrc =
    property.cover_image_url || property.images?.[0]?.url || '/images/hero-lekki-villa.jpg';

  const handleLoadEmbed = (e: React.FormEvent) => {
    e.preventDefault();
    const safeUrl = parseSafeEmbedUrl(embedInput);
    if (!safeUrl) {
      setEmbedError(
        'Enter a valid HTTPS virtual tour link (for example Matterport, Kuula, CloudPano, or YouTube 360).'
      );
      return;
    }
    setEmbedError(null);
    setActiveEmbedUrl(safeUrl);
  };

  const handleResetToPlaceholder = () => {
    setActiveEmbedUrl(null);
    setEmbedError(null);
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C2420]/70 p-3 sm:p-6 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-[920px] flex-col overflow-hidden rounded-[12px] border border-[#E2DACC] bg-[#FAF7F2] shadow-[0_24px_60px_rgba(15,61,46,0.28)]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E2DACC] bg-white px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#5E6B64]">
              <span className="uppercase tracking-[0.14em] text-[#B8925A]">
                360° Virtual Walkthrough
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{property.reference_code}</span>
              <span aria-hidden="true">·</span>
              <span>{property.location?.name || 'Nigeria'}</span>
            </div>
            <h2
              id={titleId}
              className="mt-1 line-clamp-2 text-base font-semibold leading-snug text-[#1C2420] sm:text-xl"
            >
              {property.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={`Close virtual tour for ${property.title}`}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border border-[#E2DACC] bg-white text-[#1C2420] transition-colors hover:border-[#0F3D2E] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
          {/* Viewpoint Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="360 degree property viewpoints"
              className="flex flex-wrap items-center gap-1.5"
            >
              {viewpoints.map((vp) => {
                const isActive = vp.id === activeViewpoint?.id;
                return (
                  <button
                    key={vp.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setActiveViewpointId(vp.id);
                      setActiveEmbedUrl(null);
                      setEmbedError(null);
                    }}
                    className={`inline-flex h-8 items-center rounded-[8px] border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'border-[#0F3D2E] bg-[#0F3D2E] text-[#FAF7F2]'
                        : 'border-[#E2DACC] bg-white text-[#1C2420] hover:border-[#0F3D2E]'
                    }`}
                  >
                    {vp.label}
                  </button>
                );
              })}
            </div>

            {activeEmbedUrl ? (
              <button
                type="button"
                onClick={handleResetToPlaceholder}
                className="inline-flex h-8 items-center gap-1.5 rounded-[8px] border border-[#E2DACC] bg-white px-3 text-xs font-medium text-[#1C2420] hover:border-[#0F3D2E] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5 text-[#B8925A]" aria-hidden="true" />
                <span>Return to Placeholder</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setPanShift((prev) => !prev)}
                aria-pressed={panShift}
                className="inline-flex h-8 items-center gap-1.5 rounded-[8px] border border-[#E2DACC] bg-white px-3 text-xs font-medium text-[#1C2420] hover:border-[#0F3D2E] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Compass className="h-3.5 w-3.5 text-[#B8925A]" aria-hidden="true" />
                <span>{panShift ? 'Center View Angle' : 'Pan 360° Preview'}</span>
              </button>
            )}
          </div>

          {/* 360° Stage Viewport */}
          <div className="overflow-hidden rounded-[12px] border border-[#E2DACC] bg-[#1C2420] sm:relative sm:aspect-[16/9]">
            {activeEmbedUrl ? (
              <div className="aspect-[16/9] w-full sm:h-full">
                <iframe
                  src={activeEmbedUrl}
                  title={`360 degree embedded virtual tour for ${property.title}`}
                  className="h-full w-full border-0"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            ) : (
              <>
                <div className="relative aspect-[16/9] w-full overflow-hidden sm:h-full sm:aspect-auto">
                  <img
                    src={imageSrc}
                    alt={`${property.title} — ${activeViewpoint?.label || 'Virtual Tour Preview'}`}
                    referrerPolicy="no-referrer"
                    className={`h-full w-full object-cover transition-transform duration-500 ease-out ${
                      panShift ? 'scale-[1.12] -translate-x-4' : 'scale-[1.03] translate-x-0'
                    }`}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1C2420]/85 via-[#1C2420]/25 to-[#1C2420]/25" />

                  {/* Top Staging Bar */}
                  <div className="absolute inset-x-3 top-3 flex flex-wrap items-center justify-between gap-2 sm:inset-x-4 sm:top-4">
                    <div className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#1C2420]/85 px-2.5 py-1 text-[11px] font-medium text-[#FAF7F2] backdrop-blur-sm sm:px-3 sm:py-1.5 sm:text-xs">
                      <Compass className="h-3.5 w-3.5 text-[#B8925A] sm:h-4 sm:w-4" aria-hidden="true" />
                      <span>{activeViewpoint?.angleLabel || '360° Panorama Placeholder'}</span>
                    </div>
                    <span className="rounded-[8px] bg-[#FAF7F2]/92 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#0F3D2E] sm:px-2.5 sm:text-[11px]">
                      {formatListingTypeLabel(property.listing_type)} ·{' '}
                      <span className="tabular-nums">
                        {formatPropertyPrice(property.price, property.price_period)}
                      </span>
                    </span>
                  </div>
                </div>

                {/* Placeholder Callout: stacked cleanly below photo on mobile, floating overlay on sm+ */}
                <div className="flex flex-col gap-2 border-t border-white/10 bg-[#1C2420] p-3.5 text-[#FAF7F2] sm:absolute sm:inset-x-4 sm:bottom-4 sm:flex-row sm:items-end sm:justify-between sm:rounded-[10px] sm:border sm:border-white/15 sm:bg-[#1C2420]/82 sm:p-4 sm:backdrop-blur-sm">
                  <div className="max-w-xl">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B8925A]">
                      Embedded 360° Tour Interface
                    </p>
                    <h3 className="mt-1 text-sm font-semibold text-[#FAF7F2] sm:text-base">
                      {activeViewpoint?.label} — Interactive Walkthrough Placeholder
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#EDE3D1]">
                      {activeViewpoint?.description} Paste a Matterport, Kuula, CloudPano, or
                      YouTube 360 HTTPS embed URL below to preview the live interactive tour frame.
                    </p>
                  </div>
                  {property.is_verified && (
                    <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#EDE3D1] shrink-0">
                      <ShieldCheck className="h-4 w-4 text-[#B8925A]" aria-hidden="true" />
                      <span>{property.title_document}</span>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Embedded 360° View URL Loader */}
          <form
            onSubmit={handleLoadEmbed}
            className="rounded-[12px] border border-[#E2DACC] bg-white p-4"
          >
            <label
              htmlFor={embedInputId}
              className="block text-xs font-semibold uppercase tracking-wider text-[#5E6B64]"
            >
              360° Embedded View Link (HTTPS)
            </label>
            <div className="mt-2 flex flex-col gap-2.5 sm:flex-row">
              <div className="relative flex-1">
                <Link2
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5E6B64]"
                  aria-hidden="true"
                />
                <input
                  id={embedInputId}
                  type="text"
                  value={embedInput}
                  onChange={(e) => {
                    setEmbedInput(e.target.value);
                    if (embedError) setEmbedError(null);
                  }}
                  placeholder="https://my.matterport.com/show/?m=example360"
                  className="h-10 w-full rounded-[8px] border border-[#E2DACC] bg-[#FAF7F2] pl-9 pr-3 text-sm text-[#1C2420] placeholder:text-[#5E6B64]/70 focus:border-[#0F3D2E] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex h-10 items-center justify-center rounded-[8px] bg-[#0F3D2E] px-4 text-xs font-semibold text-[#FAF7F2] transition-colors hover:bg-[#1A5C45] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Load 360° Embed
              </button>
            </div>
            {embedError && (
              <p
                role="alert"
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#991B1B]"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{embedError}</span>
              </p>
            )}
          </form>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2DACC] bg-white px-5 py-3.5 sm:px-6">
          <Link
            to={`/properties/${property.slug}`}
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F3D2E] hover:underline whitespace-nowrap shrink-0"
          >
            <span>Open Full Property Details</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to={`/book-consultation?property=${encodeURIComponent(property.reference_code)}`}
              onClick={onClose}
              className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-[#0F3D2E] bg-[#0F3D2E] px-4 text-xs font-semibold text-[#FAF7F2] transition-colors hover:bg-[#1A5C45] whitespace-nowrap shrink-0"
            >
              <CalendarCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Book Live Video Inspection</span>
            </Link>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
