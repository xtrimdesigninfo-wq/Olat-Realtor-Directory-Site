import { z } from 'zod';

export function normalizeNigerianPhone(raw: string): string {
  return raw.replace(/[\s\-()]/g, '');
}

export const nigerianPhoneRegex = /^(\+234|234|0)[789][01]\d{8}$/;

export function isFutureOrTodayDate(dateStr: string): boolean {
  if (!dateStr) return false;
  const selected = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(selected.getTime())) return false;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return selected.getTime() >= today.getTime();
}

const baseLeadFields = {
  full_name: z
    .string()
    .trim()
    .min(2, 'Please enter your full name (at least 2 characters).')
    .max(120, 'Name must be under 120 characters.'),
  phone: z
    .string()
    .trim()
    .transform(normalizeNigerianPhone)
    .refine((val) => nigerianPhoneRegex.test(val), {
      message: 'Enter a valid Nigerian phone number (e.g. 08031234567 or +2348031234567).',
    }),
  email: z.string().trim().email('Please enter a valid email address.'),
  preferred_contact: z.enum(['Call', 'WhatsApp', 'Email'], {
    message: 'Select how you would like us to contact you.',
  }),
  budget_range: z.string().trim().optional().default(''),
  timeline: z.string().trim().optional().default(''),
  purpose: z.string().trim().optional().default(''),
  payment_plan: z.string().trim().optional().default(''),
  message: z.string().trim().max(2000, 'Message cannot exceed 2,000 characters.').optional().default(''),
  consent: z.boolean().refine((val) => val === true, {
    message: 'Please accept our NDPA privacy policy to submit your enquiry.',
  }),
  website_url_honeypot: z.string().max(0, 'Spam submission rejected.').optional().default(''),
};

export const viewingLeadSchema = z.object({
  ...baseLeadFields,
  property_id: z.string().min(1, 'Property reference is required.'),
  preferred_date: z
    .string()
    .min(1, 'Please select a preferred inspection date.')
    .refine(isFutureOrTodayDate, 'Inspection date cannot be in the past.'),
  preferred_time: z.string().min(1, 'Please select a preferred time slot.'),
});

export const consultationLeadSchema = z.object({
  ...baseLeadFields,
  service_interest: z.string().min(1, 'Please select the service you are interested in.'),
});

export const sellListingLeadSchema = z.object({
  ...baseLeadFields,
  listing_type: z.enum(['sale', 'rent', 'lease'], {
    message: 'Select whether you are selling or letting.',
  }),
  property_type: z.string().min(1, 'Please specify the property type.'),
  location_text: z.string().trim().min(2, 'Please enter the property location.'),
  asking_price: z.string().trim().min(2, 'Please provide an asking price or rental rate.'),
});

export const contactLeadSchema = z.object({
  ...baseLeadFields,
  message: z
    .string()
    .trim()
    .min(10, 'Please share a brief note (at least 10 characters) so our team can assist you.'),
});

export const propertyFormSchema = z.object({
  title: z.string().trim().min(5, 'Property title must be at least 5 characters.'),
  slug: z
    .string()
    .trim()
    .min(3, 'Slug is required.')
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens.'),
  description: z.string().trim().min(20, 'Description must be at least 20 characters.'),
  listing_type: z.enum(['sale', 'rent', 'lease']),
  category_id: z.string().min(1, 'Select a category.'),
  location_id: z.string().min(1, 'Select a location.'),
  address: z.string().trim().min(5, 'Enter the property address or estate street.'),
  latitude: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : Number(v)),
    z.number().min(-90).max(90).nullable()
  ),
  longitude: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : Number(v)),
    z.number().min(-180).max(180).nullable()
  ),
  price: z.coerce.number().min(0, 'Price must be zero or higher.'),
  price_period: z.enum(['total', 'per_year', 'per_month', 'per_sqm']),
  agency_fee: z.coerce.number().min(0).default(0),
  legal_fee: z.coerce.number().min(0).default(0),
  caution_fee: z.coerce.number().min(0).default(0),
  bedrooms: z.coerce.number().int().min(0).default(0),
  bathrooms: z.coerce.number().int().min(0).default(0),
  toilets: z.coerce.number().int().min(0).default(0),
  size_sqm: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : Number(v)),
    z.number().min(0).nullable()
  ),
  parking_spaces: z.coerce.number().int().min(0).default(0),
  amenities_text: z.string().optional().default(''),
  title_document: z.enum([
    'C of O',
    "Governor's Consent",
    'Deed of Assignment',
    'Registered Survey',
    'Excision',
    'Gazette',
    'Other',
  ]),
  is_verified: z.boolean().default(false),
  verified_at: z.string().nullable().optional(),
  is_featured: z.boolean().default(false),
  status: z.enum(['draft', 'published', 'sold', 'rented', 'archived']),
  video_url: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine((val) => !val || /^https?:\/\/.+/.test(val), 'Enter a valid http(s) video URL.'),
  meta_title: z.string().trim().optional().default(''),
  meta_description: z.string().trim().optional().default(''),
});

export type ViewingLeadInput = z.infer<typeof viewingLeadSchema>;
export type ConsultationLeadInput = z.infer<typeof consultationLeadSchema>;
export type SellListingLeadInput = z.infer<typeof sellListingLeadSchema>;
export type ContactLeadInput = z.infer<typeof contactLeadSchema>;
export type PropertyFormInput = z.infer<typeof propertyFormSchema>;
