-- ============================================================================
-- TWINKAL MINI NURSERY — SUPABASE FREE PLAN SCHEMA & SECURITY POLICIES
-- ============================================================================
-- Run this entire script ONCE inside your Supabase Project -> SQL Editor.
-- It uses ONLY Supabase Free Plan features (PostgreSQL, Auth, Storage, RLS).
-- It is idempotent and safe to re-run if needed.
-- ============================================================================

-- Enable UUID generation (available by default in Supabase PostgreSQL)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. ADMIN AUTHORIZATION TABLE (INTERNAL — LOCKED FROM PUBLIC ACCESS)
-- ----------------------------------------------------------------------------
-- Only users whose auth.users.id is explicitly listed here are authorized admins.
-- Even if someone somehow signed up through Auth, they CANNOT modify products,
-- categories, or upload/delete images unless listed here.
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Nobody can insert/update/delete admin_users through the public API.
-- Manage admins ONLY from the Supabase SQL Editor (postgres/service role).
DROP POLICY IF EXISTS "No public read on admin_users" ON public.admin_users;
CREATE POLICY "Admins can view own admin record"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Helper function used across ALL database & storage RLS policies.
-- SECURITY DEFINER lets policies verify membership without exposing admin_users.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = auth.uid()
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- 2. UPDATED_AT TRIGGER HELPER
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 3. PRODUCT CATEGORIES TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.product_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name_en text NOT NULL CHECK (char_length(trim(name_en)) > 0),
  name_mr text NOT NULL CHECK (char_length(trim(name_mr)) > 0),
  description_en text NOT NULL DEFAULT '',
  description_mr text NOT NULL DEFAULT '',
  image_url text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_product_categories_sort
  ON public.product_categories (sort_order ASC, name_en ASC);

DROP TRIGGER IF EXISTS trg_product_categories_updated_at ON public.product_categories;
CREATE TRIGGER trg_product_categories_updated_at
  BEFORE UPDATE ON public.product_categories
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.product_categories ENABLE ROW LEVEL SECURITY;

-- Public visitors can read ONLY active categories; admins can read all.
DROP POLICY IF EXISTS "Public can view active categories" ON public.product_categories;
CREATE POLICY "Public can view active categories"
  ON public.product_categories
  FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can insert categories" ON public.product_categories;
CREATE POLICY "Admins can insert categories"
  ON public.product_categories
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update categories" ON public.product_categories;
CREATE POLICY "Admins can update categories"
  ON public.product_categories
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete categories" ON public.product_categories;
CREATE POLICY "Admins can delete categories"
  ON public.product_categories
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 4. PRODUCTS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES public.product_categories(id) ON DELETE RESTRICT,
  slug text NOT NULL UNIQUE,
  name_en text NOT NULL CHECK (char_length(trim(name_en)) > 0),
  name_mr text NOT NULL CHECK (char_length(trim(name_mr)) > 0),
  description_en text NOT NULL DEFAULT '',
  description_mr text NOT NULL DEFAULT '',
  price numeric(10, 2) CHECK (price IS NULL OR price >= 0),
  availability text NOT NULL DEFAULT 'in_stock'
    CHECK (availability IN ('in_stock', 'limited', 'out_of_stock', 'on_order')),
  -- Array of objects: [{ "path": "products/<id>/<file>.webp", "url": "https://...", "alt_en": "...", "alt_mr": "..." }]
  images jsonb NOT NULL DEFAULT '[]'::jsonb
    CHECK (jsonb_typeof(images) = 'array'),
  is_published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_category_id ON public.products (category_id);
