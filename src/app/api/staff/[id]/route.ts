/*
 * WildView - Staff Shift API
 * Member 2 - Group 8
 * December 4, 2026
 *
 * This API allows administrators to edit an existing staff shift.
 * It checks administrator access before processing the request.
 * PATCH validates the submitted shift information.
 * The matching staff shift is updated in Supabase.
 * The API returns a success or error response.
 */

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAccessLevel } from "@/lib/profile";

// Next.js provides the shift ID through the URL.
type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  const supabase = await createClient();

  // Only administrators can edit staff shifts.
  const accessLevel = await getAccessLevel(supabase);

  if (accessLevel !== "admin") {
    return NextResponse.json(
      { error: "Administrator access required." },
      { status: 403 },
    );
  }

  // Get the selected shift ID.
  const { id } = await context.params;
  const shiftId = Number(id);

  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(shiftId)) {
    return NextResponse.json(
      { error: "Invalid staff shift ID." },
      { status: 400 },
    );
  }

  // Read the submitted information.
  let body;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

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

  // Check the start and end times.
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

  // Update only the selected staff shift.
  const { data, error } = await supabase
    .from("staff_shifts")
    .update({
      staff_name: staff_name.trim(),
      shift_date,
      start_time,
      end_time,
      zone_id,
      notes: notes?.trim() || null,
    })
    .eq("id", shiftId)
    .select("id")
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Failed to update staff shift." },
      { status: 500 },
    );
  }

  // The selected shift may have been deleted already.
  if (!data) {
    return NextResponse.json(
      { error: "Staff shift not found." },
      { status: 404 },
    );
  }

  return NextResponse.json({
    message: "Staff shift updated successfully.",
  });
}

/*
 * DELETE - Remove an existing staff shift.
 *
 * Only administrators can delete shifts.
 * The shift ID comes from the URL.
 * Supabase deletes the matching database record.
 */
export async function DELETE(request: Request, context: RouteContext) {
  const supabase = await createClient();

  // Only administrators can delete staff shifts.
  const accessLevel = await getAccessLevel(supabase);

  if (accessLevel !== "admin") {
    return NextResponse.json(
      { error: "Administrator access required." },
      { status: 403 },
    );
  }

  // Get the selected shift ID from the URL.
  const { id } = await context.params;
  const shiftId = Number(id);

  // Check that the ID is a valid positive integer.
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(shiftId)) {
    return NextResponse.json(
      { error: "Invalid staff shift ID." },
      { status: 400 },
    );
  }

  // Delete only the shift matching this ID.
  const { data, error } = await supabase
    .from("staff_shifts")
    .delete()
    .eq("id", shiftId)
    .select("id")
    .maybeSingle();

  // Check for a database error.
  if (error) {
    return NextResponse.json(
      { error: "Failed to delete staff shift." },
      { status: 500 },
    );
  }

  // The shift may have already been deleted.
  if (!data) {
    return NextResponse.json(
      { error: "Staff shift not found." },
      { status: 404 },
    );
  }

  return NextResponse.json({
    message: "Staff shift deleted successfully.",
  });
}
