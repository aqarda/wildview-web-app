/*
 * WildView - Manage Feeding Times
 * Patrick Bouley (Member 2) - Group 8
 * December 4, 2026
 *
 * This page displays animal feeding schedules for administrators.
 * It checks the user's access level before showing the page.
 * Feeding information is retrieved from Supabase, including
 * related animal names and zoo zones.
 * Administrators can add, edit, and delete feeding schedules.
 * The feeding schedule list supports filtering by weekday.
 */

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getAccessLevel } from "@/lib/profile";
import FeedingScheduleList from "@/components/admin/feeding/FeedingScheduleList";
import AddFeedingSection from "@/components/admin/feeding/AddFeedingSection";
export const metadata: Metadata = {
  title: "Manage Feeding Times | WildView",
};

export default async function ManageFeedingPage() {
  const supabase = await createClient();

  // Check the current user's access level.
  const accessLevel = await getAccessLevel(supabase);

  // Guests must sign in.
  if (accessLevel === "guest") {
    redirect("/login");
  }

  // Regular users cannot manage feeding schedules.
  if (accessLevel !== "admin") {
    redirect("/");
  }

  // Retrieve the animals for the Add Feeding dropdown.
  const { data: animals, error: animalsError } = await supabase
    .from("animals")
    .select("id, name")
    .order("name", { ascending: true });

  if (animalsError) {
    throw new Error("Failed to load animals for the feeding form.");
  }

  // Retrieve all feeding schedules and their animal information.
  const { data: feedingTimes, error } = await supabase
    .from("feeding_times")
    .select("id, day_of_week, feeding_time, notes, animals(name, zones(name))");

  if (error) {
    throw new Error("Failed to load feeding schedules.");
  }

  // Prepare the feeding information for display.
  const formattedFeedings = (feedingTimes ?? []).map((feeding) => {
    // Get the related animal.
    const animal = Array.isArray(feeding.animals)
      ? feeding.animals[0]
      : feeding.animals;

    // Get the animal's assigned zoo zone.
    const zone = animal
      ? Array.isArray(animal.zones)
        ? animal.zones[0]
        : animal.zones
      : null;

    return {
      id: feeding.id,
      day_of_week: feeding.day_of_week,
      feeding_time: feeding.feeding_time,
      notes: feeding.notes,
      animal_name: animal?.name ?? "Unknown Animal",
      zone_name: zone?.name ?? "Unassigned",
    };
  });

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      {/* Page heading and collapsible Add Feeding form */}
      <section>
        <AddFeedingSection animals={animals ?? []} />
      </section>

      {/* Schedule overview */}
      <section className="mt-8">
        <div className="rounded-lg border border-border bg-surface p-5">
          <h2 className="text-lg font-semibold text-foreground">
            Scheduled Feedings
          </h2>

          <p className="mt-2 text-3xl font-bold text-primary">
            {formattedFeedings.length}
          </p>
        </div>
      </section>
      {/* Display schedules with weekday filtering */}
      <FeedingScheduleList feedingTimes={formattedFeedings} />
    </div>
  );
}
