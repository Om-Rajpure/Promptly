-- ==============================================================================
-- OS7 x promptly — 004_security_hardening.sql
-- Hardens trigger function search_path and restricts analytics RPC to published prompts
-- ==============================================================================

-- 1. Fix mutable search_path on set_updated_at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2. Restrict get_prompt_event_counts to published, due prompts only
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
    count(*) filter (where a.event_type = 'view') as views_count,
    count(*) filter (where a.event_type = 'copy') as copies_count,
    count(*) filter (where a.event_type = 'share') as shares_count
  from public.prompt_analytics a
  join public.prompts p on p.id = a.prompt_id
  where a.prompt_id = target_prompt_id
    and p.status = 'published'
    and (p.published_at is null or p.published_at <= now());
$$;
