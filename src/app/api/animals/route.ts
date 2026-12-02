/*
 * Fernando Lopez (Member 1) - Group 8
 * Dec 2, 2026
 *
 * This API route handles POST requests to /api/animals so admins can add a new animal.
 * Its input is the new animal's details sent as JSON in the request body.
 * It stops right away if the user is not an admin, then checks the details with the Zod animal schema.
 * If everything is valid it saves the animal to the Supabase animals table and sends back the new animal with a 201 status.
 * If the details are wrong it sends back a 400 error, and if an animal with the same name already exists it sends back a 409 error.
 */

import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { animalSchema } from "@/lib/validation/animal";

// adding an animal
export const POST = async (request: Request) => {
  // only admins can add animals
  const { supabase, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  // checks the request body with the zod schema
  const body = await request.json().catch(() => null);
  const result = animalSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { error: result.error.issues[0].message },
      { status: 400 },
    );
  }

  // saves the animal to supabase
  const { data, error } = await supabase
    .from("animals")
    .insert(result.data)
    .select()
    .single();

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