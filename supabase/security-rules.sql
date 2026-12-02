-- File:        supabase/security-rules.sql
-- Author(s):   John Leandro Loyao
-- Created:     2026-12-01
-- Project:     WildView - CPRG 306 Project Phase 2, Team TreeBytes
--
-- Description:
-- This script turns on Row Level Security (RLS) for the profiles, animals and zones tables and the
-- animal photo bucket, and adds the rules that decide who can read and change them.
-- Inputs: the role of the person sending a request (guest, user or admin), found with
-- auth.uid() and the is_admin() function from profiles-and-roles.sql.
-- Processing: it first removes any older rules on these tables, then adds ours. Postgres checks
-- them on every query, so they still apply if someone skips our website and calls the Supabase
-- API directly with the public key.
-- Outputs: guests and users can read animals and zones, users can only see their own profile, and
-- only admins can change animals, zones and photos.


-- 1. Remove older rules on these tables, such as ones made in the Table Editor,
-- so only the rules in this file apply
do $$
declare
  old_rule record;
begin
  for old_rule in
    select policyname, tablename
    from pg_policies
    where schemaname = 'public'
      and tablename in ('profiles', 'animals', 'zones')
  loop
    execute format('drop policy %I on public.%I', old_rule.policyname, old_rule.tablename);
  end loop;
end;
$$;


-- 2. Turn on RLS
-- With RLS on and no rule that allows an action, Postgres blocks it.
alter table public.profiles enable row level security;
alter table public.animals enable row level security;
alter table public.zones enable row level security;


-- 3. Profiles
-- Users can see their own profile. Admins can see everyone's.
create policy "Users can read their own profile"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

-- Users can update their own profile. profiles-and-roles.sql only allows the display_name column.
create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));


-- 4. Animals: everyone can read, only admins can add, edit or delete
create policy "Anyone can view animals"
  on public.animals for select
  to anon, authenticated
  using (true);

create policy "Admins can manage animals"
  on public.animals for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));


-- 5. Zones: everyone can read, only admins can add, edit or delete
create policy "Anyone can view zones"
  on public.zones for select
  to anon, authenticated
  using (true);

create policy "Admins can manage zones"
  on public.zones for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));


-- 6. Animal photos in Supabase Storage
-- The animal-photos bucket is public, so anyone can view a photo through its public link.
-- Only admins can upload, replace or delete photos.
drop policy if exists "Admins can manage animal photos" on storage.objects;
create policy "Admins can manage animal photos"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'animal-photos' and (select public.is_admin()))
  with check (bucket_id = 'animal-photos' and (select public.is_admin()));
