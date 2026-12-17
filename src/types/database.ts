export type UserRole = 'admin' | 'editor';

export type ListingType = 'sale' | 'rent' | 'lease';

export type PricePeriod = 'total' | 'per_year' | 'per_month' | 'per_sqm';

export type TitleDocument =
  | 'C of O'
  | "Governor's Consent"
  | 'Deed of Assignment'
  | 'Registered Survey'
  | 'Excision'
  | 'Gazette'
  | 'Other';

export type PropertyStatus = 'draft' | 'published' | 'sold' | 'rented' | 'archived';

export type LeadType = 'viewing' | 'consultation' | 'listing' | 'contact';

export type PreferredContact = 'Call' | 'WhatsApp' | 'Email';

export type LeadStatus =
  | 'new'
  | 'contacted'
  | 'viewing_scheduled'
  | 'negotiating'
  | 'closed_won'
  | 'closed_lost';

export interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface LocationItem {
  id: string;
  name: string;
  slug: string;
  state: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface PropertyImage {
  id: string;
  property_id: string;
  storage_path: string;
  url: string;
  alt_text: string;
  sort_order: number;
}

export interface Property {
  id: string;
  title: string;
  slug: string;
  reference_code: string;
  description: string;
  listing_type: ListingType;
  category_id: string;
  location_id: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  price: number;
  price_period: PricePeriod;
  agency_fee: number;
  legal_fee: number;
  caution_fee: number;
  bedrooms: number;
  bathrooms: number;
  toilets: number;
  size_sqm: number | null;
  parking_spaces: number;
  amenities: string[];
  title_document: TitleDocument;
  is_verified: boolean;
  verified_at: string | null;
  is_featured: boolean;
  status: PropertyStatus;
  video_url: string | null;
  meta_title: string | null;
  meta_description: string | null;
  cover_image_url: string | null;
  created_at: string;
  updated_at: string;
  category?: Category;
  location?: LocationItem;
  images?: PropertyImage[];
}

export interface Lead {
  id: string;
  type: LeadType;
  property_id: string | null;
  property_title?: string | null;
  property_ref?: string | null;
  full_name: string;
  phone: string;
  email: string;
  preferred_contact: PreferredContact;
  budget_range: string | null;
  timeline: string | null;
  purpose: string | null;
  payment_plan: string | null;
  service_interest: string | null;
  preferred_date: string | null;
  preferred_time: string | null;
  message: string;
  source_page: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  status: LeadStatus;
  admin_notes: string;
  created_at: string;
  updated_at: string;
}

export interface Testimonial {
  id: string;
  client_name: string;
  client_role: string;
  quote: string;
  rating: number;
  photo_url: string | null;
  is_approved: boolean;
  sort_order: number;
}

export interface HomepageStat {
  label: string;
  value: string;
}

export interface HomepageContent {
  id: number;
  hero_title: string;
  hero_subtitle: string;
  hero_image_url: string;
  stats: HomepageStat[];
  final_cta_title: string;
  final_cta_subtitle: string;
}

export interface SiteSettings {
  id: number;
  phone: string;
  whatsapp_number: string;
  email: string;
  address: string;
  office_hours: string;
  map_embed_query: string;
  facebook: string;
  instagram: string;
  linkedin: string;
  x: string;
  cac_number: string;
}

export type PropertySortOption = 'newest' | 'price_asc' | 'price_desc';

export interface PropertyFilters {
  type?: ListingType | '';
  category?: string;
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  bathrooms?: number;
  titleDocument?: TitleDocument | '';
  q?: string;
  sort?: PropertySortOption;
  page?: number;
}
