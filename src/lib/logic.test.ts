import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateTotalRentalPackage,
  formatNaira,
  formatPropertyPrice,
  slugify,
} from './formatters';
import {
  buildPropertyWhatsAppMessage,
  buildWhatsAppLink,
  normalizeWhatsAppDigits,
} from './whatsapp';
import {
  contactLeadSchema,
  isFutureOrTodayDate,
  normalizeNigerianPhone,
  viewingLeadSchema,
} from './validation';
import {
  filterAndSortProperties,
  parsePropertyFilters,
  serializePropertyFilters,
} from './property-filters';
import {
  MAX_COMPARE_PROPERTIES,
  resolveComparedProperties,
  toggleCompareId,
} from './compare-properties';
import { calculateMortgageRepayment } from './mortgage';
import { buildLocationPriceTrends, formatCompactNaira } from './price-trends';
import { getTourViewpoints, parseSafeEmbedUrl } from './virtual-tour';
import { SEED_CATEGORIES, SEED_LOCATIONS, SEED_PROPERTIES } from './seed-data';

test('formatNaira formats Nigerian Naira with thousand separators', () => {
  assert.equal(formatNaira(85000000), '₦85,000,000');
  assert.equal(formatPropertyPrice(38000000, 'per_year'), '₦38,000,000/year');
  assert.equal(formatPropertyPrice(185000, 'per_sqm'), '₦185,000/sqm');
});

test('calculateTotalRentalPackage sums base rent, agency, legal, and caution fees accurately', () => {
  const pkg = calculateTotalRentalPackage({
    listing_type: 'rent',
    price: 38000000,
    agency_fee: 3800000,
    legal_fee: 3800000,
    caution_fee: 2000000,
  });
  assert.equal(pkg.hasBreakdown, true);
  assert.equal(pkg.totalInitialPackage, 47600000);
});

test('slugify produces clean lowercase URL slugs', () => {
  assert.equal(
    slugify("5-Bedroom Contemporary Villa in Lekki Phase 1!"),
    '5-bedroom-contemporary-villa-in-lekki-phase-1'
  );
});

test('WhatsApp link builder normalizes Nigerian numbers and encodes property message', () => {
  assert.equal(normalizeWhatsAppDigits('0803 555 0194'), '2348035550194');
  const msg = buildPropertyWhatsAppMessage(
    '3-Bedroom Waterfront Penthouse',
    'OLT-0002',
    'https://olatrealtors.com/properties/3-bedroom-waterfront-penthouse-old-ikoyi'
  );
  const link = buildWhatsAppLink('+234 803 555 0194', msg);
  assert.ok(link.startsWith('https://wa.me/2348035550194?text='));
  assert.ok(link.includes('OLT-0002'));
});

test('Nigerian phone validation accepts 080/070/090 and +234 formats and rejects invalid numbers', () => {
  assert.equal(normalizeNigerianPhone('+234 803 123 4567'), '+2348031234567');
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const validViewing = viewingLeadSchema.safeParse({
    property_id: '33333333-3333-4333-8333-333333333301',
    full_name: 'Chidi Okeke',
    phone: '0803 123 4567',
    email: 'chidi@example.com',
    preferred_contact: 'WhatsApp',
    preferred_date: tomorrow,
    preferred_time: '11:00 AM – 1:00 PM',
    consent: true,
    website_url_honeypot: '',
  });
  assert.equal(validViewing.success, true);

  const pastViewing = viewingLeadSchema.safeParse({
    property_id: '33333333-3333-4333-8333-333333333301',
    full_name: 'Chidi Okeke',
    phone: '08031234567',
    email: 'chidi@example.com',
    preferred_contact: 'WhatsApp',
    preferred_date: '2020-01-01',
    preferred_time: '11:00 AM – 1:00 PM',
    consent: true,
    website_url_honeypot: '',
  });
  assert.equal(pastViewing.success, false);
  assert.equal(isFutureOrTodayDate('2020-01-01'), false);

  const honeypotTriggered = contactLeadSchema.safeParse({
    full_name: 'Spam Bot',
    phone: '08031234567',
    email: 'bot@example.com',
    preferred_contact: 'Email',
    message: 'Buy cheap watches now please click link',
    consent: true,
    website_url_honeypot: 'http://spam.example',
  });
  assert.equal(honeypotTriggered.success, false);
});

