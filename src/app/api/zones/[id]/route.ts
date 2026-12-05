/**
 * File:        src/app/api/zones/[id]/route.ts
 * Author(s):   John Leandro Loyao
 * Created:     2026-12-01
 * Project:     WildView - CPRG 306 Project Phase 2, Team TreeBytes
 *
 * Description:
 * This route handler reads one zone (GET), replaces a zone's details (PUT) and deletes a zone
 * (DELETE). Inputs: the zone id from the address, a JSON body with name, description, map_x and
 * map_y for PUT, and the admin's login cookies for PUT and DELETE. Processing: it checks the id,
 * checks that the user is an admin for PUT and DELETE, checks the body with Zod, and before a
 * delete counts the zone's animals, then updates or deletes the row in Supabase. Outputs: JSON
 * with the zone or a short message, or an error with
 * status 400, 401, 403, 404, 409 (name taken, or the zone still has animals) or 500.
 */
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkAdmin } from "@/lib/profile";
import { parseId } from "@/lib/parse-id";
import { findZoneById, ZONE_COLUMNS, zoneSchema } from "@/lib/zones";

type RouteParams = { params: Promise<{ id: string }> };

const notFound = () => NextResponse.json({ error: "Zone not found." }, { status: 404 });

// ---------- GET /api/zones/[id] ----------

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const zoneId = parseId((await params).id);
  if (zoneId === null) {
    return notFound();
  }

  try {
    const supabase = await createClient();
    const zone = await findZoneById(supabase, zoneId);
    return zone ? NextResponse.json({ zone }) : notFound();
  } catch (error) {
    console.error("GET /api/zones/[id] failed:", error);
    return NextResponse.json(
      { error: "Could not load this zone. Please try again." },
      { status: 500 },
    );
  }
}

// ---------- PUT /api/zones/[id] (admins only) ----------

// PUT replaces all of the zone's details, so the form always sends every field
export async function PUT(request: NextRequest, { params }: RouteParams) {
  const zoneId = parseId((await params).id);
  if (zoneId === null) {
    return notFound();
  }

  try {
    const supabase = await createClient();

    const notAllowed = await checkAdmin(supabase);
    if (notAllowed) {
      return notAllowed;
    }

    const body = await request.json().catch(() => null);
    const result = zoneSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({ error: result.error.issues[0].message }, { status: 400 });
    }

    // maybeSingle() gives null instead of an error when no zone has this id
    const { data: zone, error } = await supabase
      .from("zones")
      .update(result.data)
      .eq("id", zoneId)
      .select(ZONE_COLUMNS)
      .maybeSingle();

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { error: "A zone with this name already exists." },
          { status: 409 },
        );
      }
      throw error;
    }

    return zone ? NextResponse.json({ zone }) : notFound();
  } catch (error) {
    console.error("PUT /api/zones/[id] failed:", error);
    return NextResponse.json(
      { error: "Could not save the zone. Please try again." },
      { status: 500 },
    );
  }
}

// ---------- DELETE /api/zones/[id] (admins only) ----------

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  const zoneId = parseId((await params).id);
  if (zoneId === null) {
    return notFound();
  }

  try {
    const supabase = await createClient();

    const notAllowed = await checkAdmin(supabase);
    if (notAllowed) {
      return notAllowed;
    }

        // Count the animals in this zone first. The database would let the zone be deleted and
    // leave its animals without a zone, so we stop it here instead.
    const { count, error: countError } = await supabase
      .from("animals")
      .select("id", { count: "exact", head: true })
      .eq("zone_id", zoneId);

    if (countError) {
      throw countError;
    }

    if (count && count > 0) {
      return NextResponse.json(
        { error: "This zone still has animals in it. Move them to another zone first." },
        { status: 409 },
      );
    }

    const { data: deletedRows, error } = await supabase
      .from("zones")
      .delete()
      .eq("id", zoneId)
      .select("id");

    if (error) {
      throw error;
    }

    if (deletedRows.length === 0) {
      return notFound();
    }

    return NextResponse.json({ message: "Zone deleted." });
  } catch (error) {
    console.error("DELETE /api/zones/[id] failed:", error);
    return NextResponse.json(
      { error: "Could not delete the zone. Please try again." },
      { status: 500 },
    );
  }
}
