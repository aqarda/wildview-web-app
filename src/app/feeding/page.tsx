
/*
 * WildView - Feeding Times Page
 * Member 2 - Group 8
 * December 4, 2026
 *
 * This page retrieves the animal feeding schedules from Supabase.
 * It also retrieves the related animal names and zoo zones.
 * The information is passed to the FeedingSchedule component.
 * Anyone can view this page without signing in.
 */

import { createClient } from "@/lib/supabase/server";
import FeedingSchedule from "@/components/FeedingSchedule";

export default async function FeedingTimesPage() {
  const supabase = await createClient();

  // Retrieve feeding schedules and related animal information.
  const { data: feedingTimes, error } = await supabase
    .from("feeding_times")
    .select(
      "id, day_of_week, feeding_time, notes, animals(name, zones(name))",
    );

  if (error) {
    throw new Error("Failed to load feeding times.");
  }

  // Prepare the records for the display component.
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
      {/* Page heading */}
      <section>
        <h1 className="text-3xl font-bold text-foreground">
          Animal Feeding Times
        </h1>

        <p className="mt-2 text-muted">
          Explore scheduled animal feeding sessions throughout the week.
        </p>
      </section>

      {/* Display the schedules and weekday filter */}
      <section className="mt-8">
        <FeedingSchedule feedingTimes={formattedFeedings} />
      </section>
    </div>
  );
}