test('URL filter parsing, serialization, and property filtering work cleanly', () => {
  const enriched = SEED_PROPERTIES.map((p) => ({
    ...p,
    category: SEED_CATEGORIES.find((c) => c.id === p.category_id),
    location: SEED_LOCATIONS.find((l) => l.id === p.location_id),
  }));

  const params = new URLSearchParams('type=sale&location=lekki&bedrooms=4&sort=price_desc');
  const parsed = parsePropertyFilters(params);
  assert.equal(parsed.type, 'sale');
  assert.equal(parsed.location, 'lekki');
  assert.equal(parsed.bedrooms, 4);

  const roundTrip = serializePropertyFilters(parsed);
  assert.equal(roundTrip.get('location'), 'lekki');

  const results = filterAndSortProperties(enriched, parsed);
  assert.equal(results.length, 1);
  assert.equal(results[0].reference_code, 'OLT-0001');
});

test('city-level location (Lagos/Abuja), property type (Villa/Apartment/Commercial/Land), and price range filters work accurately', () => {
  const enriched = SEED_PROPERTIES.map((p) => ({
    ...p,
    category: SEED_CATEGORIES.find((c) => c.id === p.category_id),
    location: SEED_LOCATIONS.find((l) => l.id === p.location_id),
  }));

  const lagosOnly = filterAndSortProperties(enriched, { location: 'lagos' });
  assert.equal(lagosOnly.length, 7);
  assert.ok(lagosOnly.every((p) => p.location?.state === 'Lagos'));

  const abujaOnly = filterAndSortProperties(enriched, { location: 'abuja' });
  assert.equal(abujaOnly.length, 2);
  assert.ok(abujaOnly.every((p) => p.location?.state === 'FCT Abuja'));

  const villas = filterAndSortProperties(enriched, { category: 'villa' });
  assert.equal(villas.length, 3);

  const apartments = filterAndSortProperties(enriched, { category: 'apartments' });
  assert.equal(apartments.length, 2);

  const commercial = filterAndSortProperties(enriched, { category: 'commercial' });
  assert.equal(commercial.length, 1);

  const land = filterAndSortProperties(enriched, { category: 'land' });
  assert.equal(land.length, 2);

  const midRange = filterAndSortProperties(enriched, {
    minPrice: 200000000,
    maxPrice: 500000000,
  });
  assert.equal(midRange.length, 3);
  assert.ok(midRange.every((p) => p.price >= 200000000 && p.price <= 500000000));

  const lagosVillaHigh = filterAndSortProperties(enriched, {
    location: 'lagos',
    category: 'villa',
    minPrice: 300000000,
  });
  assert.equal(lagosVillaHigh.length, 1);
  assert.equal(lagosVillaHigh[0].reference_code, 'OLT-0001');
});

test('property comparison enforces maximum of 3 selections and preserves order', () => {
  const id1 = SEED_PROPERTIES[0].id;
  const id2 = SEED_PROPERTIES[1].id;
  const id3 = SEED_PROPERTIES[2].id;
  const id4 = SEED_PROPERTIES[3].id;

  const s1 = toggleCompareId([], id1);
  assert.equal(s1.status, 'added');
  assert.deepEqual(s1.ids, [id1]);

  const s2 = toggleCompareId(s1.ids, id2);
  const s3 = toggleCompareId(s2.ids, id3);
  assert.equal(s3.ids.length, MAX_COMPARE_PROPERTIES);

  const s4 = toggleCompareId(s3.ids, id4);
  assert.equal(s4.status, 'limit_reached');
  assert.equal(s4.ids.length, 3);
  assert.equal(s4.ids.includes(id4), false);

  const removed = toggleCompareId(s4.ids, id2);
  assert.equal(removed.status, 'removed');
  assert.deepEqual(removed.ids, [id1, id3]);

  const resolved = resolveComparedProperties([id3, 'nonexistent-id', id1], SEED_PROPERTIES);
  assert.equal(resolved.length, 2);
  assert.equal(resolved[0].id, id3);
  assert.equal(resolved[1].id, id1);
});

