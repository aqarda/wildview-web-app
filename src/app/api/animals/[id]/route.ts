import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { animalSchema, animalUpdateSchema } from "@/lib/validation/animal";

type RouteParams = { params: Promise<{ id: string }> };

function parseId(id: string) {
  const animalId = Number(id);
  return Number.isInteger(animalId) && animalId > 0 ? animalId : null;
}

export async function GET(request: Request, { params }: RouteParams) {
  const animalId = parseId((await params).id);
  if (!animalId) {
    return NextResponse.json({ error: "Invalid animal id" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("animals")
    .select("*, zones(id, name)")
    .eq("id", animalId)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (!data) {
    return NextResponse.json({ error: "Animal not found" }, { status: 404 });
  }

  return NextResponse.json(data);
}

async function updateAnimal(
  request: Request,
  { params }: RouteParams,
  schema: z.ZodType<object>
) {
  const { supabase, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const animalId = parseId((await params).id);
  if (!animalId) {
    return NextResponse.json({ error: "Invalid animal id" }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const result = schema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { error: result.error.issues[0].message },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("animals")
    .update(result.data)
    .eq("id", animalId)
    .select()
    .maybeSingle();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { error: "An animal with that name already exists" },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (!data) {
    return NextResponse.json({ error: "Animal not found" }, { status: 404 });
  }

  return NextResponse.json(data);
}

export async function PUT(request: Request, context: RouteParams) {
  return updateAnimal(request, context, animalSchema);
}

export async function PATCH(request: Request, context: RouteParams) {
  return updateAnimal(request, context, animalUpdateSchema);
}

export async function DELETE(request: Request, { params }: RouteParams) {
  const { supabase, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const animalId = parseId((await params).id);
  if (!animalId) {
    return NextResponse.json({ error: "Invalid animal id" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("animals")
    .delete()
    .eq("id", animalId)
    .select();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (data.length === 0) {
    return NextResponse.json({ error: "Animal not found" }, { status: 404 });
  }

  return NextResponse.json({ message: "Animal deleted" });
}