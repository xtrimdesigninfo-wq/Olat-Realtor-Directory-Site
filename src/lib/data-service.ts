import type {
  Category,
  HomepageContent,
  Lead,
  LeadStatus,
  LocationItem,
  Profile,
  Property,
  PropertyImage,
  SiteSettings,
  Testimonial,
} from '../types/database';
import { compressImageToWebp } from './image-compression';
import {
  SEED_CATEGORIES,
  SEED_HOMEPAGE_CONTENT,
  SEED_LEADS,
  SEED_LOCATIONS,
  SEED_PROPERTIES,
  SEED_SITE_SETTINGS,
  SEED_TESTIMONIALS,
} from './seed-data';
import { isSupabaseConfigured, supabase } from './supabase';

const STORE_KEY = 'olat_realtors_local_db_v1';
const AUTH_KEY = 'olat_realtors_preview_admin';

interface LocalDbState {
  categories: Category[];
  locations: LocationItem[];
  properties: Property[];
  leads: Lead[];
  testimonials: Testimonial[];
  homepage: HomepageContent;
  settings: SiteSettings;
  refCounter: number;
}

function getInitialDb(): LocalDbState {
  return {
    categories: structuredClone(SEED_CATEGORIES),
    locations: structuredClone(SEED_LOCATIONS),
    properties: structuredClone(SEED_PROPERTIES),
    leads: structuredClone(SEED_LEADS),
    testimonials: structuredClone(SEED_TESTIMONIALS),
    homepage: structuredClone(SEED_HOMEPAGE_CONTENT),
    settings: structuredClone(SEED_SITE_SETTINGS),
    refCounter: 9,
  };
}

function loadLocalDb(): LocalDbState {
  if (typeof window === 'undefined') return getInitialDb();
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) {
      const initial = getInitialDb();
      localStorage.setItem(STORE_KEY, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw) as LocalDbState;
  } catch {
    return getInitialDb();
  }
}

function saveLocalDb(db: LocalDbState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(db));
  } catch {
    // Handle quota errors cleanly
  }
}

function enrichProperty(
  prop: Property,
  categories: Category[],
  locations: LocationItem[]
): Property {
  return {
    ...prop,
    category: categories.find((c) => c.id === prop.category_id),
    location: locations.find((l) => l.id === prop.location_id),
    images: (prop.images || []).slice().sort((a, b) => a.sort_order - b.sort_order),
  };
}

// ---------- PUBLIC READS ----------

export async function fetchCategories(): Promise<Category[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('sort_order', { ascending: true });
    if (error) throw error;
    return (data || []) as Category[];
  }
  const db = loadLocalDb();
  return db.categories.slice().sort((a, b) => a.sort_order - b.sort_order);
}

export async function fetchLocations(includeInactive = false): Promise<LocationItem[]> {
  if (isSupabaseConfigured && supabase) {
    let query = supabase.from('locations').select('*').order('name', { ascending: true });
    if (!includeInactive) {
      query = query.eq('is_active', true);
    }
    const { data, error } = await query;
    if (error) throw error;
    return (data || []) as LocationItem[];
  }
  const db = loadLocalDb();
  return db.locations
    .filter((loc) => includeInactive || loc.is_active)
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function fetchProperties(includeNonPublished = false): Promise<Property[]> {
  if (isSupabaseConfigured && supabase) {
    let query = supabase
      .from('properties')
      .select('*, category:categories(*), location:locations(*), images:property_images(*)')
      .order('created_at', { ascending: false });

    if (!includeNonPublished) {
      query = query.eq('status', 'published');
    }

    const { data, error } = await query;
    if (error) throw error;
    return ((data || []) as Property[]).map((p) => ({
      ...p,
      images: (p.images || []).slice().sort((a, b) => a.sort_order - b.sort_order),
    }));
  }

  const db = loadLocalDb();
  return db.properties
    .filter((p) => includeNonPublished || p.status === 'published')
    .map((p) => enrichProperty(p, db.categories, db.locations));
}

export async function fetchPropertyBySlug(slug: string): Promise<Property | null> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('properties')
      .select('*, category:categories(*), location:locations(*), images:property_images(*)')
      .eq('slug', slug)
      .eq('status', 'published')
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    const prop = data as Property;
    return {
      ...prop,
      images: (prop.images || []).slice().sort((a, b) => a.sort_order - b.sort_order),
    };
  }

  const db = loadLocalDb();
  const found = db.properties.find((p) => p.slug === slug && p.status === 'published');
  return found ? enrichProperty(found, db.categories, db.locations) : null;
}

