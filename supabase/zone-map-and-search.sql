-- File:        supabase/zone-map-and-search.sql
-- Author(s):   John Leandro Loyao
-- Created:     2026-12-01    Last updated: 2026-12-02
-- Project:     WildView - CPRG 306 Project Phase 2, Team TreeBytes
--
-- Description:
-- This script adds what the zones map and the animal search need on top of the main tables.
-- Inputs: the zones and animals tables created by tables.sql.
-- Processing: it adds two map position columns to zones and adds indexes to animals so
-- searching by name, species, habitat or diet and filtering by zone stay fast as more animals are added.
-- Outputs: zones.map_x and zones.map_y (0 to 100, as a percent of the map's width and height)
-- and five indexes on the animals table.


-- 1. Where each zone sits on the zoo map
-- map_x goes from 0 (left edge) to 100 (right edge), map_y from 0 (top) to 100 (bottom).
-- Admins set these on the Manage zones page. A zone without them is listed but not shown on the map.
alter table public.zones
  add column if not exists map_x smallint check (map_x between 0 and 100),
  add column if not exists map_y smallint check (map_y between 0 and 100);


-- 2. Search indexes
-- pg_trgm lets Postgres use an index for searches like "name contains 'lion'".
create extension if not exists pg_trgm with schema extensions;

create index if not exists animals_name_search_idx
  on public.animals using gin (name extensions.gin_trgm_ops);

create index if not exists animals_species_search_idx
  on public.animals using gin (species extensions.gin_trgm_ops);

create index if not exists animals_habitat_search_idx
  on public.animals using gin (habitat extensions.gin_trgm_ops);

create index if not exists animals_diet_search_idx
  on public.animals using gin (diet extensions.gin_trgm_ops);

-- Used by the zone filter and by each zone's page
create index if not exists animals_zone_id_idx
  on public.animals (zone_id);