CREATE INDEX IF NOT EXISTS idx_products_published_created ON public.products (is_published, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_products_availability ON public.products (availability);

DROP TRIGGER IF EXISTS trg_products_updated_at ON public.products;
CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Public visitors can ONLY read published products belonging to active categories.
-- Unpublished products are completely invisible to non-admins at the database layer.
DROP POLICY IF EXISTS "Public can view published products" ON public.products;
CREATE POLICY "Public can view published products"
  ON public.products
  FOR SELECT
  TO anon, authenticated
  USING (
    public.is_admin()
    OR (
      is_published = true
      AND EXISTS (
        SELECT 1
        FROM public.product_categories c
        WHERE c.id = products.category_id
          AND c.is_active = true
      )
    )
  );

DROP POLICY IF EXISTS "Admins can insert products" ON public.products;
CREATE POLICY "Admins can insert products"
  ON public.products
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update products" ON public.products;
CREATE POLICY "Admins can update products"
  ON public.products
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete products" ON public.products;
CREATE POLICY "Admins can delete products"
  ON public.products
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 5. SEED THE 7 OFFICIAL PRODUCT CATEGORIES (NO FAKE PRICES OR STOCK)
-- ----------------------------------------------------------------------------
INSERT INTO public.product_categories (slug, name_en, name_mr, description_en, description_mr, image_url, sort_order, is_active)
VALUES
  (
    'flower-plants',
    'Flower Plants',
    'फुलांची रोपे',
    'Vibrant blooming flower plants to brighten balconies, gardens, and living spaces.',
    'बाल्कनी, बाग आणि घराचा परिसर रंगीत व सुगंधी करणारी सुंदर फुलांची रोपे.',
    '/images/cat-flower-plants.jpg',
    1,
    true
  ),
  (
    'indoor-plants',
    'Indoor Plants',
    'घरातील रोपे',
    'Refreshing foliage and low-maintenance houseplants suited for calm interiors.',
    'घरातील वातावरण ताजेतवाने आणि शांत ठेवणारी आकर्षक इनडोअर रोपे.',
    '/images/cat-indoor-plants.jpg',
    2,
    true
  ),
  (
    'outdoor-plants',
    'Outdoor Plants',
    'बाहेरील रोपे',
    'Hardy ornamental plants, shrubs, and greenery for terraces, yards, and gardens.',
    'गच्ची, अंगण आणि बागेसाठी टिकाऊ व हिरवीगार शोभेची बाहेरील रोपे.',
    '/images/cat-outdoor-plants.jpg',
    3,
    true
  ),
  (
    'decorative-pots',
    'Decorative Pots',
    'सजावटीच्या कुंड्या',
    'Elegant ceramic, terracotta, and designer planters crafted to elevate your greenery.',
    'तुमच्या रोपांचे सौंदर्य वाढवणाऱ्या आकर्षक सिरॅमिक, मातीच्या व सजावटीच्या कुंड्या.',
    '/images/cat-decorative-pots.jpg',
    4,
    true
  ),
  (
    'miniature-gardens',
    'Miniature Gardens',
    'मिनीएचर गार्डन्स',
    'Artfully arranged tabletop dish gardens and serene miniature landscapes.',
    'टेबलटॉप आणि घरातील कोपऱ्यांसाठी कल्पकतेने तयार केलेली छोटी निसर्गसदृश गार्डन्स.',
    '/images/cat-miniature-gardens.jpg',
    5,
    true
  ),
  (
    'gift-plants',
    'Gift Plants',
    'भेटवस्तू रोपे',
    'Thoughtful living green gifts for birthdays, celebrations, and special occasions.',
    'वाढदिवस, सण आणि खास प्रसंगांसाठी सुंदर व कायमस्वरूपी हिरव्यागार भेटवस्तू.',
    '/images/cat-gift-plants.jpg',
    6,
    true
  ),
  (
    'other-plants',
    'Other Plants',
    'इतर रोपे',
    'Special varieties, herbs, saplings, and curated plant additions for every enthusiast.',
    'विविध खास प्रकारची रोपे, औषधी वनस्पती आणि बागप्रेमींसाठी निवडक रोपे.',
    '/images/cat-other-plants.jpg',
    7,
    true
  )
ON CONFLICT (slug) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 6. WHATSAPP CONTACTS TABLE (MANAGED ONLY BY AUTHORIZED ADMIN)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.whatsapp_contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name_en text NOT NULL CHECK (char_length(trim(name_en)) > 0),
  name_mr text NOT NULL CHECK (char_length(trim(name_mr)) > 0),
  -- Stored strictly as normalized E.164 digits without '+' or spaces (e.g. 919529445737)
  whatsapp_number text NOT NULL UNIQUE
    CHECK (whatsapp_number ~ '^[1-9][0-9]{7,14}$'),
  is_active boolean NOT NULL DEFAULT true,
  is_default boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_default_must_be_active CHECK (NOT (is_default = true AND is_active = false))
);

-- Guarantee at most ONE default contact at the database layer
CREATE UNIQUE INDEX IF NOT EXISTS idx_whatsapp_contacts_single_default
  ON public.whatsapp_contacts (is_default)
  WHERE is_default = true;

CREATE INDEX IF NOT EXISTS idx_whatsapp_contacts_order
  ON public.whatsapp_contacts (is_default DESC, sort_order ASC, name_en ASC);