export async function fetchPropertyById(id: string): Promise<Property | null> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('properties')
      .select('*, category:categories(*), location:locations(*), images:property_images(*)')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data as Property | null;
  }
  const db = loadLocalDb();
  const found = db.properties.find((p) => p.id === id);
  return found ? enrichProperty(found, db.categories, db.locations) : null;
}

export async function fetchTestimonials(approvedOnly = true): Promise<Testimonial[]> {
  if (isSupabaseConfigured && supabase) {
    let query = supabase
      .from('testimonials')
      .select('*')
      .order('sort_order', { ascending: true });
    if (approvedOnly) query = query.eq('is_approved', true);
    const { data, error } = await query;
    if (error) throw error;
    return (data || []) as Testimonial[];
  }
  const db = loadLocalDb();
  return db.testimonials
    .filter((t) => !approvedOnly || t.is_approved)
    .sort((a, b) => a.sort_order - b.sort_order);
}

export async function fetchHomepageContent(): Promise<HomepageContent> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('homepage_content')
      .select('*')
      .eq('id', 1)
      .maybeSingle();
    if (error) throw error;
    if (data) return data as HomepageContent;
  }
  return loadLocalDb().homepage;
}

export async function fetchSiteSettings(): Promise<SiteSettings> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('site_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle();
    if (error) throw error;
    if (data) return data as SiteSettings;
  }
  return loadLocalDb().settings;
}

// ---------- LEAD SUBMISSIONS ----------

export interface CreateLeadPayload {
  type: Lead['type'];
  property_id?: string | null;
  property_title?: string | null;
  property_ref?: string | null;
  full_name: string;
  phone: string;
  email: string;
  preferred_contact: Lead['preferred_contact'];
  budget_range?: string | null;
  timeline?: string | null;
  purpose?: string | null;
  payment_plan?: string | null;
  service_interest?: string | null;
  preferred_date?: string | null;
  preferred_time?: string | null;
  message?: string;
  source_page?: string | null;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
}

export async function submitLead(payload: CreateLeadPayload): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('leads').insert({
      type: payload.type,
      property_id: payload.property_id || null,
      full_name: payload.full_name,
      phone: payload.phone,
      email: payload.email,
      preferred_contact: payload.preferred_contact,
      budget_range: payload.budget_range || null,
      timeline: payload.timeline || null,
      purpose: payload.purpose || null,
      payment_plan: payload.payment_plan || null,
      service_interest: payload.service_interest || null,
      preferred_date: payload.preferred_date || null,
      preferred_time: payload.preferred_time || null,
      message: payload.message || '',
      source_page: payload.source_page || null,
      utm_source: payload.utm_source || null,
      utm_medium: payload.utm_medium || null,
      utm_campaign: payload.utm_campaign || null,
      status: 'new',
    });
    if (error) {
      throw new Error(error.message || 'Could not submit your enquiry. Please try again.');
    }
    return;
  }

  const db = loadLocalDb();
  const oneHourAgo = Date.now() - 3600 * 1000;
  const recentMatches = db.leads.filter(
    (l) =>
      (l.email.toLowerCase() === payload.email.toLowerCase() || l.phone === payload.phone) &&
      new Date(l.created_at).getTime() >= oneHourAgo
  );
  if (recentMatches.length >= 5) {
    throw new Error(
      'Too many enquiries submitted recently. Please wait an hour or reach us directly on WhatsApp.'
    );
  }

  const now = new Date().toISOString();
  const newLead: Lead = {
    id: crypto.randomUUID(),
    type: payload.type,
    property_id: payload.property_id || null,
    property_title: payload.property_title || null,
    property_ref: payload.property_ref || null,
    full_name: payload.full_name,
    phone: payload.phone,
    email: payload.email,
    preferred_contact: payload.preferred_contact,
    budget_range: payload.budget_range || null,
    timeline: payload.timeline || null,
    purpose: payload.purpose || null,
    payment_plan: payload.payment_plan || null,
    service_interest: payload.service_interest || null,
    preferred_date: payload.preferred_date || null,
    preferred_time: payload.preferred_time || null,
    message: payload.message || '',
    source_page: payload.source_page || null,
    utm_source: payload.utm_source || null,
    utm_medium: payload.utm_medium || null,
    utm_campaign: payload.utm_campaign || null,
    status: 'new',
    admin_notes: '',
    created_at: now,
    updated_at: now,
  };
  db.leads.unshift(newLead);
  saveLocalDb(db);
}

