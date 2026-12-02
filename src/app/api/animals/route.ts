/*
 * Fernando Lopez (Member 1) - Group 8 (POST)
 * John Leandro Loyao (Member 3) - Group 8 (GET)
 * Dec 2, 2026
 *
 * This API route handles /api/animals: GET lists animals for the gallery, and POST lets admins add a new animal.
 * GET takes optional query string values for search, category, status, zone, onView, page and limit, for example /api/animals?category=Bird&page=2.
 * GET checks each value with Zod, removes characters that could break the search, and asks Supabase for one page of matching animals sorted by name.
 * GET sends back the animals, the page number, the page size, the total number of matches and the number of pages, or a 400 or 500 error.
 * POST takes the new animal's details as JSON. It stops right away if the user is not an admin, then checks the details with the Zod animal schema.
 * If everything is valid it saves the animal to the Supabase animals table and sends back the new animal with a 201 status.
 * If the details are wrong it sends back a 400 error, and if an animal with the same name already exists it sends back a 409 error.
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { findAnimals } from "@/lib/animals";
import { CATEGORIES, CONSERVATION_STATUSES } from "@/lib/animal-options";
import { requireAdmin } from "@/lib/auth";
import { animalSchema } from "@/lib/validation/animal";

// ---------- GET /api/animals (John) ----------

// Rules for the query string. Every value is optional, and page and limit come in as text.
const querySchema = z.object({
  search: z.string().trim().max(50, "Search must be 50 characters or less.").optional(),
  category: z.enum(CATEGORIES, "Unknown category.").optional(),
  status: z.enum(CONSERVATION_STATUSES, "Unknown conservation status.").optional(),
  zone: z.coerce.number().int().positive("Unknown zone.").optional(),
  onView: z.enum(["true"], "onView can only be true.").optional(),
  page: z.coerce.number().int().min(1, "Page must be 1 or more.").default(1),
  limit: z.coerce
    .number()
    .int()
    .min(1, "Limit must be from 1 to 48.")
    .max(48, "Limit must be from 1 to 48.")
    .default(12),
});

export async function GET(request: NextRequest) {
  // Copy the query string into an object
  const queryValues: Record<string, string> = {};
  request.nextUrl.searchParams.forEach((value, key) => {
    if (value.trim() !== "") {
      queryValues[key] = value;
    }
  });

  const result = querySchema.safeParse(queryValues);
  if (!result.success) {
    return NextResponse.json({ error: result.error.issues[0].message }, { status: 400 });
  }
  const query = result.data;
  const search = query.search?.replace(/[^\p{L}\p{N}\s'-]/gu, "").trim();

  try {
    const supabase = await createClient();

    const animalPage = await findAnimals(supabase, {
      search,
      category: query.category,
      status: query.status,
      zoneId: query.zone,
      onViewToday: query.onView === "true",
      page: query.page,
      limit: query.limit,
    });

    return NextResponse.json(animalPage);
  } catch (error) {
    console.error("GET /api/animals failed:", error);
    return NextResponse.json(
      { error: "Could not load animals. Please try again." },
      { status: 500 },
    );
  }
}

// ---------- POST /api/animals (Fernando) ----------

// adding an animal
export const POST = async (request: Request) => {
  // only admins can add animals
  const { supabase, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  // checks the request body with the zod schema
  const body = await request.json().catch(() => null);
  const result = animalSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json({ error: result.error.issues[0].message }, { status: 400 });
  }

  // saves the animal to supabase
  const { data, error } = await supabase.from("animals").insert(result.data).select().single();

  // 23505 is the code supabase gives when the name is already taken
  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { error: "An animal with this name already exists." },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { error: "Could not save the animal. Please try again." },
      { status: 500 },
    );
  }

  return NextResponse.json(data, { status: 201 });
};
