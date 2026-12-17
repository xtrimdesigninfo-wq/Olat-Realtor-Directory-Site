import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { captureUtmParams, trackEvent } from '../lib/analytics';
import { submitLead } from '../lib/data-service';
import {
  consultationLeadSchema,
  contactLeadSchema,
  sellListingLeadSchema,
  viewingLeadSchema,
} from '../lib/validation';
import type { LeadType, PreferredContact } from '../types/database';
import { TurnstileWidget } from './TurnstileWidget';
import { Button } from './ui/button';
import { Input, Select, Textarea } from './ui/fields';

interface LeadFormProps {
  mode: LeadType;
  propertyId?: string;
  propertyTitle?: string;
  propertyRef?: string;
  defaultService?: string;
  submitLabel?: string;
  compact?: boolean;
}

const BUDGET_OPTIONS = [
  'Under ₦5M / year',
  '₦5M – ₦20M / year',
  '₦20M – ₦50M',
  '₦50M – ₦150M',
  '₦150M – ₦350M',
  '₦350M – ₦750M',
  '₦750M+',
];

const TIMELINE_OPTIONS = ['Immediately', '1–3 months', '3–6 months', '6+ months'];
const PURPOSE_OPTIONS = ['Live in', 'Invest', 'Business'];
const PAYMENT_PLAN_OPTIONS = ['Outright', 'Mortgage', 'Installment'];
const TIME_SLOTS = [
  '9:00 AM – 11:00 AM',
  '11:00 AM – 1:00 PM',
  '1:00 PM – 3:00 PM',
  '3:00 PM – 5:00 PM',
];

const SERVICES_LIST = [
  'Property Sales & Purchase',
  'Residential Rentals & Leasing',
  'Commercial Brokerage',
  'Property Management',
  'Real Estate Investment Advisory',
  'Valuation & Inspection Coordination',
  'Land & Development Opportunities',
  'Property Marketing',
];