// ---------- ADMIN AUTH ----------

export interface AdminSession {
  userId: string;
  email: string;
  profile: Profile;
}

export async function getAdminSession(): Promise<AdminSession | null> {
  if (isSupabaseConfigured && supabase) {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session?.user) return null;

    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .maybeSingle();

    if (error || !profile || !['admin', 'editor'].includes(profile.role)) {
      return null;
    }

    return {
      userId: session.user.id,
      email: session.user.email || '',
      profile: profile as Profile,
    };
  }

  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AdminSession & { expiresAt: number };
    if (Date.now() > parsed.expiresAt) {
      localStorage.removeItem(AUTH_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function signInAdmin(email: string, password: string): Promise<AdminSession> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      throw new Error(error?.message || 'Invalid email or password.');
    }
    const { data: profile, error: profileErr } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .maybeSingle();

    if (profileErr || !profile || !['admin', 'editor'].includes(profile.role)) {
      await supabase.auth.signOut();
      throw new Error('This account does not have admin or editor permissions.');
    }
    return {
      userId: data.user.id,
      email: data.user.email || email,
      profile: profile as Profile,
    };
  }

  // Local preview mode auth check
  if (
    email.trim().toLowerCase() === 'admin@olatrealtors.com' &&
    password === 'OlatAdmin2026!'
  ) {
    const session: AdminSession & { expiresAt: number } = {
      userId: 'preview-admin-1',
      email: 'admin@olatrealtors.com',
      profile: {
        id: 'preview-admin-1',
        full_name: 'Tunde Olatunji (Principal Admin)',
        role: 'admin',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      expiresAt: Date.now() + 8 * 3600 * 1000,
    };
    localStorage.setItem(AUTH_KEY, JSON.stringify(session));
    return session;
  }

  throw new Error('Invalid credentials. Use the preview admin credentials shown below.');
}

export async function signOutAdmin(): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    await supabase.auth.signOut();
    return;
  }
  if (typeof window !== 'undefined') {
    localStorage.removeItem(AUTH_KEY);
  }
}

// ---------- ADMIN CRUD ----------

export async function uploadPropertyImage(
  file: File,
  propertySlug: string
): Promise<{ storage_path: string; url: string }> {
  const compressed = await compressImageToWebp(file);

  if (isSupabaseConfigured && supabase) {
    const storagePath = `properties/${propertySlug}/${compressed.fileName}`;
    const { error } = await supabase.storage
      .from('property-images')
      .upload(storagePath, compressed.blob, {
        contentType: 'image/webp',
        upsert: false,
      });
    if (error) throw error;
    const { data } = supabase.storage.from('property-images').getPublicUrl(storagePath);
    return { storage_path: storagePath, url: data.publicUrl };
  }

  return {
    storage_path: `local/${propertySlug}/${compressed.fileName}`,
    url: compressed.dataUrl,
  };
}

