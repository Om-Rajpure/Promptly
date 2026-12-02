# Promptly — AI Creative Prompt Platform (`OS7 × promptly`)

An independent, mobile-first AI photography and video prompt publication built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Supabase** (`promptly.os7.in`).

## 1. Architecture Overview

- **Public Pages:** `/` (10-section editorial homepage), `/explore` (search, media/tool/category filters, sorting, pagination), `/categories/[slug]`, `/prompts/[slug]` (photo & poster-backed video player, full spec-sheet prompt copy, instructions, related prompts, JSON-LD), `/about`, `/contact`, `/privacy`, `/terms`.
- **SEO & Discovery:** Dynamic `sitemap.xml`, `robots.txt` blocking `/om-admin/*` & `/api/*`, canonical URLs, per-prompt Open Graph/Twitter metadata, `Organization`, `WebSite`, `BreadcrumbList`, and `CreativeWork` structured data.
- **Protected Admin CMS (`/om-admin`):** Server-verified Supabase Auth + `admin_profiles` role check + rate-limited `/api/auth/login` + 7 management modules (`Overview`, `All Prompts`, `Add New Prompt` 13-field editor, `Categories`, `Media Library`, `Analytics`, `Website Settings`).

## 2. Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

| Variable | Visibility | Purpose |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | Public | Canonical base URL (`https://promptly.os7.in`) |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase anon/publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-only** | Used strictly inside server API routes & admin data queries |
| `ANALYTICS_SALT` | **Server-only** | Random secret for non-PII daily session hashing |

## 3. Supabase Database & Storage Setup

1. Create a new Supabase project.
2. Open **SQL Editor** in Supabase and run the files in exact order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_and_storage.sql`
   - `supabase/seed.sql` (seeds the 9 initial categories, 8 original demonstration prompts, and default site settings)
3. Verify Storage buckets created by migration `002`: `prompt-media`, `prompt-posters`, `category-thumbs`.

## 4. Provisioning the Owner Admin Account

Admin passwords are never hardcoded in source code. The designated owner email is `omrajpure3@gmail.com` (`ADMIN_OWNER_EMAIL=omrajpure3@gmail.com` in `.env.example` / Vercel environment variables):
1. In Supabase Dashboard → **Authentication → Users**, create/verify the owner user (`omrajpure3@gmail.com`).
2. Run `supabase/seed.sql` (which automatically links `omrajpure3@gmail.com` to `public.admin_profiles` with `role = 'owner'`), or insert manually in SQL Editor:

```sql
insert into public.admin_profiles (user_id, role)
select id, 'owner' from auth.users where lower(email) = 'omrajpure3@gmail.com'
on conflict (user_id) do update set role = 'owner';
```

3. Visit `/om-admin/login` (or click the unobtrusive lock icon in the navbar) to sign in.

## 5. Local Development & Verification

```bash
pnpm install
pnpm dev
```

Run checks:

```bash
pnpm typecheck
pnpm lint
pnpm build
```

## 6. Vercel Deployment

1. Push this independent repository (`D:\Projects\Promptly`) to GitHub/GitLab.
2. Import into Vercel, set all variables from `.env.example`, and attach domain `promptly.os7.in`.
