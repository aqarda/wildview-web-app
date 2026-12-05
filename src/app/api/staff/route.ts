/*
 * WildView - Staff Scheduling API
 * Member 2 - Group 8
 * December 4, 2026
 *
 * This API lets administrators create staff shifts.
 * It verifies administrator access before processing requests.
 * Submitted shift information is validated before saving.
 * Supabase stores the record in the staff_shifts table.
 */

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAccessLevel } from "@/lib/profile";

export async function POST(request: Request) {
  const supabase = await createClient();

  // Only administrators can add staff shifts.
  const accessLevel = await getAccessLevel(supabase);

  if (accessLevel !== "admin") {
    return NextResponse.json(
      { error: "Administrator access required." },
      { status: 403 },
    );
  }

  // Read the submitted form information.
  let body;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  // Ensure that the request contains an object.
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { error: "Invalid shift information." },
      { status: 400 },
    );
  }

  const { staff_name, shift_date, start_time, end_time, zone_id, notes } = body;

  // Check that the date is a real calendar date.
  const validDate =
    typeof shift_date === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(shift_date) &&
    !Number.isNaN(Date.parse(shift_date)) &&
    new Date(shift_date).toISOString().slice(0, 10) === shift_date;

  // Check that the shift times are valid.
  const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

  const validTimes =
    typeof start_time === "string" &&
    typeof end_time === "string" &&
    timePattern.test(start_time) &&
    timePattern.test(end_time) &&
    end_time > start_time;

  // Validate the submitted fields.
  if (
    typeof staff_name !== "string" ||
    staff_name.trim().length === 0 ||
    staff_name.trim().length > 100 ||
    !validDate ||
    !validTimes ||
    (zone_id !== null && (!Number.isSafeInteger(zone_id) || zone_id <= 0)) ||
    (notes != null && (typeof notes !== "string" || notes.length > 500))
  ) {
    return NextResponse.json(
      { error: "Invalid staff shift information." },
      { status: 400 },
    );
  }

  // Save the new staff shift to Supabase.
  const { error } = await supabase.from("staff_shifts").insert({
    staff_name: staff_name.trim(),
    shift_date,
    start_time,
    end_time,
    zone_id,
    notes: notes?.trim() || null,
  });

  if (error) {
    return NextResponse.json(
      { error: "Could not save staff shift." },
      { status: 500 },
    );
  }

  return NextResponse.json(
    { message: "Staff shift added successfully." },
    { status: 201 },
  );
}
