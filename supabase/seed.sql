-- seed.sql
-- Seed data for Olat Realtors and Construction

-- Categories (6)
INSERT INTO public.categories (id, name, slug, description, sort_order) VALUES
  ('11111111-1111-4111-8111-111111111101', 'Detached Houses', 'houses', 'Verified detached and semi-detached family homes in gated Nigerian estates.', 1),
  ('11111111-1111-4111-8111-111111111102', 'Apartments & Penthouses', 'apartments', 'Serviced flats, maisonettes, and luxury waterfront apartments.', 2),
  ('11111111-1111-4111-8111-111111111103', 'Commercial Properties', 'commercial', 'Grade-A offices, retail spaces, and corporate hubs.', 3),
  ('11111111-1111-4111-8111-111111111104', 'Land & Development', 'land', 'Titled residential and mixed-use plots with clean survey and C of O.', 4),
  ('11111111-1111-4111-8111-111111111105', 'Terraces & Townhouses', 'terraces', 'Modern multi-level terrace residences ideal for professionals.', 5),
  ('11111111-1111-4111-8111-111111111106', 'Warehouses & Industrial', 'industrial', 'Logistics hubs and commercial storage facilities along key corridors.', 6)
ON CONFLICT (slug) DO NOTHING;

-- Locations (6)
INSERT INTO public.locations (id, name, slug, state, is_active) VALUES
  ('22222222-2222-4222-8222-222222222201', 'Lekki Phase 1', 'lekki', 'Lagos', TRUE),
  ('22222222-2222-4222-8222-222222222202', 'Ikoyi', 'ikoyi', 'Lagos', TRUE),
  ('22222222-2222-4222-8222-222222222203', 'Victoria Island', 'victoria-island', 'Lagos', TRUE),
  ('22222222-2222-4222-8222-222222222204', 'Ikeja GRA', 'ikeja-gra', 'Lagos', TRUE),
  ('22222222-2222-4222-8222-222222222205', 'Abuja – Maitama', 'abuja-maitama', 'FCT Abuja', TRUE),
  ('22222222-2222-4222-8222-222222222206', 'Abuja – Gwarinpa', 'abuja-gwarinpa', 'FCT Abuja', TRUE)
ON CONFLICT (slug) DO NOTHING;

