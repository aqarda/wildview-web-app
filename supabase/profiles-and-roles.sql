-- File:        supabase/profiles-and-roles.sql
-- Author(s):   John Leandro Loyao
-- Created:     2026-12-01
-- Project:     WildView - CPRG 306 Project Phase 2, Team TreeBytes
--
-- Description:
-- This script gives every WildView account a profile with a role, which is either user or admin.
-- Inputs: new rows in auth.users, which Supabase Auth adds every time someone signs up.
-- Processing: a trigger copies each new account into public.profiles with the role set to user,
-- and the is_admin() function checks the role of whoever is sending a request.
-- Outputs: the profiles table, the sign-up trigger and the is_admin() function that the
-- security rules in security-rules.sql use.

-- 1. Profiles table
-- One row per account. The id is the same id Supabase Auth gives the account.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  display_name text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);


-- 2. Make a profile automatically when someone signs up
-- The role is never read from the sign-up form, so every new account starts as a regular user.
-- display_name comes from the sign-up form if it sends one in options.data.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (new.id, new.email, new.raw_user_meta_data ->> 'display_name');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


-- 3. Add profiles for any accounts made before this script was run
insert into public.profiles (id, email)
select id, email from auth.users
on conflict (id) do nothing;


-- 4. Check if the person sending the request is an admin
-- security definer lets this function read profiles directly. Without it, the profiles
-- rules would call is_admin() again and Postgres would loop.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;


-- 5. Lock the role column
-- Signed-in users may change their display name, but nobody can change a role from the app.
-- Roles are only changed by the team in the SQL Editor (see demo-accounts.sql).
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (display_name) on public.profiles to authenticated;