export interface SavePropertyPayload {
  id?: string;
  title: string;
  slug: string;
  description: string;
  listing_type: Property['listing_type'];
  category_id: string;
  location_id: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  price: number;
  price_period: Property['price_period'];
  agency_fee: number;
  legal_fee: number;
  caution_fee: number;
  bedrooms: number;
  bathrooms: number;
  toilets: number;
  size_sqm: number | null;
  parking_spaces: number;
  amenities: string[];
  title_document: Property['title_document'];
  is_verified: boolean;
  verified_at: string | null;
  is_featured: boolean;
  status: Property['status'];
  video_url: string | null;
  meta_title: string | null;
  meta_description: string | null;
  images: Array<{
    id?: string;
    storage_path: string;
    url: string;
    alt_text: string;
    sort_order: number;
  }>;
}

export async function saveProperty(payload: SavePropertyPayload): Promise<Property> {
  const coverImageUrl = payload.images[0]?.url || null;

  if (isSupabaseConfigured && supabase) {
    const record = {
      title: payload.title,
      slug: payload.slug,
      description: payload.description,
      listing_type: payload.listing_type,
      category_id: payload.category_id,
      location_id: payload.location_id,
      address: payload.address,
      latitude: payload.latitude,
      longitude: payload.longitude,
      price: payload.price,
      price_period: payload.price_period,
      agency_fee: payload.agency_fee,
      legal_fee: payload.legal_fee,
      caution_fee: payload.caution_fee,
      bedrooms: payload.bedrooms,
      bathrooms: payload.bathrooms,
      toilets: payload.toilets,
      size_sqm: payload.size_sqm,
      parking_spaces: payload.parking_spaces,
      amenities: payload.amenities,
      title_document: payload.title_document,
      is_verified: payload.is_verified,
      verified_at: payload.verified_at || null,
      is_featured: payload.is_featured,
      status: payload.status,
      video_url: payload.video_url || null,
      meta_title: payload.meta_title || null,
      meta_description: payload.meta_description || null,
      cover_image_url: coverImageUrl,
    };

    let propertyId = payload.id;
    if (propertyId) {
      const { error } = await supabase.from('properties').update(record).eq('id', propertyId);
      if (error) throw error;
      await supabase.from('property_images').delete().eq('property_id', propertyId);
    } else {
      const { data, error } = await supabase
        .from('properties')
        .insert(record)
        .select('id')
        .single();
      if (error || !data) throw error || new Error('Insert failed');
      propertyId = data.id as string;
    }

    if (payload.images.length > 0) {
      const { error: imgErr } = await supabase.from('property_images').insert(
        payload.images.map((img, idx) => ({
          property_id: propertyId,
          storage_path: img.storage_path,
          url: img.url,
          alt_text: img.alt_text,
          sort_order: idx,
        }))
      );
      if (imgErr) throw imgErr;
    }

    const saved = await fetchPropertyById(propertyId);
    if (!saved) throw new Error('Unable to reload saved property.');
    return saved;
  }

  const db = loadLocalDb();
  const duplicateSlug = db.properties.find(
    (p) => p.slug === payload.slug && p.id !== payload.id
  );
  if (duplicateSlug) {
    throw new Error(`Slug "${payload.slug}" is already used by another property.`);
  }

  const now = new Date().toISOString();
  if (payload.id) {
    const idx = db.properties.findIndex((p) => p.id === payload.id);
    if (idx === -1) throw new Error('Property not found.');
    const existing = db.properties[idx];
    const updated: Property = {
      ...existing,
      ...payload,
      id: existing.id,
      reference_code: existing.reference_code,
      cover_image_url: coverImageUrl,
      updated_at: now,
      images: payload.images.map((img, i) => ({
        id: img.id || crypto.randomUUID(),
        property_id: existing.id,
        storage_path: img.storage_path,
        url: img.url,
        alt_text: img.alt_text,
        sort_order: i,
      })),
    };
    db.properties[idx] = updated;
    saveLocalDb(db);
    return enrichProperty(updated, db.categories, db.locations);
  }

  db.refCounter += 1;
  const newId = crypto.randomUUID();
  const refCode = `OLT-${String(db.refCounter).padStart(4, '0')}`;
  const created: Property = {
    id: newId,
    reference_code: refCode,
    title: payload.title,
    slug: payload.slug,
    description: payload.description,
    listing_type: payload.listing_type,
    category_id: payload.category_id,
    location_id: payload.location_id,
    address: payload.address,
    latitude: payload.latitude,
    longitude: payload.longitude,
    price: payload.price,
    price_period: payload.price_period,
    agency_fee: payload.agency_fee,
    legal_fee: payload.legal_fee,
    caution_fee: payload.caution_fee,
    bedrooms: payload.bedrooms,
    bathrooms: payload.bathrooms,
    toilets: payload.toilets,
    size_sqm: payload.size_sqm,
    parking_spaces: payload.parking_spaces,
    amenities: payload.amenities,
    title_document: payload.title_document,
    is_verified: payload.is_verified,
    verified_at: payload.verified_at,
    is_featured: payload.is_featured,
    status: payload.status,
    video_url: payload.video_url,
    meta_title: payload.meta_title,
    meta_description: payload.meta_description,
    cover_image_url: coverImageUrl,
    created_at: now,
    updated_at: now,
    images: payload.images.map((img, i) => ({
      id: img.id || crypto.randomUUID(),
      property_id: newId,
      storage_path: img.storage_path,
      url: img.url,
      alt_text: img.alt_text,
      sort_order: i,
    })),
  };
  db.properties.unshift(created);
  saveLocalDb(db);
  return enrichProperty(created, db.categories, db.locations);
}

