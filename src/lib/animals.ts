/**
 * File:        src/lib/animals.ts
 * Author(s):   John Leandro Loyao
 * Created:     2026-12-01
 * Project:     WildView - CPRG 306 Project Phase 2, Team TreeBytes
 *
 * Description:
 * This file has the database queries for reading animals, used by the animals API, the animal
 * detail page and the zone pages. Inputs: a Supabase client, plus either the search and filter
 * values for a list or one animal's id. Processing: it builds a Supabase query with only the
 * filters that were given, sorts by name and asks for one page at a time instead of every row.
 * Outputs: a page of animals with the total count, a single animal with its zone, or that animal's
 * feeding times, all typed so the pages know which fields they get.
 */
import type { SupabaseClient } from "@supabase/supabase-js";

// ---------- Types ----------

export type ZoneLink = {
  id: number;
  name: string;
};

// The fields shown on an animal card in the gallery
export type AnimalSummary = {
  id: number;
  name: string;
  species: string | null;
  category: string | null;
  habitat: string | null;
  diet: string | null;
  conservation_status: string | null;
  image_url: string | null;
  on_view_today: boolean;
  zone: ZoneLink | null;
};

// The fields shown on an animal's own page
export type AnimalDetails = AnimalSummary & {
  description: string | null;
  fun_fact: string | null;
};

export type FeedingTime = {
  id: number;
  day_of_week: string;
  feeding_time: string;
  notes: string | null;
};

export type AnimalSearch = {
  search?: string;
  category?: string;
  status?: string;
  zoneId?: number;
  onViewToday?: boolean;
  page: number;
  limit: number;
};

export type AnimalPage = {
  animals: AnimalSummary[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

// ---------- Columns ----------

// zone:zones(id, name) joins the animal's zone through animals.zone_id
const SUMMARY_COLUMNS =
  "id, name, species, category, habitat, diet, conservation_status, image_url, on_view_today, zone:zones(id, name)";

const DETAIL_COLUMNS = `${SUMMARY_COLUMNS}, description, fun_fact`;

// ---------- Queries ----------

// Returns one page of animals that match the search and filters, sorted by name
export async function findAnimals(
  supabase: SupabaseClient,
  options: AnimalSearch,
): Promise<AnimalPage> {
  const { page, limit } = options;

  // count: "exact" also returns how many animals match in total, for the page buttons
  let query = supabase
    .from("animals")
    .select(SUMMARY_COLUMNS, { count: "exact" });

  // Add only the filters the visitor picked
  // The search looks for the text anywhere in the name, species, habitat or diet,
  // so "lion", "savanna" and "fish" all find something
  if (options.search) {
    const pattern = `%${options.search}%`;
    query = query.or(
      `name.ilike.${pattern},species.ilike.${pattern},habitat.ilike.${pattern},diet.ilike.${pattern}`,
    );
  }
  if (options.category) {
    query = query.eq("category", options.category);
  }
  if (options.status) {
    query = query.eq("conservation_status", options.status);
  }
  if (options.zoneId) {
    query = query.eq("zone_id", options.zoneId);
  }
  if (options.onViewToday) {
    query = query.eq("on_view_today", true);
  }

  // Work out which rows belong on this page. Page 1 with 12 per page is rows 0 to 11.
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  const { data, count, error } = await query
    .order("name", { ascending: true })
    .range(from, to)
    .overrideTypes<AnimalSummary[], { merge: false }>();

  // PGRST103 means the page number is past the last page, which is not a real error
  if (error && error.code !== "PGRST103") {
    throw error;
  }

  const total = count ?? 0;

  return {
    animals: data ?? [],
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
}

// Returns one animal with its zone, or null if there is no animal with that id
export async function findAnimalById(
  supabase: SupabaseClient,
  id: number,
): Promise<AnimalDetails | null> {
  const { data, error } = await supabase
    .from("animals")
    .select(DETAIL_COLUMNS)
    .eq("id", id)
    .maybeSingle()
    .overrideTypes<AnimalDetails, { merge: false }>();

  if (error) {
    throw error;
  }

  return data;
}

// Returns an animal's feeding times from earliest to latest.
export async function findFeedingTimes(
  supabase: SupabaseClient,
  animalId: number,
): Promise<FeedingTime[]> {
  const { data, error } = await supabase
    .from("feeding_times")
    .select("id, day_of_week, feeding_time, notes")
    .eq("animal_id", animalId)
    .order("feeding_time", { ascending: true })
    .overrideTypes<FeedingTime[], { merge: false }>();

  // Feeding times are extra information.
  // The animal page can still load if this query fails.
  if (error) {
    console.error("Could not load feeding times:", error.message);
    return [];
  }

  return data ?? [];
}
