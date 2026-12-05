/*
 * Fernando Lopez (Member 1) - Group 8
 * Dec 2, 2026
 *
 * This API route handles requests for one animal at /api/animals/[id].
 * Its inputs are the animal id from the URL, and for PUT and PATCH the new details sent as JSON in the request body.
 * GET is open to everyone and sends back the animal with its zone, while PUT, PATCH and DELETE stop right away if the user is not an admin.
 * PUT replaces the whole animal so every required field must be sent, and PATCH only changes the fields that are sent.
 * DELETE also removes the animal's photo from Supabase Storage.
 * Each request sends back the animal or a success message, or an error like 400 for a bad id, 404 if the animal does not exist and 409 for a duplicate name.
 */

import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PHOTO_BUCKET, getPhotoPath } from "@/lib/photos";
import { animalSchema, animalUpdateSchema } from "@/lib/validation/animal";

// props
type RouteParams = { params: Promise<{ id: string }> };

// turns the id from the url into a number, or null if it is not a valid id
const parseId = (id: string) => {
  const animalId = Number(id);
  return Number.isInteger(animalId) && animalId > 0 ? animalId : null;
};

// getting one animal
export const GET = async (request: Request, { params }: RouteParams) => {
  const animalId = parseId((await params).id);
  if (!animalId) {
    return NextResponse.json({ error: "Invalid animal id." }, { status: 400 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("animals")
    .select("*, zones(id, name)")
    .eq("id", animalId)
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Could not load the animal. Please try again." },
      { status: 500 },
    );
  }
  if (!data) {
    return NextResponse.json({ error: "Animal not found." }, { status: 404 });
  }

  return NextResponse.json(data);
};

// updating an animal, PUT and PATCH both use this with a different schema
const updateAnimal = async (
  request: Request,
  { params }: RouteParams,
  schema: z.ZodType<object>,
) => {
  // only admins can change animals
  const { supabase, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const animalId = parseId((await params).id);
  if (!animalId) {
    return NextResponse.json({ error: "Invalid animal id." }, { status: 400 });
  }

  // checks the request body with the zod schema
  const body = await request.json().catch(() => null);
  const result = schema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { error: result.error.issues[0].message },
      { status: 400 },
    );
  }

  // saves the changes to supabase
  const { data, error } = await supabase
    .from("animals")
    .update(result.data)
    .eq("id", animalId)
    .select()
    .maybeSingle();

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

  // supabase gives back nothing when the animal does not exist
  if (!data) {
    return NextResponse.json({ error: "Animal not found." }, { status: 404 });
  }

  return NextResponse.json(data);
};

// replacing a whole animal
export const PUT = async (request: Request, context: RouteParams) => {
  return updateAnimal(request, context, animalSchema);
};

// changing only some fields
export const PATCH = async (request: Request, context: RouteParams) => {
  return updateAnimal(request, context, animalUpdateSchema);
};

// deleting an animal
export const DELETE = async (request: Request, { params }: RouteParams) => {
  // only admins can delete animals
  const { supabase, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const animalId = parseId((await params).id);
  if (!animalId) {
    return NextResponse.json({ error: "Invalid animal id." }, { status: 400 });
  }

  // deletes the row and asks supabase to send back what it deleted
  const { data, error } = await supabase
    .from("animals")
    .delete()
    .eq("id", animalId)
    .select("id, image_url");

  if (error) {
    return NextResponse.json(
      { error: "Could not delete the animal. Please try again." },
      { status: 500 },
    );
  }

  // an empty result means the animal was not found
  if (data.length === 0) {
    return NextResponse.json({ error: "Animal not found." }, { status: 404 });
  }

  // removes the animal's photo too, the animal is already gone so a failure here is ignored
  const photoPath = getPhotoPath(data[0].image_url);
  if (photoPath) {
    await supabase.storage.from(PHOTO_BUCKET).remove([photoPath]);
  }

  return NextResponse.json({ message: "Animal deleted." });
};