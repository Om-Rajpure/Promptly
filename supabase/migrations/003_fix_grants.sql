-- ==============================================================================
-- OS7 x promptly — 003_fix_grants.sql
-- Run this in Supabase SQL Editor if you see 42501 "permission denied for table"
-- ==============================================================================

grant usage on schema public to anon, authenticated, service_role;

grant select on public.categories to anon, authenticated;
grant insert, update, delete on public.categories to authenticated;

grant select on public.prompts to anon, authenticated;
grant insert, update, delete on public.prompts to authenticated;

grant select, insert, update, delete on public.media_assets to authenticated;
grant select, delete on public.prompt_analytics to authenticated;
grant select on public.admin_profiles to authenticated;

grant select on public.site_settings to anon, authenticated;
grant insert, update, delete on public.site_settings to authenticated;

grant select, delete on public.contact_messages to authenticated;

grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to anon, authenticated, service_role;

grant execute on function public.is_admin() to authenticated, service_role;
grant execute on function public.get_platform_stats() to anon, authenticated, service_role;
grant execute on function public.get_prompt_event_counts(uuid) to anon, authenticated, service_role;
