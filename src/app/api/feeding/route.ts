/*
 * WildView - Feeding Times API
 * Patick Bouley (Member 2) - Group 8
 * December 4, 2026
 *
 * This API allows administrators to create feeding schedules.
 * It checks the user's role before accepting a request.
 * The submitted information is validated before saving.
 * Supabase stores the new schedule in the feeding_times table.
 */

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAccessLevel } from "@/lib/profile";

const weekdays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export async function POST(request: Request) {
  const supabase = await createClient();

  // Only administrators can add feeding schedules.
  const accessLevel = await getAccessLevel(supabase);

  if (accessLevel !== "admin") {
    return NextResponse.json(
      { error: "Administrator access required." },
      { status: 403 },
    );
  }

  // Read the data submitted by the form.
  let body;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  const { animal_id, day_of_week, feeding_time, notes } = body;

  // Check that the required fields contain valid values.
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

  // Save the new feeding schedule in Supabase.
  const { error } = await supabase.from("feeding_times").insert({
    animal_id,
    day_of_week,
    feeding_time,
    notes: notes?.trim() || null,
  });

  if (error) {
    return NextResponse.json(
      { error: "Could not save the feeding schedule." },
      { status: 500 },
    );
  }

  return NextResponse.json(
    { message: "Feeding schedule added successfully." },
    { status: 201 },
  );
}