export function LeadForm({
  mode,
  propertyId,
  propertyTitle,
  propertyRef,
  defaultService = '',
  submitLabel,
  compact = false,
}: LeadFormProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const mountedAtRef = useRef<number>(Date.now());
  const [turnstileToken, setTurnstileToken] = useState<string>('skipped-no-site-key');
  const [serverError, setServerError] = useState<string | null>(null);
  const [attachedPhotos, setAttachedPhotos] = useState<string[]>([]);

  const handleTurnstile = useCallback((token: string) => {
    setTurnstileToken(token);
  }, []);

  const schema =
    mode === 'viewing'
      ? viewingLeadSchema
      : mode === 'consultation'
        ? consultationLeadSchema
        : mode === 'listing'
          ? sellListingLeadSchema
          : contactLeadSchema;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Record<string, unknown>>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema as any),
    defaultValues: {
      property_id: propertyId || '',
      full_name: '',
      phone: '',
      email: '',
      preferred_contact: 'WhatsApp' as PreferredContact,
      budget_range: '',
      timeline: '',
      purpose: '',
      payment_plan: '',
      service_interest: defaultService,
      preferred_date: '',
      preferred_time: '11:00 AM – 1:00 PM',
      listing_type: 'sale',
      property_type: 'Detached House',
      location_text: '',
      asking_price: '',
      message: '',
      consent: false,
      website_url_honeypot: '',
    },
  });

  const todayIso = new Date().toISOString().split('T')[0];

  const onSubmit = async (values: Record<string, unknown>) => {
    setServerError(null);

    // Minimum fill-time spam guard
    if (Date.now() - mountedAtRef.current < 400) {
      setServerError('Please review your details before submitting.');
      return;
    }

    if (import.meta.env.VITE_TURNSTILE_SITE_KEY && !turnstileToken) {
      setServerError('Please complete the security verification above before submitting.');
      return;
    }

    const utms = captureUtmParams();
    const extraListingDetails =
      mode === 'listing'
        ? [
            `Listing Type: ${String(values.listing_type || '')}`,
            `Property Type: ${String(values.property_type || '')}`,
            `Location: ${String(values.location_text || '')}`,
            `Asking Price: ${String(values.asking_price || '')}`,
            attachedPhotos.length > 0 ? `Photos Selected: ${attachedPhotos.join(', ')}` : '',
          ]
            .filter(Boolean)
            .join(' | ')
        : '';

    const combinedMessage = [extraListingDetails, String(values.message || '')]
      .filter(Boolean)
      .join('\n\n');

    try {
      await submitLead({
        type: mode,
        property_id: mode === 'viewing' ? propertyId || String(values.property_id || '') : null,
        property_title: propertyTitle || null,
        property_ref: propertyRef || null,
        full_name: String(values.full_name || ''),
        phone: String(values.phone || ''),
        email: String(values.email || ''),
        preferred_contact: values.preferred_contact as PreferredContact,
        budget_range: String(values.budget_range || '') || null,
        timeline: String(values.timeline || '') || null,
        purpose: String(values.purpose || '') || null,
        payment_plan: String(values.payment_plan || '') || null,
        service_interest:
          mode === 'consultation' ? String(values.service_interest || '') : null,
        preferred_date: mode === 'viewing' ? String(values.preferred_date || '') : null,
        preferred_time: mode === 'viewing' ? String(values.preferred_time || '') : null,
        message: combinedMessage,
        source_page: location.pathname + location.search,
        utm_source: utms.utm_source,
        utm_medium: utms.utm_medium,
        utm_campaign: utms.utm_campaign,
      });

      const eventMap: Record<
        LeadType,
        'viewing_request' | 'consultation_request' | 'listing_submission' | 'contact_submission'
      > = {
        viewing: 'viewing_request',
        consultation: 'consultation_request',
        listing: 'listing_submission',
        contact: 'contact_submission',
      };
      trackEvent(eventMap[mode], {
        property_ref: propertyRef,
        source_page: location.pathname,
      });

      const params = new URLSearchParams({
        type: mode,
        name: String(values.full_name || ''),
      });
      if (propertyRef) params.set('ref', propertyRef);
      navigate(`/thank-you?${params.toString()}`);
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : 'Unable to submit your request right now. Please try again.'
      );
    }
  };

  const buttonText =
    submitLabel ||
    (mode === 'viewing'
      ? 'Schedule a Viewing'
      : mode === 'consultation'
        ? 'Book Consultation'
        : mode === 'listing'
          ? 'Submit Property Details'
          : 'Send Message');

  const fieldError = (key: string): string | undefined => {
    const err = errors[key];
    return err && typeof err.message === 'string' ? err.message : undefined;
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {/* Honeypot trap */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor={`honeypot-${mode}`}>Leave this field blank</label>
        <input
          id={`honeypot-${mode}`}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...register('website_url_honeypot')}
        />
      </div>

      {mode === 'viewing' && propertyId && (
        <input type="hidden" value={propertyId} {...register('property_id')} />
      )}

      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[10px] border border-red-200 bg-red-50 p-3.5 text-sm text-red-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <div className={compact ? 'space-y-4' : 'grid gap-4 sm:grid-cols-2'}>
        <div>
          <label htmlFor={`full_name-${mode}`} className="mb-1.5 block text-sm font-medium text-[#1C2420]">
            Full Name <span className="text-red-700">*</span>
          </label>
          <Input
            id={`full_name-${mode}`}
            placeholder="e.g. Chinedu Okafor"
            aria-invalid={Boolean(fieldError('full_name'))}
            {...register('full_name')}
          />
          {fieldError('full_name') && (
            <p className="mt-1 text-xs text-red-700">{fieldError('full_name')}</p>
          )}
        </div>

        <div>
          <label htmlFor={`phone-${mode}`} className="mb-1.5 block text-sm font-medium text-[#1C2420]">
            Phone Number (WhatsApp / Call) <span className="text-red-700">*</span>
          </label>
          <Input
            id={`phone-${mode}`}
            type="tel"
            placeholder="e.g. 0803 123 4567 or +2348031234567"
            aria-invalid={Boolean(fieldError('phone'))}
            {...register('phone')}
          />
          {fieldError('phone') && (
            <p className="mt-1 text-xs text-red-700">{fieldError('phone')}</p>
          )}
        </div>
      </div>

      <div className={compact ? 'space-y-4' : 'grid gap-4 sm:grid-cols-2'}>
        <div>
          <label htmlFor={`email-${mode}`} className="mb-1.5 block text-sm font-medium text-[#1C2420]">
            Email Address <span className="text-red-700">*</span>
          </label>
          <Input
            id={`email-${mode}`}
            type="email"
            placeholder="you@domain.com"
            aria-invalid={Boolean(fieldError('email'))}
            {...register('email')}
          />
          {fieldError('email') && (
            <p className="mt-1 text-xs text-red-700">{fieldError('email')}</p>
          )}
        </div>

        <div>
          <label
            htmlFor={`preferred_contact-${mode}`}
            className="mb-1.5 block text-sm font-medium text-[#1C2420]"
          >
            Preferred Contact Method <span className="text-red-700">*</span>
          </label>
          <Select id={`preferred_contact-${mode}`} {...register('preferred_contact')}>
            <option value="WhatsApp">WhatsApp</option>
            <option value="Call">Phone Call</option>
            <option value="Email">Email</option>
          </Select>
          {fieldError('preferred_contact') && (
            <p className="mt-1 text-xs text-red-700">{fieldError('preferred_contact')}</p>
          )}
        </div>
      </div>

      {mode === 'viewing' && (
        <div className={compact ? 'space-y-4' : 'grid gap-4 sm:grid-cols-2'}>
          <div>
            <label
              htmlFor="preferred_date"
              className="mb-1.5 block text-sm font-medium text-[#1C2420]"
            >
              Preferred Inspection Date <span className="text-red-700">*</span>
            </label>
            <Input
              id="preferred_date"
              type="date"
              min={todayIso}
              aria-invalid={Boolean(fieldError('preferred_date'))}
              {...register('preferred_date')}
            />
            {fieldError('preferred_date') && (
              <p className="mt-1 text-xs text-red-700">{fieldError('preferred_date')}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="preferred_time"
              className="mb-1.5 block text-sm font-medium text-[#1C2420]"
            >
              Preferred Time Slot <span className="text-red-700">*</span>
            </label>
            <Select id="preferred_time" {...register('preferred_time')}>
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </Select>
            {fieldError('preferred_time') && (
              <p className="mt-1 text-xs text-red-700">{fieldError('preferred_time')}</p>
            )}
          </div>
        </div>
      )}

      {mode === 'consultation' && (
        <div>
          <label
            htmlFor="service_interest"
            className="mb-1.5 block text-sm font-medium text-[#1C2420]"
          >
            Service of Interest <span className="text-red-700">*</span>
          </label>
          <Select id="service_interest" {...register('service_interest')}>
            <option value="">Select a service...</option>
            {SERVICES_LIST.map((srv) => (
              <option key={srv} value={srv}>
                {srv}
              </option>
            ))}
          </Select>
          {fieldError('service_interest') && (
            <p className="mt-1 text-xs text-red-700">{fieldError('service_interest')}</p>
          )}
        </div>
      )}

      {mode === 'listing' && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="listing_type_sell"
                className="mb-1.5 block text-sm font-medium text-[#1C2420]"
              >
                Listing Purpose <span className="text-red-700">*</span>
              </label>
              <Select id="listing_type_sell" {...register('listing_type')}>
                <option value="sale">For Sale</option>
                <option value="rent">For Rent</option>
                <option value="lease">Commercial Lease</option>
              </Select>
            </div>

            <div>
              <label
                htmlFor="property_type_sell"
                className="mb-1.5 block text-sm font-medium text-[#1C2420]"
              >
                Property Type <span className="text-red-700">*</span>
              </label>
              <Select id="property_type_sell" {...register('property_type')}>
                <option value="Detached House">Detached House / Villa</option>
                <option value="Apartment">Apartment / Penthouse</option>
                <option value="Terrace">Terrace / Townhouse</option>
                <option value="Commercial">Commercial / Office Space</option>
                <option value="Land">Land / Development Plot</option>
                <option value="Warehouse">Warehouse / Industrial</option>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="location_text"
                className="mb-1.5 block text-sm font-medium text-[#1C2420]"
              >
                Property Location / Estate <span className="text-red-700">*</span>
              </label>
              <Input
                id="location_text"
                placeholder="e.g. Lekki Phase 1, Ikoyi, Maitama"
                {...register('location_text')}
              />
              {fieldError('location_text') && (
                <p className="mt-1 text-xs text-red-700">{fieldError('location_text')}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="asking_price"
                className="mb-1.5 block text-sm font-medium text-[#1C2420]"
              >
                Asking Price / Annual Rent (₦) <span className="text-red-700">*</span>
              </label>
              <Input
                id="asking_price"
                placeholder="e.g. ₦280,000,000"
                {...register('asking_price')}
              />
              {fieldError('asking_price') && (
                <p className="mt-1 text-xs text-red-700">{fieldError('asking_price')}</p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="seller_photos"
              className="mb-1.5 block text-sm font-medium text-[#1C2420]"
            >
              Property Photos (Optional — up to 6 JPEG/PNG/WebP images)
            </label>
            <input
              id="seller_photos"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={(e) => {
                const files = Array.from(e.target.files || []).slice(0, 6);
                setAttachedPhotos(files.map((f) => f.name));
              }}
              className="block w-full rounded-[10px] border border-dashed border-[#E2DACC] bg-white px-3.5 py-2.5 text-sm text-[#5E6B64] file:mr-4 file:rounded-[8px] file:border-0 file:bg-[#EDE3D1] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#0F3D2E]"
            />
            {attachedPhotos.length > 0 && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#0F3D2E]">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                {attachedPhotos.length} file(s) attached: {attachedPhotos.join(', ')}
              </p>
            )}
          </div>
        </>
      )}

      {mode !== 'listing' && (
        <div className={compact ? 'grid gap-3 grid-cols-1 sm:grid-cols-2' : 'grid gap-4 sm:grid-cols-2'}>
          <div>
            <label
              htmlFor={`budget_range-${mode}`}
              className="mb-1.5 block text-sm font-medium text-[#1C2420]"
            >
              Budget Range
            </label>
            <Select id={`budget_range-${mode}`} {...register('budget_range')}>
              <option value="">Select budget (optional)</option>
              {BUDGET_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label
              htmlFor={`timeline-${mode}`}
              className="mb-1.5 block text-sm font-medium text-[#1C2420]"
            >
              Timeline
            </label>
            <Select id={`timeline-${mode}`} {...register('timeline')}>
              <option value="">Select timeline (optional)</option>
              {TIMELINE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label
              htmlFor={`purpose-${mode}`}
              className="mb-1.5 block text-sm font-medium text-[#1C2420]"
            >
              Purpose
            </label>
            <Select id={`purpose-${mode}`} {...register('purpose')}>
              <option value="">Select purpose (optional)</option>
              {PURPOSE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label
              htmlFor={`payment_plan-${mode}`}
              className="mb-1.5 block text-sm font-medium text-[#1C2420]"
            >
              Payment Plan
            </label>
            <Select id={`payment_plan-${mode}`} {...register('payment_plan')}>
              <option value="">Select plan (optional)</option>
              {PAYMENT_PLAN_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </Select>
          </div>
        </div>
      )}

      <div>
        <label htmlFor={`message-${mode}`} className="mb-1.5 block text-sm font-medium text-[#1C2420]">
          {mode === 'contact' ? (
            <>
              How can we help? <span className="text-red-700">*</span>
            </>
          ) : (
            'Additional Notes or Requirements'
          )}
        </label>
        <Textarea
          id={`message-${mode}`}
          rows={compact ? 3 : 4}
          placeholder={
            mode === 'viewing'
              ? 'Any questions about title verification, fees, or inspection timing...'
              : mode === 'listing'
                ? 'Title document type (C of O, Governor’s Consent, etc.), bedrooms, condition...'
                : 'Tell us what you are looking for (preferred area, specifications, or diaspora arrangement)...'
          }
          aria-invalid={Boolean(fieldError('message'))}
          {...register('message')}
        />
        {fieldError('message') && (
          <p className="mt-1 text-xs text-red-700">{fieldError('message')}</p>
        )}
      </div>

      <TurnstileWidget onVerify={handleTurnstile} />

      <div>
        <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[#5E6B64] cursor-pointer">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 rounded border-[#E2DACC] text-[#0F3D2E] focus:ring-[#0F3D2E]"
            {...register('consent')}
          />
          <span>
            I agree to Olat Realtors and Construction processing my contact information to respond
            to this enquiry in line with the{' '}
            <Link to="/privacy-policy" className="font-medium text-[#0F3D2E] underline">
              Privacy Policy (NDPA 2023)
            </Link>
            .
          </span>
        </label>
        {fieldError('consent') && (
          <p className="mt-1 text-xs text-red-700">{fieldError('consent')}</p>
        )}
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full" size="lg">
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Submitting...</span>
          </>
        ) : (
          buttonText
        )}
      </Button>
    </form>
  );
}