-- Properties (9 verified listings)
INSERT INTO public.properties (
  id, title, slug, reference_code, description, listing_type, category_id, location_id,
  address, latitude, longitude, price, price_period, agency_fee, legal_fee, caution_fee,
  bedrooms, bathrooms, toilets, size_sqm, parking_spaces, amenities, title_document,
  is_verified, verified_at, is_featured, status, cover_image_url, meta_title, meta_description
) VALUES
  (
    '33333333-3333-4333-8333-333333333301',
    '5-Bedroom Contemporary Villa with Pool in Lekki Phase 1',
    '5-bedroom-contemporary-villa-lekki-phase-1',
    'OLT-0001',
    'Set on a quiet, well-paved residential close in Lekki Phase 1, this 5-bedroom detached villa combines generous natural light, a private swimming pool, fitted Bosch kitchen, and full Governor''s Consent verified at the Alausa Land Registry.',
    'sale',
    '11111111-1111-4111-8111-111111111101',
    '22222222-2222-4222-8222-222222222201',
    '14 Admiralty Way Close, Lekki Phase 1, Lagos',
    6.4474, 3.4723,
    420000000, 'total', 0, 0, 0,
    5, 5, 6, 650, 4,
    ARRAY['Private Swimming Pool', 'Fitted Kitchen', '24/7 Estate Security', 'Boys Quarters (2 Rooms)', 'Solar Inverter Pre-wired', 'CCTV Surveillance', 'Borehole & Water Treatment'],
    'Governor''s Consent', TRUE, '2026-10-18', TRUE, 'published',
    '/images/hero-lekki-villa.jpg',
    '5-Bedroom Contemporary Villa in Lekki Phase 1 | Olat Realtors',
    'Verified 5-bedroom detached villa with pool and Governor''s Consent in Lekki Phase 1, Lagos.'
  ),
  (
    '33333333-3333-4333-8333-333333333302',
    '3-Bedroom Waterfront Penthouse in Old Ikoyi',
    '3-bedroom-waterfront-penthouse-old-ikoyi',
    'OLT-0002',
    'An understated waterfront residence overlooking the Ikoyi lagoon corridor. Features expansive wrap-around glass balconies, 24-hour power supply, concierge reception, private jetty access, and transparent annual service administration.',
    'rent',
    '11111111-1111-4111-8111-111111111102',
    '22222222-2222-4222-8222-222222222202',
    '8 Bourdillon Road Extension, Ikoyi, Lagos',
    6.4549, 3.4346,
    38000000, 'per_year', 3800000, 3800000, 2000000,
    3, 3, 4, 340, 2,
    ARRAY['Lagoon View Terrace', '24/7 Uninterrupted Power', 'Concierge Desk', 'Swimming Pool & Gym', 'Elevator Access', '1-Room BQ'],
    'C of O', TRUE, '2026-10-22', TRUE, 'published',
    '/images/ikoyi-penthouse.jpg',
    '3-Bedroom Waterfront Penthouse for Rent in Ikoyi | Olat Realtors',
    'Verified 3-bedroom waterfront penthouse in Old Ikoyi with clear annual package breakdown.'
  ),
  (
    '33333333-3333-4333-8333-333333333303',
    '6-Bedroom Ambassadorial Residence in Maitama, Abuja',
    '6-bedroom-ambassadorial-residence-maitama-abuja',
    'OLT-0003',
    'Built with timeless limestone cladding on a 1,100 sqm corner plot in Maitama District, this executive residence offers double-height reception halls, two staff quarters, and AGIS-verified Certificate of Occupancy.',
    'sale',
    '11111111-1111-4111-8111-111111111101',
    '22222222-2222-4222-8222-222222222205',
    '22 Limpopo Street, Maitama District, Abuja',
    9.0882, 7.4934,
    850000000, 'total', 0, 0, 0,
    6, 6, 8, 1100, 6,
    ARRAY['Double-Height Foyer', '2-Room Staff Quarters', 'Standby Generator House', 'Smart Home Automation', 'Landscaped Courtyard', 'Security Gatehouse'],
    'C of O', TRUE, '2026-10-15', TRUE, 'published',
    '/images/maitama-residence.jpg',
    '6-Bedroom Ambassadorial Residence in Maitama Abuja | Olat Realtors',
    'Verified executive mansion in Maitama Abuja with AGIS Certificate of Occupancy.'
  ),
  (
    '33333333-3333-4333-8333-333333333304',
    'Grade-A Open Plan Office Floor on Adeola Odeku, Victoria Island',
    'grade-a-office-floor-adeola-odeku-victoria-island',
    'OLT-0004',
    'Positioned in Victoria Island''s primary financial corridor, this 480 sqm Grade-A office floor provides raised access flooring, centralized HVAC, dedicated fibre ducting, 8 basement bays, and flexible corporate lease terms.',
    'lease',
    '11111111-1111-4111-8111-111111111103',
    '22222222-2222-4222-8222-222222222203',
    '45 Adeola Odeku Street, Victoria Island, Lagos',
    6.4281, 3.4219,
    185000, 'per_sqm', 0, 0, 0,
    0, 4, 4, 480, 8,
    ARRAY['Centralized HVAC', 'Dual High-Speed Elevators', '24/7 Power & Backup', 'Access Control Turnstiles', 'Fibre Internet Ready', '8 Allocated Parking Bays'],
    'C of O', TRUE, '2026-10-28', TRUE, 'published',
    '/images/vi-commercial-office.jpg',
    'Grade-A Commercial Office Lease in Victoria Island | Olat Realtors',
    '480 sqm Grade-A commercial office space on Adeola Odeku, Victoria Island, Lagos.'
  ),
  (
    '33333333-3333-4333-8333-333333333305',
    '4-Bedroom Serviced Terrace Duplex in Ikeja GRA',
    '4-bedroom-serviced-terrace-duplex-ikeja-gra',
    'OLT-0005',
    'A calm, well-managed 6-unit terrace courtyard in the heart of Ikeja GRA, 12 minutes from Murtala Muhammed International Airport. Ideal for corporate executives and families seeking quiet mainland convenience.',
    'rent',
    '11111111-1111-4111-8111-111111111105',
    '22222222-2222-4222-8222-222222222204',
    '11 Joel Ogunnaike Street, Ikeja GRA, Lagos',
    6.5833, 3.3567,
    16500000, 'per_year', 1650000, 1650000, 1000000,
    4, 4, 5, 290, 2,
    ARRAY['24/7 Uniformed Security', 'Clean Water Treatment', 'Fitted Kitchen', '1-Room BQ', 'Interlocked Compound'],
    'Governor''s Consent', TRUE, '2026-11-01', FALSE, 'published',
    '/images/luxury-living-interior.jpg',
    '4-Bedroom Serviced Terrace Duplex in Ikeja GRA | Olat Realtors',
    'Verified 4-bedroom terrace duplex for rent in Ikeja GRA with transparent fee breakdown.'
  ),
  (
    '33333333-3333-4333-8333-333333333306',
    '1,200 sqm Fenced Commercial & Residential Corner Plot in Lekki',
    '1200-sqm-corner-plot-lekki-corridor',
    'OLT-0006',
    'Dry, sand-filled corner piece inside a serviced estate off Freedom Way, Lekki Phase 1. Complete Registered Survey and Certificate of Occupancy ready for immediate charting verification and construction mobilization.',
    'sale',
    '11111111-1111-4111-8111-111111111104',
    '22222222-2222-4222-8222-222222222201',
    'Plot 19 Freedom Way Corridor, Lekki Phase 1, Lagos',
    6.4412, 3.4810,
    310000000, 'total', 0, 0, 0,
    0, 0, 0, 1200, 0,
    ARRAY['Dry & Sand-filled Land', 'Paved Access Road', 'Perimeter Estate Fence', 'Drainage Network', 'Immediate Allocation'],
    'C of O', TRUE, '2026-10-30', TRUE, 'published',
    '/images/prime-land-estate.jpg',
    '1,200 sqm Titled Corner Plot in Lekki Phase 1 | Olat Realtors',
    'Verified 1,200 sqm corner plot with Certificate of Occupancy in Lekki Phase 1.'
  ),
  (
    '33333333-3333-4333-8333-333333333307',
    '4-Bedroom Newly Built Detached Duplex in Gwarinpa, Abuja',
    '4-bedroom-detached-duplex-gwarinpa-abuja',
    'OLT-0007',
    'Thoughtfully engineered by Olat Construction in a serene cul-de-sac in Gwarinpa. Includes spacious family lounge, walk-in closets, concealed drainage, and verifiable FCDA documentation.',
    'sale',
    '11111111-1111-4111-8111-111111111101',
    '22222222-2222-4222-8222-222222222206',
    '6th Avenue Extension, Gwarinpa Estate, Abuja',
    9.1092, 7.4042,
    185000000, 'total', 0, 0, 0,
    4, 4, 5, 450, 3,
    ARRAY['Fitted Wardrobes', 'Spanish Porcelain Tiles', 'Borehole & Overhead Tank', 'Security Doors', 'Paved Driveway'],
    'Deed of Assignment', TRUE, '2026-10-12', FALSE, 'published',
    '/images/maitama-residence.jpg',
    '4-Bedroom Detached Duplex in Gwarinpa Abuja | Olat Realtors',
    'Verified 4-bedroom newly built duplex in Gwarinpa, Abuja by Olat Realtors.'
  ),
  (
    '33333333-3333-4333-8333-333333333308',
    '2-Bedroom Furnished Executive Apartment in Victoria Island',
    '2-bedroom-executive-apartment-victoria-island',
    'OLT-0008',
    'Move-in ready 2-bedroom apartment off Akin Adesola Street. Designed for corporate assignees and diaspora visitors seeking transparent all-inclusive rental terms and responsive facility management.',
    'rent',
    '11111111-1111-4111-8111-111111111102',
    '22222222-2222-4222-8222-222222222203',
    '18 Akin Adesola Close, Victoria Island, Lagos',
    6.4309, 3.4188,
    18000000, 'per_year', 1800000, 1800000, 1500000,
    2, 2, 3, 175, 2,
    ARRAY['24/7 Power Supply', 'Gym & Rooftop Lounge', 'Dedicated Fibre Internet', 'Elevator', 'Fitted Appliances'],
    'C of O', TRUE, '2026-11-03', FALSE, 'published',
    '/images/luxury-living-interior.jpg',
    '2-Bedroom Executive Apartment in Victoria Island | Olat Realtors',
    'Serviced 2-bedroom apartment for rent in Victoria Island with transparent fees.'
  ),
  (
    '33333333-3333-4333-8333-333333333309',
    '2,400 sqm Serviced Estate Development Land in Lekki Axis',
    '2400-sqm-serviced-development-land-lekki',
    'OLT-0009',
    'Ideal for residential terrace developers or institutional land banking. Verified Gazette & Registered Survey with clear coordinates provided for independent surveyor verification prior to commitment.',
    'sale',
    '11111111-1111-4111-8111-111111111104',
    '22222222-2222-4222-8222-222222222201',
    'Orchid Corridor, Lekki, Lagos',
    6.4368, 3.5352,
    240000000, 'total', 0, 0, 0,
    0, 0, 0, 2400, 0,
    ARRAY['Gazette Title', 'Perimeter Wall', 'Asphalt Access Road', 'Chartable Survey Plan'],
    'Gazette', TRUE, '2026-10-20', FALSE, 'published',
    '/images/prime-land-estate.jpg',
    '2,400 sqm Development Land in Lekki | Olat Realtors',
    'Verified 2,400 sqm development parcel in Lekki with Gazette and survey coordinates.'
  )
