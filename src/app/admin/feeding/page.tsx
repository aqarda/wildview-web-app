/*
 * WildView - Manage Feeding Times
 * Patick Bouley (Member 2) - Group 8
 * December 4, 2026
 *
 * This page displays animal feeding schedules for administrators.
 * It checks the user's access level before showing the page.
 * Feeding information is retrieved from Supabase, including
 * related animal names and zoo zones.
 * Administrators will eventually add, edit, and delete schedules here.
 */

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getAccessLevel } from "@/lib/profile";
import DeleteFeedingButton from "@/components/admin/DeleteFeedingButton";
import AddFeedingSection from "@/components/admin/AddFeedingSection";
import Link from "next/link";
export const metadata: Metadata = {
  title: "Manage Feeding Times | WildView",
};

// Days in their normal weekly order.
const weekdays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

// Convert a database time into a 12-hour format.
function formatTime(time: string) {
  const [hours, minutes] = time.split(":").map(Number);

  const period = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 || 12;

  return `${displayHour}:${String(minutes).padStart(2, "0")} ${period}`;
}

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

  // Sort the schedules by weekday and then time.
  formattedFeedings.sort((a, b) => {
    const dayDifference =
      weekdays.indexOf(a.day_of_week) - weekdays.indexOf(b.day_of_week);

    if (dayDifference !== 0) {
      return dayDifference;
    }

    return a.feeding_time.localeCompare(b.feeding_time);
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

      {/* Feeding schedule records */}
      <section className="mt-10">
        <h2 className="text-2xl font-semibold text-foreground">
          Feeding Schedules
        </h2>

        {/* Show a message if no schedules exist. */}
        {formattedFeedings.length === 0 && (
          <p className="mt-4 rounded-lg border border-border bg-surface p-6 text-muted">
            No feeding schedules have been added yet.
          </p>
        )}

        {/* Display schedules grouped by weekday. */}
        {weekdays.map((day) => {
          const dailyFeedings = formattedFeedings.filter(
            (feeding) => feeding.day_of_week === day,
          );

          // Hide days without scheduled feedings.
          if (dailyFeedings.length === 0) {
            return null;
          }

          return (
            <div key={day} className="mt-6">
              <h3 className="mb-3 text-xl font-semibold text-foreground">
                {day}
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">
                {dailyFeedings.map((feeding) => (
                  <div
                    key={feeding.id}
                    className="rounded-lg border border-border bg-surface p-5"
                  >
                    {/* Animal and feeding time */}
                    <h4 className="text-lg font-semibold text-foreground">
                      {feeding.animal_name}
                    </h4>

                    <p className="mt-2 font-medium text-primary">
                      {formatTime(feeding.feeding_time)}
                    </p>

                    {/* Zoo zone */}
                    <p className="mt-2 text-sm text-muted">
                      Zone: {feeding.zone_name}
                    </p>

                    {/* Optional notes */}
                    {feeding.notes && (
                      <p className="mt-3 text-sm text-muted">{feeding.notes}</p>
                    )}

                    {/* Feeding management actions */}
                    <div className="mt-4 flex flex-wrap items-start gap-3">
                      {/* Edit the selected schedule */}
                      <Link
                        href={`/admin/feeding/${feeding.id}/edit`}
                        className="inline-block rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-dark"
                      >
                        Edit
                      </Link>

                      {/* Delete the selected schedule */}
                      <DeleteFeedingButton
                        feedingId={feeding.id}
                        animalName={feeding.animal_name}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
