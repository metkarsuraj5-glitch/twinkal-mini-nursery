# Twinkal Mini Nursery

A modern, responsive, bilingual (**English** & **मराठी**) website for **Twinkal Mini Nursery** built with **React + TypeScript + Tailwind CSS** and powered by **Supabase Free Plan**.

> **Tagline:** Bring Nature Closer to Your Home.
> **मराठी:** निसर्गाचा सुंदर स्पर्श तुमच्या घरात!

## Key Features

- **Bilingual UI (English & मराठी):** Default English with instant navbar language switcher, persisted in `localStorage`. All customer-facing sections, buttons, notifications, forms, product fields, and WhatsApp messages switch cleanly.
- **7 Product Categories:** Flower Plants, Indoor Plants, Outdoor Plants, Decorative Pots, Miniature Gardens, Gift Plants, and Other Plants.
- **Interactive Catalogue:** Live product loading from Supabase, search, category filters, responsive product cards, multi-image product detail modal, and optional prices (`Price on enquiry` when blank).
- **Direct WhatsApp Enquiry:** Choose between **Twinkal Singare (+91 9529445737)** and **Gayatri Metkar (+91 9356845417)** with pre-filled messages in the active language.
- **Secure Admin Panel (`/admin/login` & `/admin`):** Supabase Auth email/password login, no public signup, password reset flow, protected dashboard verified against `public.admin_users`.
- **Full Product & Category Management:** Add/edit/delete bilingual products, upload multiple compressed photos from phone or computer with live previews, reorder/set cover photo, toggle Published/Draft, and manage categories.
- **Backend Security (RLS):** Strict PostgreSQL Row Level Security and Storage bucket policies ensure public users only read published products and active categories, while only the authorized admin can insert, update, delete, or upload/delete images.

## Quick Start

```bash
npm install
cp .env.example .env.local
# Fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY from your Supabase Free project
npm run dev
```

For full step-by-step **Supabase Free Plan** setup instructions (creating the project, running `supabase/schema.sql`, creating the admin account, and setting password reset URLs), read **[SUPABASE_SETUP.md](SUPABASE_SETUP.md)**.

## Production Build

```bash
npm run build
npm run preview
```

## Security Notes

- Never commit `.env` or `.env.local` (already gitignored).
- Never put your Supabase `service_role` key or admin password in frontend code.
- Only `VITE_SUPABASE_URL` and the public `VITE_SUPABASE_ANON_KEY` are used by the client.
- If you deploy as an SPA (Netlify/Vercel/Cloudflare Pages), ensure fallback rewrites send unknown routes to `/index.html` so `/admin/login` and `/admin/reset-password` work on direct refresh.