ON CONFLICT (slug) DO NOTHING;

SELECT setval('public.property_ref_seq', 9, TRUE);

-- Property Images
INSERT INTO public.property_images (property_id, storage_path, url, alt_text, sort_order) VALUES
  ('33333333-3333-4333-8333-333333333301', 'seed/hero-lekki-villa.jpg', '/images/hero-lekki-villa.jpg', 'Exterior facade of 5-bedroom villa in Lekki Phase 1', 0),
  ('33333333-3333-4333-8333-333333333301', 'seed/luxury-living-interior.jpg', '/images/luxury-living-interior.jpg', 'Spacious marble-floored living room inside Lekki villa', 1),
  ('33333333-3333-4333-8333-333333333302', 'seed/ikoyi-penthouse.jpg', '/images/ikoyi-penthouse.jpg', 'Waterfront balcony view at Ikoyi penthouse building', 0),
  ('33333333-3333-4333-8333-333333333302', 'seed/luxury-living-interior.jpg', '/images/luxury-living-interior.jpg', 'Open-plan living room of Ikoyi waterfront penthouse', 1),
  ('33333333-3333-4333-8333-333333333303', 'seed/maitama-residence.jpg', '/images/maitama-residence.jpg', 'Front elevation of Maitama ambassadorial mansion', 0),
  ('33333333-3333-4333-8333-333333333303', 'seed/luxury-living-interior.jpg', '/images/luxury-living-interior.jpg', 'Reception lounge in Maitama residence', 1),
  ('33333333-3333-4333-8333-333333333304', 'seed/vi-commercial-office.jpg', '/images/vi-commercial-office.jpg', 'Grade-A commercial office tower on Adeola Odeku', 0),
  ('33333333-3333-4333-8333-333333333305', 'seed/luxury-living-interior.jpg', '/images/luxury-living-interior.jpg', 'Living room interior of Ikeja GRA terrace duplex', 0),
  ('33333333-3333-4333-8333-333333333306', 'seed/prime-land-estate.jpg', '/images/prime-land-estate.jpg', 'Aerial view of fenced estate plots in Lekki', 0),
  ('33333333-3333-4333-8333-333333333307', 'seed/maitama-residence.jpg', '/images/maitama-residence.jpg', 'Detached duplex exterior in Gwarinpa Abuja', 0),
  ('33333333-3333-4333-8333-333333333308', 'seed/luxury-living-interior.jpg', '/images/luxury-living-interior.jpg', 'Executive 2-bedroom apartment living area in Victoria Island', 0),
  ('33333333-3333-4333-8333-333333333309', 'seed/prime-land-estate.jpg', '/images/prime-land-estate.jpg', 'Serviced estate development land in Lekki corridor', 0)
