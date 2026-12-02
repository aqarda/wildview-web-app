-- File:        supabase/security-rules-visitor-features.sql
-- Author(s):   John Leandro Loyao
-- Created:     2026-12-02
-- Project:     WildView - CPRG 306 Project Phase 2, Team TreeBytes
--
-- Description:
-- This script turns on Row Level Security (RLS) for the schedule, favourites and seen list
-- tables and adds the rules that decide who can read and change them.
-- Inputs: the role of the person sending a request (guest, user or admin), found with
-- auth.uid() and the is_admin() function from profiles-and-roles.sql.
-- Processing: it first removes any older rules on these tables, then adds ours, which Postgres
-- checks on every query even if someone calls the Supabase API directly.
-- Outputs: everyone can read feeding times, only admins can see staff shifts or change schedules,
-- and each user can only see and change their own favourites and seen list.

-- 1. Remove older rules on these tables so only the rules in this file apply
do $$
declare
  old_rule record;
begin
  for old_rule in
    select policyname, tablename
    from pg_policies
    where schemaname = 'public'
      and tablename in ('feeding_times', 'staff_shifts', 'favourites', 'seen_animals')
  loop
    execute format('drop policy %I on public.%I', old_rule.policyname, old_rule.tablename);
  end loop;
end;
$$;


-- 2. Turn on RLS
alter table public.feeding_times enable row level security;
alter table public.staff_shifts enable row level security;
alter table public.favourites enable row level security;
alter table public.seen_animals enable row level security;


-- 3. Feeding times: everyone can read, only admins can change
create policy "Anyone can view feeding times"
  on public.feeding_times for select
  to anon, authenticated
  using (true);

create policy "Admins can manage feeding times"
  on public.feeding_times for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));


-- 4. Staff shifts: admins only, for reading and for changes
create policy "Admins can manage staff shifts"
  on public.staff_shifts for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));


-- 5. Favourites: each user can only see, add and remove their own
create policy "Users manage their own favourites"
  on public.favourites for all
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));


-- 6. Seen list ("seen it" checklist): each user can only see, add and remove their own
create policy "Users manage their own seen list"
  on public.seen_animals for all
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
