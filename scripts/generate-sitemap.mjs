import fs from 'node:fs';
import path from 'node:path';

const SITE_URL = (process.env.VITE_SITE_URL || 'https://olatrealtors.com').replace(/\/$/, '');
const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY;

const STATIC_ROUTES = [
  '/',
  '/properties',
  '/buy',
  '/rent',
  '/commercial',
  '/land',
  '/sell',
  '/services',
  '/property-management',
  '/investment-advisory',
  '/about',
  '/testimonials',
  '/contact',
  '/book-consultation',
  '/privacy-policy',
  '/terms',
];

const FALLBACK_PROPERTY_SLUGS = [
  '5-bedroom-contemporary-villa-lekki-phase-1',
  '3-bedroom-waterfront-penthouse-old-ikoyi',
  '6-bedroom-ambassadorial-residence-maitama-abuja',
  'grade-a-office-floor-adeola-odeku-victoria-island',
  '4-bedroom-serviced-terrace-duplex-ikeja-gra',
  '1200-sqm-corner-plot-lekki-corridor',
  '4-bedroom-detached-duplex-gwarinpa-abuja',
  '2-bedroom-executive-apartment-victoria-island',
  '2400-sqm-serviced-development-land-lekki',
];

async function getPublishedSlugs() {
  if (
    !SUPABASE_URL ||
    !SUPABASE_ANON_KEY ||
    SUPABASE_URL.includes('your-project-ref')
  ) {
    return FALLBACK_PROPERTY_SLUGS;
  }

  try {
    const endpoint = `${SUPABASE_URL.replace(/\/$/, '')}/rest/v1/properties?select=slug&status=eq.published`;
    const res = await fetch(endpoint, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      },
    });
    if (!res.ok) return FALLBACK_PROPERTY_SLUGS;
    const rows = await res.json();
    if (!Array.isArray(rows) || rows.length === 0) return FALLBACK_PROPERTY_SLUGS;
    return rows.map((r) => r.slug).filter(Boolean);
  } catch {
    return FALLBACK_PROPERTY_SLUGS;
  }
}

async function run() {
  const slugs = await getPublishedSlugs();
  const urls = [
    ...STATIC_ROUTES.map((route) => ({ loc: `${SITE_URL}${route}`, priority: route === '/' ? '1.0' : '0.8' })),
    ...slugs.map((slug) => ({ loc: `${SITE_URL}/properties/${slug}`, priority: '0.9' })),
  ];

  const today = new Date().toISOString().split('T')[0];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${today}</lastmod>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

  const outPath = path.resolve(process.cwd(), 'public', 'sitemap.xml');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, xml, 'utf8');
  console.log(`Generated sitemap.xml with ${urls.length} URLs.`);
}

run();
