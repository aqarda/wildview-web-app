/*
 * WildView - Seen Animals API
 * Patrick Bouley (Member 2) - Group 8
 * December 5, 2026
 *
 * This API lets signed-in users track animals they have seen.
 * POST marks an animal as seen.
 * DELETE removes the animal from the seen checklist.
 * Supabase Auth identifies the user for both operations.
 */

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Read the animal ID from the request.
async function getAnimalId(request: Request) {
  try {
    const body = await request.json();

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body) ||
      !Number.isSafeInteger(body.animal_id) ||
      body.animal_id <= 0
    ) {
      return null;
    }

    return body.animal_id as number;
  } catch {
    return null;
  }
}

// Mark an animal as seen.
export async function POST(request: Request) {
  const supabase = await createClient();

  // Identify the signed-in user.
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: "Please sign in first." },
      { status: 401 },
    );
  }

  const animalId = await getAnimalId(request);

  if (animalId === null) {
    return NextResponse.json({ error: "Invalid animal ID." }, { status: 400 });
  }

  // Save this animal in the user's personal seen list.
  const { error } = await supabase.from("seen_animals").insert({
    user_id: user.id,
    animal_id: animalId,
  });

  // A duplicate means this animal was already marked as seen.
  if (error && error.code !== "23505") {
    return NextResponse.json(
      { error: "Failed to mark animal as seen." },
      { status: 500 },
    );
  }

  return NextResponse.json({
    message: "Animal marked as seen.",
  });
}

// Mark an animal as not seen.
export async function DELETE(request: Request) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: "Please sign in first." },
      { status: 401 },
    );
  }

  const animalId = await getAnimalId(request);

  if (animalId === null) {
    return NextResponse.json({ error: "Invalid animal ID." }, { status: 400 });
  }

  // Remove only the current user's record for this animal.
  const { error } = await supabase
    .from("seen_animals")
    .delete()
    .eq("user_id", user.id)
    .eq("animal_id", animalId);

  if (error) {
    return NextResponse.json(
      { error: "Failed to update seen checklist." },
      { status: 500 },
    );
  }

  return NextResponse.json({
    message: "Animal marked as not seen.",
  });
}