ON CONFLICT DO NOTHING;

-- Approved Testimonials (5)
INSERT INTO public.testimonials (client_name, client_role, quote, rating, is_approved, sort_order) VALUES
  ('Engr. Babatunde Adeyemi', 'Diaspora Investor, London & Lagos', 'I purchased a Lekki Phase 1 plot from the UK without flying in once before closing. Olat Realtors shared the survey coordinates upfront so my independent surveyor could chart it at Alausa before any deposit was paid.', 5, TRUE, 1),
  ('Dr. Chidinma Nwosu', 'Consultant Physician, Ikoyi', 'After months of dealing with inflated agency quotes elsewhere, getting a clear breakdown of rent, legal, caution, and service charge on day one was refreshing. We moved into our Ikoyi apartment within ten days.', 5, TRUE, 2),
  ('Tunde & Folake Ogunleye', 'Homeowners, Ikeja GRA', 'Olat Realtors managed both the architectural due diligence and final negotiation on our family home. Their responsiveness on WhatsApp and thorough title verification gave us complete peace of mind.', 5, TRUE, 3),
  ('Ibrahim Danjuma', 'Managing Partner, Zenith Logistics', 'Finding a Grade-A office floor on Adeola Odeku with verified parking allocation and transparent lease terms saved our legal team weeks of back and forth.', 5, TRUE, 4),
  ('Mrs. Funke Balogun', 'Portfolio Landlord, Victoria Island', 'They have managed our four residential units in Victoria Island for three years now—prompt rent remittance, vetted corporate tenants, and quarterly maintenance reports without stress.', 5, TRUE, 5)
