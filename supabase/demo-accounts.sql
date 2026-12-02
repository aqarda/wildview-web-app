-- File:        supabase/demo-accounts.sql
-- Author(s):   John Leandro Loyao
-- Created:     2026-12-01
-- Project:     WildView - CPRG 306 Project Phase 2, Team TreeBytes
--
-- Description:
-- This script turns one of our two demo accounts into an admin so the app can be tested
-- with all three access levels: guest, registered user and admin.
-- Inputs: two accounts made first in the Supabase dashboard (steps below).
-- Processing: it changes the role of the admin demo account from user to admin, then lists
-- every profile so we can check the roles.
-- Outputs: one admin account, one regular user account, and a table of all profiles and roles.

update public.profiles
set role = 'admin'
where email = 'admin@wildview.test';

select email, display_name, role, created_at
from public.profiles
order by role, email;
