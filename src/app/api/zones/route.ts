/**
 * File:        src/app/api/zones/route.ts
 * Author(s):   John Leandro Loyao
 * Created:     2026-12-01
 * Project:     WildView - CPRG 306 Project Phase 2, Team TreeBytes
 *
 * Description:
 * This route handler lists the zoo zones (GET) and lets admins add a new zone (POST). Inputs: for
 * POST, a JSON body with name, description, map_x and map_y, plus the admin's login cookies.
 * Processing: GET reads every zone with its animal count; POST checks that the user is an admin,
 * checks the body with Zod, then saves the zone in Supabase, where the security rules check the
 * admin role a second time. Outputs: JSON with the zones or the new zone, or an error with status
 * 400 (bad data), 401 (not logged in), 403 (not an admin), 409 (name taken) or 500.
 */
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkAdmin } from "@/lib/profile";
import { findZones, ZONE_COLUMNS, zoneSchema } from "@/lib/zones";

// ---------- GET /api/zones ----------

export async function GET() {
  try {
    const supabase = await createClient();
    const zones = await findZones(supabase);
    return NextResponse.json({ zones });
  } catch (error) {
    console.error("GET /api/zones failed:", error);
    return NextResponse.json({ error: "Could not load zones. Please try again." }, { status: 500 });
  }
}

// ---------- POST /api/zones (admins only) ----------

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Only admins can add zones
    const notAllowed = await checkAdmin(supabase);
    if (notAllowed) {
      return notAllowed;
    }

    // Check the form data
    const body = await request.json().catch(() => null);
    const result = zoneSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({ error: result.error.issues[0].message }, { status: 400 });
    }

    // Save the zone and send back the saved row
    const { data: zone, error } = await supabase
      .from("zones")
      .insert(result.data)
      .select(ZONE_COLUMNS)
      .single();

    if (error) {
      // 23505 means another zone already has this name
      if (error.code === "23505") {
        return NextResponse.json(
          { error: "A zone with this name already exists." },
          { status: 409 },
        );
      }
      throw error;
    }

    return NextResponse.json({ zone }, { status: 201 });
  } catch (error) {
    console.error("POST /api/zones failed:", error);
    return NextResponse.json(
      { error: "Could not add the zone. Please try again." },
      { status: 500 },
    );
  }
}
