/*
 * WildView - Feeding Schedule API
 * Patick Bouley (Member 2) - Group 8
 * December 4, 2026
 *
 * This API allows administrators to edit or delete feeding schedules.
 * It checks the user's access level before changing any records.
 * PATCH validates and updates the selected feeding schedule.
 * DELETE removes the selected schedule from Supabase.
 * Both methods return a response indicating success or failure.
 */

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAccessLevel } from "@/lib/profile";

// Valid weekday names used by the database.
const weekdays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

// Next.js provides the schedule ID through the route.
type RouteContext = {
  params: Promise<{ id: string }>;
};

// Update an existing feeding schedule.
export async function PATCH(request: Request, context: RouteContext) {
  const supabase = await createClient();

  // Only administrators can update feeding schedules.
  const accessLevel = await getAccessLevel(supabase);

  if (accessLevel !== "admin") {
    return NextResponse.json(
      { error: "Administrator access required." },
      { status: 403 },
    );
  }

  // Get the selected schedule ID from the URL.
  const { id } = await context.params;
  const feedingId = Number(id);

  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(feedingId)) {
    return NextResponse.json(
      { error: "Invalid feeding schedule ID." },
      { status: 400 },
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

  // Make sure the submitted information is an object.
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { error: "Invalid feeding schedule information." },
      { status: 400 },
    );
  }

  const { animal_id, day_of_week, feeding_time, notes } = body;

  // Validate the fields before updating the database.
  if (
    !Number.isSafeInteger(animal_id) ||
    animal_id <= 0 ||
    !weekdays.includes(day_of_week) ||
    typeof feeding_time !== "string" ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(feeding_time) ||
    (notes != null && (typeof notes !== "string" || notes.length > 500))
  ) {
    return NextResponse.json(
      { error: "Invalid feeding schedule information." },
      { status: 400 },
    );
  }

  // Update only the feeding schedule matching the ID.
  const { data, error } = await supabase
    .from("feeding_times")
    .update({
      animal_id,
      day_of_week,
      feeding_time,
      notes: notes?.trim() || null,
    })
    .eq("id", feedingId)
    .select("id")
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Failed to update feeding schedule." },
      { status: 500 },
    );
  }

  // Return 404 if the schedule does not exist.
  if (!data) {
    return NextResponse.json(
      { error: "Feeding schedule not found." },
      { status: 404 },
    );
  }

  return NextResponse.json({
    message: "Feeding schedule updated successfully.",
  });
}

// Delete an existing feeding schedule.
export async function DELETE(request: Request, context: RouteContext) {
  const supabase = await createClient();

  // Only administrators can delete feeding schedules.
  const accessLevel = await getAccessLevel(supabase);

  if (accessLevel !== "admin") {
    return NextResponse.json(
      { error: "Administrator access required." },
      { status: 403 },
    );
  }

  // Get the schedule ID from the URL.
  const { id } = await context.params;
  const feedingId = Number(id);

  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(feedingId)) {
    return NextResponse.json(
      { error: "Invalid feeding schedule ID." },
      { status: 400 },
    );
  }

  // Delete the feeding schedule with the matching ID.
  const { data, error } = await supabase
    .from("feeding_times")
    .delete()
    .eq("id", feedingId)
    .select("id")
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Failed to delete feeding schedule." },
      { status: 500 },
    );
  }

  // Return 404 if the schedule does not exist.
  if (!data) {
    return NextResponse.json(
      { error: "Feeding schedule not found." },
      { status: 404 },
    );
  }

  return NextResponse.json({
    message: "Feeding schedule deleted successfully.",
  });
}
