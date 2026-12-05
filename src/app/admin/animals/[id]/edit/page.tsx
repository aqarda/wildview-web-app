/*
 * Fernando Lopez (Member 1) - Group 8
 * Dec 4, 2026
 *
 * This is the Edit animal page at /admin/animals/[id]/edit.
 * Its inputs are the animal id from the URL and the visitor's login cookies.
 * Guests are sent to the log-in page and regular users to the home page.
 * It shows the not found page if the animal does not exist.
 * For admins it shows the AnimalForm filled in with the animal's details and photo.
 */

import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import AnimalForm from "@/components/admin/animals/AnimalForm";
import { parseId } from "@/lib/parse-id";
import { getAccessLevel } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Edit animal | WildView",
};

// props
type EditAnimalPageProps = {
  params: Promise<{ id: string }>;
};

const EditAnimalPage = async ({ params }: EditAnimalPageProps) => {
  // only admins can see this page
  const supabase = await createClient();
  const accessLevel = await getAccessLevel(supabase);

  if (accessLevel === "guest") {
    redirect("/login");
  }
  if (accessLevel !== "admin") {
    redirect("/");
  }

  const animalId = parseId((await params).id);
  if (!animalId) {
    notFound();
  }

  // the animal being edited
  const { data: animal } = await supabase
    .from("animals")
    .select(
      "id, name, species, category, description, diet, habitat, conservation_status, fun_fact, image_url, on_view_today, zone_id",
    )
    .eq("id", animalId)
    .maybeSingle();

  if (!animal) {
    notFound();
  }

  // zones for the dropdown
  const { data: zones } = await supabase
    .from("zones")
    .select("id, name")
    .order("name");

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold text-foreground">Edit {animal.name}</h1>
      <p className="mt-2 mb-6 text-muted">
        Change the details or photo, then save.
      </p>

      <AnimalForm zones={zones ?? []} animal={animal} />
    </div>
  );
};

export default EditAnimalPage;
