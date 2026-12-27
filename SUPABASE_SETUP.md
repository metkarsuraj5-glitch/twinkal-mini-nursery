# Supabase Free Plan Setup Guide — Twinkal Mini Nursery

Follow these steps to connect your live **Supabase Free Plan** backend (Authentication, PostgreSQL Database, Storage, and Row Level Security) with **zero paid upgrades**.

> **Security Note:** Never paste your `service_role` key or admin password into `.env.local`, source code, or GitHub. This website uses ONLY `VITE_SUPABASE_URL` and the public `VITE_SUPABASE_ANON_KEY`, protected by strict PostgreSQL & Storage Row Level Security (RLS).

---

## Step 1: Create a Free Supabase Project

1. Go to [https://supabase.com](https://supabase.com) and sign in.
2. Click **New Project**.
3. Choose an Organization and select the **Free** plan (**\$0/month**).
4. Give your project a name (for example, `twinkal-mini-nursery`).
5. Create a strong database password and save it safely.
6. Pick the closest region (for India, **Mumbai `ap-south-1`** is recommended for fast loading).
7. Click **Create new project** and wait ~1–2 minutes until it is ready.

---

## Step 2: Run the Database & Storage Security Schema

1. In your Supabase dashboard, open **SQL Editor** from the left menu.
2. Click **New query**.
3. Open [supabase/schema.sql](supabase/schema.sql) from this project, copy **all** of its contents, and paste it into the SQL Editor.
4. Click **Run** (Ctrl+Enter).

This single script safely creates:
- `public.admin_users` (locked internal table controlling who is an authorized admin)
- `public.is_admin()` helper function used by all RLS policies
- `public.product_categories` (seeded with all 7 official bilingual categories)
- `public.products` (with multi-image `jsonb`, optional price, availability, published flag)
- `public.whatsapp_contacts` (seeded with Twinkal Singare & Gayatri Metkar, single-default unique index, strict phone format validation, and admin-only `set_default_whatsapp_contact` RPC)
- Strict Row Level Security policies (public users only read published products, active categories, and active WhatsApp contacts; unpublished items and disabled contacts are hidden at the database layer)

> If you already ran an older copy of `schema.sql`, you can run just [supabase/whatsapp_contacts_migration.sql](supabase/whatsapp_contacts_migration.sql) in **SQL Editor** to add the `whatsapp_contacts` table safely.
- `plant-images` Storage bucket (5 MB per image, JPG/PNG/WebP/AVIF only) with admin-only upload, update, and delete policies

---

## Step 3: Create the Authorized Admin Account (No Public Signup)

1. In Supabase, go to **Authentication → Sign In / Providers → Email**:
   - Ensure **Enable Email provider** is ON.
   - Turn **OFF** **Allow new users to sign up** (recommended so no one can register themselves).
   - Also check **Authentication → Settings** and keep public signups disabled.
2. Go to **Authentication → Users → Add user → Create new user**:
   - Enter your real admin **Email**.
   - Enter a strong **Password**.
   - Check **Auto Confirm User** so you can log in immediately.
   - Click **Create user**.
3. Authorize that user as the Admin by running this query in **SQL Editor** (replace the email with the one you just created):

```sql
INSERT INTO public.admin_users (user_id)
SELECT id FROM auth.users WHERE email = 'your-admin-email@example.com'
ON CONFLICT (user_id) DO NOTHING;
```

4. Verify it returned the row:

```sql
SELECT user_id, created_at FROM public.admin_users;
```

---

## Step 4: Configure Password Reset URLs

1. In Supabase, go to **Authentication → URL Configuration**.
2. Set **Site URL** to your live domain (or `http://localhost:5173` while testing locally).
3. Under **Redirect URLs**, add:
   - `http://localhost:5173/admin/reset-password`
   - `https://YOUR_LIVE_DOMAIN/admin/reset-password`
4. Click **Save**.

---

## Step 5: Connect the Frontend (`.env.local`)

1. In Supabase, go to **Project Settings → API** (or click **Connect**).
2. Copy:
   - **Project URL** (looks like `https://abcdefghijkl.supabase.co`)
   - **anon / public** key (NOT the `service_role` key!)
3. In the project root folder, copy `.env.example` to `.env.local` and fill in your values:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_PUBLIC_KEY
```

4. Restart your dev server (`npm run dev`) or rebuild (`npm run build`).
5. Never commit `.env.local` to git (it is already listed in `.gitignore`).

---

## Step 6: Test Admin Login & Live Product Publishing

1. Visit `/admin/login`.
2. Sign in with the admin email and password you created in Step 3.
3. Add a product with:
   - Category
   - English & Marathi name
   - English & Marathi description
   - Optional price (leave blank to show "Price on enquiry" / "किंमतीसाठी संपर्क साधा")
   - Availability status
   - One or more photographs (automatically compressed client-side before uploading to save Free Plan storage!)
   - Published switch ON
4. Open the homepage `/` and verify the product appears live in the catalogue, works with search/category filters, displays in both English and Marathi, and generates the correct WhatsApp enquiry message.

---

## Step 7: Free Plan Limits & Best Practices

Supabase Free Plan includes generous limits for a small nursery website (subject to Supabase's current terms):
- **Database:** ~500 MB (plenty for thousands of products).
- **Storage:** ~1 GB (our app automatically compresses uploaded images to WebP, typically 80–250 KB each, allowing thousands of plant photos).
- **Bandwidth / Egress:** ~5 GB/month cached + uncached egress.
- **Inactivity Pause:** Free projects may pause after ~7 days with no traffic; you can restore a paused project for free from the Supabase dashboard.

> If your project ever approaches a Free Plan limit, **do not enable paid upgrades automatically**. Instead, remove unused old product images from the Admin Dashboard or optimize larger files locally before uploading.
