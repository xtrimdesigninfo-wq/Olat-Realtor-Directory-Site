-- 002_rls_and_storage.sql
-- Row Level Security policies and Storage bucket configuration

-- Helper functions for RBAC
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role IN ('admin', 'editor')
  );
$$;

-- Enable RLS on ALL tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homepage_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- PROFILES
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid() OR public.is_admin());

CREATE POLICY "Admins manage profiles"
  ON public.profiles FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- CATEGORIES
CREATE POLICY "Public read categories"
  ON public.categories FOR SELECT
  TO anon, authenticated
  USING (TRUE);

CREATE POLICY "Staff write categories"
  ON public.categories FOR INSERT
  TO authenticated
  WITH CHECK (public.is_staff());

CREATE POLICY "Staff update categories"
  ON public.categories FOR UPDATE
  TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

CREATE POLICY "Admin delete categories"
  ON public.categories FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- LOCATIONS
CREATE POLICY "Public read active locations"
  ON public.locations FOR SELECT
  TO anon
  USING (is_active = TRUE);

CREATE POLICY "Staff read all locations"
  ON public.locations FOR SELECT
  TO authenticated
  USING (public.is_staff() OR is_active = TRUE);

CREATE POLICY "Staff write locations"
  ON public.locations FOR INSERT
  TO authenticated
  WITH CHECK (public.is_staff());

CREATE POLICY "Staff update locations"
  ON public.locations FOR UPDATE
  TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

CREATE POLICY "Admin delete locations"
  ON public.locations FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- PROPERTIES
CREATE POLICY "Public read published properties"
  ON public.properties FOR SELECT
  TO anon
  USING (status = 'published');

CREATE POLICY "Staff read all properties"
  ON public.properties FOR SELECT
  TO authenticated
  USING (public.is_staff() OR status = 'published');

CREATE POLICY "Staff insert properties"
  ON public.properties FOR INSERT
  TO authenticated
  WITH CHECK (public.is_staff());

CREATE POLICY "Staff update properties"
  ON public.properties FOR UPDATE
  TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

CREATE POLICY "Admin delete properties"
  ON public.properties FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- PROPERTY IMAGES
CREATE POLICY "Public read published property images"
  ON public.property_images FOR SELECT
  TO anon
  USING (
    EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = property_id AND p.status = 'published'
    )
  );

CREATE POLICY "Staff read all property images"
  ON public.property_images FOR SELECT
  TO authenticated
  USING (
    public.is_staff() OR EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = property_id AND p.status = 'published'
    )
  );

CREATE POLICY "Staff insert property images"
  ON public.property_images FOR INSERT
  TO authenticated
  WITH CHECK (public.is_staff());

CREATE POLICY "Staff update property images"
  ON public.property_images FOR UPDATE
  TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

CREATE POLICY "Admin delete property images"
  ON public.property_images FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- LEADS (Public INSERT ONLY; Staff SELECT & UPDATE; Admin DELETE)
CREATE POLICY "Public insert leads"
  ON public.leads FOR INSERT
  TO anon, authenticated
  WITH CHECK (status = 'new');

CREATE POLICY "Staff read leads"
  ON public.leads FOR SELECT
  TO authenticated
  USING (public.is_staff());

CREATE POLICY "Staff update leads"
  ON public.leads FOR UPDATE
  TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

CREATE POLICY "Admin delete leads"
  ON public.leads FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- TESTIMONIALS
CREATE POLICY "Public read approved testimonials"
  ON public.testimonials FOR SELECT
  TO anon
  USING (is_approved = TRUE);

CREATE POLICY "Staff read all testimonials"
  ON public.testimonials FOR SELECT
  TO authenticated
  USING (public.is_staff() OR is_approved = TRUE);

CREATE POLICY "Staff write testimonials"
  ON public.testimonials FOR INSERT
  TO authenticated
  WITH CHECK (public.is_staff());

CREATE POLICY "Staff update testimonials"
  ON public.testimonials FOR UPDATE
  TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

CREATE POLICY "Admin delete testimonials"
  ON public.testimonials FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- HOMEPAGE CONTENT
CREATE POLICY "Public read homepage content"
  ON public.homepage_content FOR SELECT
  TO anon, authenticated
  USING (TRUE);

CREATE POLICY "Staff update homepage content"
  ON public.homepage_content FOR UPDATE
  TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

CREATE POLICY "Admin insert homepage content"
  ON public.homepage_content FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

-- SITE SETTINGS (Only admin can manage)
CREATE POLICY "Public read site settings"
  ON public.site_settings FOR SELECT
  TO anon, authenticated
  USING (TRUE);

CREATE POLICY "Admin manage site settings"
  ON public.site_settings FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- STORAGE BUCKET: property-images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'property-images',
  'property-images',
  TRUE,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = TRUE,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

CREATE POLICY "Public read property-images"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'property-images');

CREATE POLICY "Admin upload property-images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'property-images' AND public.is_staff());

CREATE POLICY "Admin update property-images"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'property-images' AND public.is_staff())
  WITH CHECK (bucket_id = 'property-images' AND public.is_staff());

CREATE POLICY "Admin delete property-images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'property-images' AND public.is_admin());