test('calculateMortgageRepayment computes amortized, zero-interest, and clamped values accurately', () => {
  // Standard amortized mortgage: 100M, 20% down -> 80M loan, 18% p.a. (1.5%/mo), 15 years (180 mos)
  const std = calculateMortgageRepayment({
    propertyPrice: 100_000_000,
    downPaymentPercent: 20,
    annualInterestRate: 18,
    loanTermYears: 15,
  });
  assert.equal(std.downPaymentAmount, 20_000_000);
  assert.equal(std.loanPrincipal, 80_000_000);
  assert.equal(std.totalMonths, 180);
  assert.equal(Math.round(std.monthlyPayment), 1_288_337);
  assert.ok(std.totalInterest > 0);
  assert.equal(std.principalSharePercent + std.interestSharePercent, 100);

  // 0% developer installment plan
  const zeroInterest = calculateMortgageRepayment({
    propertyPrice: 120_000_000,
    downPaymentPercent: 50,
    annualInterestRate: 0,
    loanTermYears: 5,
  });
  assert.equal(zeroInterest.loanPrincipal, 60_000_000);
  assert.equal(zeroInterest.monthlyPayment, 1_000_000);
  assert.equal(zeroInterest.totalInterest, 0);
  assert.equal(zeroInterest.principalSharePercent, 100);

  // Zero price safety
  const zeroPrice = calculateMortgageRepayment({
    propertyPrice: -5000,
    downPaymentPercent: 20,
    annualInterestRate: 15,
    loanTermYears: 10,
  });
  assert.equal(zeroPrice.monthlyPayment, 0);
  assert.equal(zeroPrice.totalRepayment, 0);
});

test('price trends builder produces deterministic corridor points and compact Naira labels', () => {
  assert.equal(formatCompactNaira(420_000_000), '₦420M');
  assert.equal(formatCompactNaira(1_250_000_000), '₦1.25B');
  assert.equal(formatCompactNaira(185_000), '₦185K');

  const enriched = SEED_PROPERTIES.map((p) => ({
    ...p,
    category: SEED_CATEGORIES.find((c) => c.id === p.category_id),
    location: SEED_LOCATIONS.find((l) => l.id === p.location_id),
  }));
  const subject = enriched[0]; // Lekki Phase 1 villa (₦420M)

  const t1 = buildLocationPriceTrends(subject, enriched, 1);
  const t3 = buildLocationPriceTrends(subject, enriched, 3);
  const t5 = buildLocationPriceTrends(subject, enriched, 5);

  assert.equal(t1.points.length, 5);
  assert.equal(t3.points.length, 7);
  assert.equal(t5.points.length, 6);

  assert.equal(t3.points[t3.points.length - 1].propertyTrend, subject.price);
  assert.equal(t3.locationName, 'Lekki Phase 1');
  assert.ok(t3.comparableCount >= 2);
  assert.ok(t5.totalGrowthPercent > t3.totalGrowthPercent);
  assert.ok(t3.totalGrowthPercent > t1.totalGrowthPercent);
  assert.equal(t3.pricePerSqm, Math.round(subject.price / (subject.size_sqm || 1)));
});

test('virtual tour helpers validate safe HTTPS embed URLs and return category-appropriate viewpoints', () => {
  assert.equal(
    parseSafeEmbedUrl('https://my.matterport.com/show/?m=SxQL3iGyoDo'),
    'https://my.matterport.com/show/?m=SxQL3iGyoDo'
  );
  assert.equal(
    parseSafeEmbedUrl('https://www.youtube.com/watch?v=abc123XYZ'),
    'https://www.youtube.com/embed/abc123XYZ'
  );
  assert.equal(
    parseSafeEmbedUrl('https://youtu.be/xyz987'),
    'https://www.youtube.com/embed/xyz987'
  );
  assert.equal(parseSafeEmbedUrl('javascript:alert(1)'), null);
  assert.equal(parseSafeEmbedUrl('http://insecure.example.com/tour'), null);
  assert.equal(parseSafeEmbedUrl('not-a-valid-url'), null);
  assert.equal(parseSafeEmbedUrl('   '), null);

  const landViewpoints = getTourViewpoints({
    title: '1,200 sqm Mixed-Use Plot in Guzape',
    category: { id: 'c1', name: 'Land', slug: 'land', description: '', sort_order: 1 },
  });
  assert.equal(landViewpoints[0].id, 'aerial');

  const commercialViewpoints = getTourViewpoints({
    title: 'Grade-A Office Wing in Victoria Island',
    category: { id: 'c2', name: 'Commercial', slug: 'commercial', description: '', sort_order: 2 },
  });
  assert.equal(commercialViewpoints[0].id, 'lobby');

  const residentialViewpoints = getTourViewpoints({
    title: '5-Bedroom Contemporary Villa in Lekki Phase 1',
    category: { id: 'c3', name: 'Houses', slug: 'houses', description: '', sort_order: 3 },
  });
  assert.equal(residentialViewpoints.length, 4);
  assert.equal(residentialViewpoints[0].id, 'exterior');
});




