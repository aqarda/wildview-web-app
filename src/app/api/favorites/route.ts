/*
 * WildView - Favourites API
 * Patrick Bouley (Member 2) - Group 8
 * December 5, 2026
 *
 * This API lets signed-in users add and remove favourite animals.
 * Supabase Auth identifies the current user.
 * POST adds an animal to the user's favourites.
 * DELETE removes an animal from the user's favourites.
 * Row-Level Security protects each user's saved records.
 */

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Read and validate the animal ID submitted by the button.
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

// POST - Add an animal to favourites.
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

  // Save the animal under the current user's account.
  // Upsert prevents duplicate favourites when clicked more than once.
  const { error } = await supabase.from("favourites").upsert(
    {
      user_id: user.id,
      animal_id: animalId,
    },
    {
      onConflict: "user_id,animal_id",
    },
  );

  if (error) {
    return NextResponse.json(
      { error: "Failed to save favourite." },
      { status: 500 },
    );
  }

  return NextResponse.json(
    { message: "Animal added to favourites." },
    { status: 201 },
  );
}

// DELETE - Remove an animal from favourites.
export async function DELETE(request: Request) {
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

  // Remove only this user's favourite for the selected animal.
  const { error } = await supabase
    .from("favourites")
    .delete()
    .eq("user_id", user.id)
    .eq("animal_id", animalId);

  if (error) {
    return NextResponse.json(
      { error: "Failed to remove favourite." },
      { status: 500 },
    );
  }

  return NextResponse.json({
    message: "Animal removed from favourites.",
  });
}