ON CONFLICT DO NOTHING;

-- Homepage Content
INSERT INTO public.homepage_content (
  id, hero_title, hero_subtitle, hero_image_url, stats, final_cta_title, final_cta_subtitle
) VALUES (
  1,
  'Find Verified Properties You Can Trust',
  'From title-checked family homes in Lekki and Maitama to Grade-A offices in Victoria Island, Olat Realtors guides every step with transparent pricing and responsive advisory.',
  '/images/hero-lekki-villa.jpg',
  '[
    {"label": "Verified Properties Closed", "value": "340+"},
    {"label": "Client Satisfaction Rate", "value": "98%"},
    {"label": "Years Advisory & Construction", "value": "12+"},
    {"label": "Prime Nigerian Corridors", "value": "6"}
  ]'::jsonb,
  'Ready to make a better property decision?',
  'Speak directly with a senior Olat Realtors advisor for verified options, title due diligence, or a private inspection.'
)
ON CONFLICT (id) DO NOTHING;

-- Site Settings
INSERT INTO public.site_settings (
  id, phone, whatsapp_number, email, address, office_hours, map_embed_query,
  facebook, instagram, linkedin, x, cac_number
) VALUES (
  1,
  '+234 803 555 0194',
  '2348035550194',
  'advisory@olatrealtors.com',
  'Suite 204, Admiralty Plaza, Admiralty Way, Lekki Phase 1, Lagos, Nigeria',
  'Mon – Fri: 8:30 AM – 6:00 PM | Sat: 10:00 AM – 4:00 PM',
  'Admiralty Way, Lekki Phase 1, Lagos, Nigeria',
  'https://facebook.com/olatrealtors',
  'https://instagram.com/olatrealtors',
  'https://linkedin.com/company/olatrealtors',
  'https://x.com/olatrealtors',
  'RC 1849203'
)
ON CONFLICT (id) DO NOTHING;
