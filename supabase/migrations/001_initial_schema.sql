-- ==============================================================================
-- OS7 x promptly — 001_initial_schema.sql
-- Relational PostgreSQL schema for prompts, categories, media, analytics & CMS
-- ==============================================================================

create extension if not exists "pgcrypto";

-- 1. Categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  thumbnail_url text,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists categories_order_idx on public.categories (display_order asc, name asc);

-- 2. Prompts
create table if not exists public.prompts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text not null,
  prompt_content text not null,
  media_type text not null check (media_type in ('photo', 'video')),
  media_url text not null,
  thumbnail_url text,
  category_id uuid not null references public.categories(id) on delete restrict,
  ai_tools text[] not null default array['ChatGPT'],
  aspect_ratio text not null default '4:5',
  instructions text,
  tags text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft', 'published', 'scheduled', 'archived')),
  is_featured boolean not null default false,
  seo_title text,
  seo_description text,
  og_image_url text,
  canonical_url text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists prompts_slug_idx on public.prompts (slug);
create index if not exists prompts_status_published_idx on public.prompts (status, published_at desc);
create index if not exists prompts_category_idx on public.prompts (category_id);
create index if not exists prompts_media_type_idx on public.prompts (media_type);
create index if not exists prompts_tags_gin_idx on public.prompts using gin (tags);

-- Auto-maintain updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists prompts_set_updated_at on public.prompts;
create trigger prompts_set_updated_at
  before update on public.prompts
  for each row execute function public.set_updated_at();

-- 3. Media Assets Library (tracks uploaded photos, videos & posters)
create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null unique,
  public_url text not null,
  file_name text not null,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes >= 0),
  media_type text not null check (media_type in ('photo', 'video', 'poster')),
  created_at timestamptz not null default now()
);

create index if not exists media_assets_created_idx on public.media_assets (created_at desc);

-- 4. Prompt Analytics (lightweight, non-PII event log)
create table if not exists public.prompt_analytics (
  id uuid primary key default gen_random_uuid(),
  prompt_id uuid not null references public.prompts(id) on delete cascade,
  event_type text not null check (event_type in ('view', 'copy', 'share')),
  session_hash text,
  created_at timestamptz not null default now()
);

create index if not exists analytics_prompt_event_idx
  on public.prompt_analytics (prompt_id, event_type, created_at desc);
create index if not exists analytics_dedupe_idx
  on public.prompt_analytics (prompt_id, event_type, session_hash, created_at desc);

-- 5. Admin Profiles (server-enforced authorization role table)
create table if not exists public.admin_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  role text not null default 'owner' check (role in ('owner', 'admin')),
  created_at timestamptz not null default now()
);

-- 6. Configurable Website Settings (single-row CMS configuration)
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  site_name text not null default 'Promptly',
  brand_lockup text not null default 'OS7 × promptly',
  tagline text not null default 'AI Creative Prompt Library',
  instagram_handle text not null default '@promptly.os7',
  instagram_url text not null default 'https://instagram.com',
  contact_email text not null default '',
  about_content text not null default '',
  privacy_content text not null default '',
  terms_content text not null default '',
  updated_at timestamptz not null default now()
);

drop trigger if exists site_settings_set_updated_at on public.site_settings;
create trigger site_settings_set_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

-- 7. Contact Messages (for public Contact form)
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  created_at timestamptz not null default now()
);

-- 8. Aggregated Statistics Helpers (honest DB-derived counts only)
create or replace function public.get_platform_stats()
returns table (
  total_prompts bigint,
  photo_prompts bigint,
  video_prompts bigint,
  total_copies bigint,
  total_views bigint
)
language sql
stable
security definer
set search_path = public
as $$
  select
    count(*) filter (where p.status = 'published' and (p.published_at is null or p.published_at <= now())) as total_prompts,
    count(*) filter (where p.status = 'published' and (p.published_at is null or p.published_at <= now()) and p.media_type = 'photo') as photo_prompts,
    count(*) filter (where p.status = 'published' and (p.published_at is null or p.published_at <= now()) and p.media_type = 'video') as video_prompts,
    coalesce((select count(*) from public.prompt_analytics a join public.prompts pr on pr.id = a.prompt_id where a.event_type = 'copy' and pr.status = 'published'), 0) as total_copies,
    coalesce((select count(*) from public.prompt_analytics a join public.prompts pr on pr.id = a.prompt_id where a.event_type = 'view' and pr.status = 'published'), 0) as total_views
  from public.prompts p;
$$;

create or replace function public.get_prompt_event_counts(target_prompt_id uuid)
returns table (
  views_count bigint,
  copies_count bigint,
  shares_count bigint
)
language sql
stable
security definer
set search_path = public
as $$
  select
    count(*) filter (where event_type = 'view') as views_count,
    count(*) filter (where event_type = 'copy') as copies_count,
    count(*) filter (where event_type = 'share') as shares_count
  from public.prompt_analytics
  where prompt_id = target_prompt_id;
$$;
