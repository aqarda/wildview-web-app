/*
 * WildView - Edit Feeding Schedule Page
 * Patick Bouley (Member 2) - Group 8
 * December 4, 2026
 *
 * This page lets administrators edit existing feeding schedules.
 * It checks administrator access before loading the information.
 * The selected feeding schedule is retrieved from Supabase.
 * The existing animal records are loaded for the dropdown.
 * Both are passed to the reusable FeedingForm component.
 */

import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getAccessLevel } from "@/lib/profile";
import FeedingForm from "@/components/admin/feeding/FeedingForm";

// Next.js provides the selected schedule ID through the URL.
type EditFeedingPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditFeedingPage({
  params,
}: EditFeedingPageProps) {
  const supabase = await createClient();

  // Check whether the user is an administrator.
  const accessLevel = await getAccessLevel(supabase);

  if (accessLevel === "guest") {
    redirect("/login");
  }

  if (accessLevel !== "admin") {
    redirect("/");
  }

  // Get the feeding schedule ID from the URL.
  const { id } = await params;
  const feedingId = Number(id);

  if (!Number.isSafeInteger(feedingId) || feedingId <= 0) {
    notFound();
  }

  // Retrieve the selected feeding schedule.
  const { data: feeding, error: feedingError } = await supabase
    .from("feeding_times")
    .select("id, animal_id, day_of_week, feeding_time, notes")
    .eq("id", feedingId)
    .maybeSingle();

  if (feedingError) {
    throw new Error("Failed to load feeding schedule.");
  }

  // Display the 404 page if the schedule does not exist.
  if (!feeding) {
    notFound();
  }

  // Retrieve animals for the form's dropdown.
  const { data: animals, error: animalsError } = await supabase
    .from("animals")
    .select("id, name")
    .order("name", { ascending: true });

  if (animalsError) {
    throw new Error("Failed to load animals.");
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      {/* Back link */}
      <Link
        href="/admin/feeding"
        className="text-sm font-medium text-primary hover:underline"
      >
        Back to Feeding Schedules
      </Link>

      <h1 className="mt-6 mb-6 text-3xl font-bold text-foreground">
        Edit Feeding Schedule
      </h1>

      {/* Reuse the existing form with the selected feeding data. */}
      <FeedingForm animals={animals ?? []} initialFeeding={feeding} />
    </div>
  );
}