DROP TRIGGER IF EXISTS trg_whatsapp_contacts_updated_at ON public.whatsapp_contacts;
CREATE TRIGGER trg_whatsapp_contacts_updated_at
  BEFORE UPDATE ON public.whatsapp_contacts
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.whatsapp_contacts ENABLE ROW LEVEL SECURITY;

-- Public visitors can read ONLY active contacts; authorized admins can read all.
DROP POLICY IF EXISTS "Public can view active whatsapp contacts" ON public.whatsapp_contacts;
CREATE POLICY "Public can view active whatsapp contacts"
  ON public.whatsapp_contacts
  FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can insert whatsapp contacts" ON public.whatsapp_contacts;
CREATE POLICY "Admins can insert whatsapp contacts"
  ON public.whatsapp_contacts
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update whatsapp contacts" ON public.whatsapp_contacts;
CREATE POLICY "Admins can update whatsapp contacts"
  ON public.whatsapp_contacts
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete whatsapp contacts" ON public.whatsapp_contacts;
CREATE POLICY "Admins can delete whatsapp contacts"
  ON public.whatsapp_contacts
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- Atomic admin-only RPC to switch the default WhatsApp contact safely
CREATE OR REPLACE FUNCTION public.set_default_whatsapp_contact(target_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: only authorized admin can change default contact';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.whatsapp_contacts WHERE id = target_id) THEN
    RAISE EXCEPTION 'Contact not found';
  END IF;

  UPDATE public.whatsapp_contacts
  SET is_default = false
  WHERE is_default = true AND id <> target_id;

  UPDATE public.whatsapp_contacts
  SET is_active = true, is_default = true
  WHERE id = target_id;
END;
$$;

REVOKE ALL ON FUNCTION public.set_default_whatsapp_contact(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.set_default_whatsapp_contact(uuid) TO authenticated;

-- Seed the 2 initial nursery WhatsApp contacts
INSERT INTO public.whatsapp_contacts (name_en, name_mr, whatsapp_number, is_active, is_default, sort_order)
VALUES
  ('Twinkal Singare', 'ट्विंकल शिंगारे', '919529445737', true, true, 1),
  ('Gayatri Metkar', 'गायत्री मेटकर', '919356845417', true, false, 2)
ON CONFLICT (whatsapp_number) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 7. SUPABASE STORAGE BUCKET & STRICT SECURITY POLICIES
-- ----------------------------------------------------------------------------
-- Creates the `plant-images` bucket (5 MB max per file, images only).
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'plant-images',
  'plant-images',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

-- SELECT policy: Admins can inspect/list all objects; public API listing only sees
-- images linked to published products (CDN URLs for published product images work cleanly).
DROP POLICY IF EXISTS "Public view published plant images" ON storage.objects;
CREATE POLICY "Public view published plant images"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (
    bucket_id = 'plant-images'
    AND (
      public.is_admin()
      OR EXISTS (
        SELECT 1
        FROM public.products p
        WHERE p.is_published = true
          AND p.images::text LIKE '%' || storage.objects.name || '%'
      )
    )
  );

-- INSERT policy: STRICTLY authorized admin only.
DROP POLICY IF EXISTS "Admin upload plant images" ON storage.objects;
CREATE POLICY "Admin upload plant images"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'plant-images'
    AND public.is_admin()
  );

-- UPDATE policy: STRICTLY authorized admin only.
DROP POLICY IF EXISTS "Admin update plant images" ON storage.objects;
CREATE POLICY "Admin update plant images"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'plant-images'
    AND public.is_admin()
  )
  WITH CHECK (
    bucket_id = 'plant-images'
    AND public.is_admin()
  );

-- DELETE policy: STRICTLY authorized admin only.
DROP POLICY IF EXISTS "Admin delete plant images" ON storage.objects;
CREATE POLICY "Admin delete plant images"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'plant-images'
    AND public.is_admin()
  );

-- ----------------------------------------------------------------------------
-- 8. AFTER CREATING YOUR ADMIN USER IN SUPABASE AUTH -> USERS,
--    RUN THIS SEPARATE QUERY (replace with your real admin email):
-- ----------------------------------------------------------------------------
-- INSERT INTO public.admin_users (user_id)
-- SELECT id FROM auth.users WHERE email = 'your-admin-email@example.com'
-- ON CONFLICT (user_id) DO NOTHING;
-- ----------------------------------------------------------------------------
