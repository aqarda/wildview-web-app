/*
 * Fernando Lopez (Member 1) - Group 8
 * Dec 4, 2026
 *
 * This is the Add animal page at /admin/animals/new.
 * Its input is the visitor's login cookies.
 * Guests are sent to the log-in page and regular users to the home page.
 * For admins it loads the zones for the dropdown.
 * It shows an empty AnimalForm.
 */

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AnimalForm from "@/components/admin/animals/AnimalForm";
import { getAccessLevel } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Add animal | WildView",
};

const NewAnimalPage = async () => {
  // only admins can see this page
  const supabase = await createClient();
  const accessLevel = await getAccessLevel(supabase);

  if (accessLevel === "guest") {
    redirect("/login");
  }
  if (accessLevel !== "admin") {
    redirect("/");
  }

  // zones for the dropdown
  const { data: zones } = await supabase
    .from("zones")
    .select("id, name")
    .order("name");

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold text-foreground">Add animal</h1>
      <p className="mt-2 mb-6 text-muted">
        Fill in the animal&apos;s details and add a photo.
      </p>

      <AnimalForm zones={zones ?? []} />
    </div>
  );
};

export default NewAnimalPage;
