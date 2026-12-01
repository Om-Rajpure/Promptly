-- ==============================================================================
-- OS7 x promptly — 002_rls_and_storage.sql
-- Row Level Security policies and Storage bucket configuration
-- ==============================================================================

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_profiles
    where user_id = auth.uid()
      and role in ('owner', 'admin')
  );
$$;

-- Enable RLS across all application tables
alter table public.categories enable row level security;
alter table public.prompts enable row level security;
alter table public.media_assets enable row level security;
alter table public.prompt_analytics enable row level security;
alter table public.admin_profiles enable row level security;
alter table public.site_settings enable row level security;
alter table public.contact_messages enable row level security;

-- CATEGORIES
drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories"
  on public.categories for select
  using (true);

drop policy if exists "Admins manage categories" on public.categories;
create policy "Admins manage categories"
  on public.categories for all
  using (public.is_admin())
  with check (public.is_admin());

-- PROMPTS (Public sees strictly published & due entries; drafts/scheduled stay private)
drop policy if exists "Public can read published prompts" on public.prompts;
create policy "Public can read published prompts"
  on public.prompts for select
  using (
    status = 'published'
    and (published_at is null or published_at <= now())
  );

drop policy if exists "Admins full access to prompts" on public.prompts;
create policy "Admins full access to prompts"
  on public.prompts for all
  using (public.is_admin())
  with check (public.is_admin());

-- MEDIA ASSETS (Admin only for table listing; public reads via public Storage CDN URLs)
drop policy if exists "Admins manage media assets" on public.media_assets;
create policy "Admins manage media assets"
  on public.media_assets for all
  using (public.is_admin())
  with check (public.is_admin());

-- PROMPT ANALYTICS (Inserts handled via server route with deduplication; admins read raw log)
drop policy if exists "Admins read analytics" on public.prompt_analytics;
create policy "Admins read analytics"
  on public.prompt_analytics for select
  using (public.is_admin());

drop policy if exists "Admins delete analytics" on public.prompt_analytics;
create policy "Admins delete analytics"
  on public.prompt_analytics for delete
  using (public.is_admin());

-- ADMIN PROFILES (Users can read only their own profile check; owners manage)
drop policy if exists "Users read own admin profile" on public.admin_profiles;
create policy "Users read own admin profile"
  on public.admin_profiles for select
  using (auth.uid() = user_id);

-- SITE SETTINGS
drop policy if exists "Public read site settings" on public.site_settings;
create policy "Public read site settings"
  on public.site_settings for select
  using (true);

drop policy if exists "Admins update site settings" on public.site_settings;
create policy "Admins update site settings"
  on public.site_settings for all
  using (public.is_admin())
  with check (public.is_admin());

-- CONTACT MESSAGES (Admins read/delete; public submits via validated server route)
drop policy if exists "Admins read contact messages" on public.contact_messages;
create policy "Admins read contact messages"
  on public.contact_messages for select
  using (public.is_admin());

-- ==============================================================================
-- SUPABASE STORAGE BUCKETS & POLICIES
-- ==============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'prompt-media',
    'prompt-media',
    true,
    52428800, -- 50 MB max (videos up to 50MB; server enforces 10MB for photos)
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4', 'video/webm']
  ),
  (
    'prompt-posters',
    'prompt-posters',
    true,
    10485760, -- 10 MB max
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'category-thumbs',
    'category-thumbs',
    true,
    5242880, -- 5 MB max
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  )
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Storage Object Policies
drop policy if exists "Public read prompt storage" on storage.objects;
create policy "Public read prompt storage"
  on storage.objects for select
  using (bucket_id in ('prompt-media', 'prompt-posters', 'category-thumbs'));

drop policy if exists "Admins upload prompt storage" on storage.objects;
create policy "Admins upload prompt storage"
  on storage.objects for insert
  with check (
    bucket_id in ('prompt-media', 'prompt-posters', 'category-thumbs')
    and public.is_admin()
  );

drop policy if exists "Admins update prompt storage" on storage.objects;
create policy "Admins update prompt storage"
  on storage.objects for update
  using (
    bucket_id in ('prompt-media', 'prompt-posters', 'category-thumbs')
    and public.is_admin()
  );

drop policy if exists "Admins delete prompt storage" on storage.objects;
create policy "Admins delete prompt storage"
  on storage.objects for delete
  using (
    bucket_id in ('prompt-media', 'prompt-posters', 'category-thumbs')
    and public.is_admin()
  );