export async function updatePropertyQuickFields(
  id: string,
  patch: Partial<Pick<Property, 'is_featured' | 'status'>>
): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('properties').update(patch).eq('id', id);
    if (error) throw error;
    return;
  }
  const db = loadLocalDb();
  const idx = db.properties.findIndex((p) => p.id === id);
  if (idx !== -1) {
    db.properties[idx] = {
      ...db.properties[idx],
      ...patch,
      updated_at: new Date().toISOString(),
    };
    saveLocalDb(db);
  }
}

export async function duplicateProperty(id: string): Promise<Property> {
  const source = await fetchPropertyById(id);
  if (!source) throw new Error('Property not found.');
  const suffix = Date.now().toString().slice(-4);
  return saveProperty({
    title: `${source.title} (Copy)`,
    slug: `${source.slug}-copy-${suffix}`,
    description: source.description,
    listing_type: source.listing_type,
    category_id: source.category_id,
    location_id: source.location_id,
    address: source.address,
    latitude: source.latitude,
    longitude: source.longitude,
    price: source.price,
    price_period: source.price_period,
    agency_fee: source.agency_fee,
    legal_fee: source.legal_fee,
    caution_fee: source.caution_fee,
    bedrooms: source.bedrooms,
    bathrooms: source.bathrooms,
    toilets: source.toilets,
    size_sqm: source.size_sqm,
    parking_spaces: source.parking_spaces,
    amenities: source.amenities,
    title_document: source.title_document,
    is_verified: source.is_verified,
    verified_at: source.verified_at,
    is_featured: false,
    status: 'draft',
    video_url: source.video_url,
    meta_title: source.meta_title,
    meta_description: source.meta_description,
    images: (source.images || []).map((img, i) => ({
      storage_path: img.storage_path,
      url: img.url,
      alt_text: img.alt_text,
      sort_order: i,
    })),
  });
}

// ---------- LEADS ADMIN ----------

export async function fetchLeads(): Promise<Lead[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('leads')
      .select('*, property:properties(title, reference_code)')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return ((data || []) as Array<Lead & { property?: { title: string; reference_code: string } | null }>).map(
      (row) => ({
        ...row,
        property_title: row.property?.title || null,
        property_ref: row.property?.reference_code || null,
      })
    );
  }
  return loadLocalDb().leads;
}

