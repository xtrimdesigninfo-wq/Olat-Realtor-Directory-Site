# Olat Realtors and Construction

**Positioning:** *The Trusted Real Estate Partner for Better Property Decisions.*

Production-ready React + TypeScript + Tailwind CSS + Supabase web platform for verified Nigerian residential, commercial, and land brokerage, property management, and investment advisory.

---

## 1. Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your values:
   ```bash
   cp .env.example .env
   ```
3. Start the development server on port 3000:
   ```bash
   npm run dev
   ```
4. Run unit tests:
   ```bash
   npx --yes tsx --test src/lib/logic.test.ts
   ```
5. Build for production (automatically regenerates `public/sitemap.xml`):
   ```bash
   npm run build
   ```

> **Preview Mode Fallback:** When `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are not configured, the application runs with a deterministic `localStorage`-backed database seeded with 9 Nigerian properties, 6 categories, 6 locations, and 5 testimonials so you can test all public pages, lead forms, and admin CRUD immediately.

---

## 2. Supabase Setup (Database, RLS & Storage)

1. Create a new project in [Supabase](https://supabase.com).
2. Open the **SQL Editor** in your Supabase Dashboard and execute the files in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_and_storage.sql`
   - `supabase/seed.sql`
3. Verify under **Storage** that the `property-images` bucket exists with public read enabled, 5MB file limit, and `image/jpeg`, `image/png`, `image/webp` mime restrictions.
4. Copy your **Project URL** and **anon public key** from **Project Settings -> API** into `.env`:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - Never expose `service_role` in frontend code or `.env`.

### Optional: Email Alerts on New Leads
1. Deploy the Edge Function:
   ```bash
   supabase functions deploy notify-new-lead
   ```
2. Set secrets in Supabase:
   ```bash
   supabase secrets set RESEND_API_KEY="re_your_key" AGENCY_ALERT_EMAIL="advisory@olatrealtors.com"
   ```
3. In **Database -> Webhooks**, create an `INSERT` webhook on `public.leads` pointing to `notify-new-lead`. If `RESEND_API_KEY` is omitted, the function skips gracefully.

---

## 3. Creating the First Admin User

There is **no public admin sign-up route** by design. Provision staff accounts strictly from Supabase:

1. Open **Authentication -> Users -> Add User** in your Supabase Dashboard and create the user with email & password (e.g., `admin@olatrealtors.com`).
2. Copy the new user's **UUID** (`id`).
3. Run the following SQL in the **SQL Editor**:
   ```sql
   INSERT INTO public.profiles (id, full_name, role)
   VALUES ('<PASTE-USER-UUID-HERE>', 'Principal Admin', 'admin');
   ```
   Use `'editor'` instead of `'admin'` for content editors who should not modify `site_settings` or delete records.
4. Sign in at `/admin/login`.

---

## 4. Environment Variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | For live DB | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | For live DB | Supabase public anon key |
| `VITE_TURNSTILE_SITE_KEY` | Optional | Cloudflare Turnstile spam check on lead forms |
| `VITE_GA_MEASUREMENT_ID` | Optional | Google Analytics 4 measurement ID |
| `VITE_SITE_URL` | Optional | Canonical base URL for `sitemap.xml` generation |

---

## 5. Deploying with Zero 404s

### Deploy to Vercel
1. Connect your repository in Vercel.
2. Add the environment variables from Section 4.
3. Build command: `npm run build` | Output directory: `dist`.
4. `vercel.json` is pre-configured with SPA rewrites (`/(.*) -> /index.html`) and strict security headers (`CSP`, `X-Frame-Options: DENY`, `HSTS`, `nosniff`, `Referrer-Policy`).

### Deploy to Netlify
1. Connect your repository in Netlify.
2. Add the environment variables from Section 4.
3. Build settings and SPA redirects (`/* -> /index.html 200`) + security headers are pre-configured in `netlify.toml` and `public/_redirects`.
