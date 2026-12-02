/**
 * File:        src/lib/zones.ts
 * Author(s):   John Leandro Loyao
 * Created:     2026-12-01
 * Project:     WildView - CPRG 306 Project Phase 2, Team TreeBytes
 *
 * Description:
 * This file has the zone types, the database queries for reading zones and the rules for the
 * zone form. Inputs: a Supabase client, a zone id, or the name, description and map position an
 * admin typed in. Processing: it reads zones sorted by name with a count of the animals in each,
 * and uses Zod to check that a new or edited zone has a sensible name and a map position from
 * 0 to 100. Outputs: lists of zones, a single zone, and the checked zone data ready to save.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

// ---------- Types ----------

export type Zone = {
  id: number;
  name: string;
  description: string | null;
  map_x: number | null;
  map_y: number | null;
};

export type ZoneWithCount = Zone & {
  animal_count: number;
};

export const ZONE_COLUMNS = "id, name, description, map_x, map_y";

// ---------- Form rules ----------

// A map position is optional, but if one is given it must be a whole number from 0 to 100
const mapPosition = z
  .number("Map position must be a number.")
  .int("Map position must be a whole number.")
  .min(0, "Map position must be between 0 and 100.")
  .max(100, "Map position must be between 0 and 100.")
  .nullable()
  .default(null);

// Checked on the server before a zone is added (POST) or replaced (PUT)
export const zoneSchema = z.object({
  name: z
    .string("Zone name is required.")
    .trim()
    .min(2, "Zone name must be at least 2 characters.")
    .max(60, "Zone name must be 60 characters or less."),
  description: z
    .string()
    .trim()
    .max(500, "Description must be 500 characters or less.")
    .default(""),
  map_x: mapPosition,
  map_y: mapPosition,
});

// ---------- Queries ----------

// Returns every zone sorted by name, with the number of animals in each one
export async function findZones(supabase: SupabaseClient): Promise<ZoneWithCount[]> {
  // animals(count) counts the animals whose zone_id points to each zone
  const { data, error } = await supabase
    .from("zones")
    .select(`${ZONE_COLUMNS}, animals(count)`)
    .order("name", { ascending: true })
    .overrideTypes<(Zone & { animals: { count: number }[] })[], { merge: false }>();

  if (error) {
    throw error;
  }

  return (data ?? []).map(({ animals, ...zone }) => ({
    ...zone,
    animal_count: animals[0]?.count ?? 0,
  }));
}

// Returns one zone, or null if there is no zone with that id
export async function findZoneById(supabase: SupabaseClient, id: number): Promise<Zone | null> {
  const { data, error } = await supabase
    .from("zones")
    .select(ZONE_COLUMNS)
    .eq("id", id)
    .maybeSingle()
    .overrideTypes<Zone, { merge: false }>();

  if (error) {
    throw error;
  }

  return data;
}