export async function updateLeadAdmin(
  id: string,
  patch: { status: LeadStatus; admin_notes: string }
): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('leads').update(patch).eq('id', id);
    if (error) throw error;
    return;
  }
  const db = loadLocalDb();
  const idx = db.leads.findIndex((l) => l.id === id);
  if (idx !== -1) {
    db.leads[idx] = {
      ...db.leads[idx],
      ...patch,
      updated_at: new Date().toISOString(),
    };
    saveLocalDb(db);
  }
}

// ---------- CATEGORIES & LOCATIONS ADMIN ----------

export async function saveCategory(cat: Omit<Category, 'id'> & { id?: string }): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    if (cat.id) {
      const { error } = await supabase.from('categories').update(cat).eq('id', cat.id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from('categories').insert(cat);
      if (error) throw error;
    }
    return;
  }
  const db = loadLocalDb();
  if (cat.id) {
    const idx = db.categories.findIndex((c) => c.id === cat.id);
    if (idx !== -1) db.categories[idx] = { ...db.categories[idx], ...cat };
  } else {
    db.categories.push({ ...cat, id: crypto.randomUUID() });
  }
  saveLocalDb(db);
}

export async function deleteCategory(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) throw error;
    return;
  }
  const db = loadLocalDb();
  if (db.properties.some((p) => p.category_id === id)) {
    throw new Error('Cannot delete a category assigned to existing properties.');
  }
  db.categories = db.categories.filter((c) => c.id !== id);
  saveLocalDb(db);
}

export async function saveLocation(
  loc: Omit<LocationItem, 'id'> & { id?: string }
): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    if (loc.id) {
      const { error } = await supabase.from('locations').update(loc).eq('id', loc.id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from('locations').insert(loc);
      if (error) throw error;
    }
    return;
  }
  const db = loadLocalDb();
  if (loc.id) {
    const idx = db.locations.findIndex((l) => l.id === loc.id);
    if (idx !== -1) db.locations[idx] = { ...db.locations[idx], ...loc };
  } else {
    db.locations.push({ ...loc, id: crypto.randomUUID() });
  }
  saveLocalDb(db);
}

export async function deleteLocation(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('locations').delete().eq('id', id);
    if (error) throw error;
    return;
  }
  const db = loadLocalDb();
  if (db.properties.some((p) => p.location_id === id)) {
    throw new Error('Cannot delete a location assigned to existing properties.');
  }
  db.locations = db.locations.filter((l) => l.id !== id);
  saveLocalDb(db);
}

// ---------- TESTIMONIALS ADMIN ----------

export async function saveTestimonial(
  item: Omit<Testimonial, 'id'> & { id?: string }
): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    if (item.id) {
      const { error } = await supabase.from('testimonials').update(item).eq('id', item.id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from('testimonials').insert(item);
      if (error) throw error;
    }
    return;
  }
  const db = loadLocalDb();
  if (item.id) {
    const idx = db.testimonials.findIndex((t) => t.id === item.id);
    if (idx !== -1) db.testimonials[idx] = { ...db.testimonials[idx], ...item };
  } else {
    db.testimonials.push({ ...item, id: crypto.randomUUID() });
  }
  saveLocalDb(db);
}

export async function deleteTestimonial(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('testimonials').delete().eq('id', id);
    if (error) throw error;
    return;
  }
  const db = loadLocalDb();
  db.testimonials = db.testimonials.filter((t) => t.id !== id);
  saveLocalDb(db);
}

// ---------- HOMEPAGE & SITE SETTINGS ADMIN ----------

export async function saveHomepageContent(content: HomepageContent): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from('homepage_content')
      .upsert({ ...content, id: 1 });
    if (error) throw error;
    return;
  }
  const db = loadLocalDb();
  db.homepage = { ...content, id: 1 };
  saveLocalDb(db);
}

export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from('site_settings')
      .upsert({ ...settings, id: 1 });
    if (error) throw error;
    return;
  }
  const db = loadLocalDb();
  db.settings = { ...settings, id: 1 };
  saveLocalDb(db);
}
