/*
 * WildView - Admin Dashboard
 * Patick Bouley (Member 2) - Group 8
 * December 4, 2026
 *
 * This page provides the main dashboard for WildView administrators.
 * It checks the user's access level before displaying any content.
 * Guests are redirected to the login page, while regular users
 * are redirected to the homepage.
 * Administrators can access animal management and other admin features.
 */

import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import AnimalTable from "@/components/admin/animals/AnimalTable";
import { getAccessLevel } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";

// Dashboard browser title.
export const metadata: Metadata = {
  title: "Admin Dashboard | WildView",
};

export default async function AdminDashboard() {
  // Get the current user's access level.
  const supabase = await createClient();
  const accessLevel = await getAccessLevel(supabase);

  // Guests must sign in before accessing admin pages.
  if (accessLevel === "guest") {
    redirect("/login");
  }

  // Regular users cannot access the admin dashboard.
  if (accessLevel !== "admin") {
    redirect("/");
  }

  // Get animal information and the name of each animal's zone.
  const { data: animals, error } = await supabase
    .from("animals")
    .select("id, name, on_view_today, zones(name)")
    .order("name", { ascending: true });

  if (error) {
    throw new Error("Failed to load animal information.");
  }

  // Convert the zone relationship into a consistent object.
  const formattedAnimals = (animals ?? []).map((animal) => ({
    id: animal.id,
    name: animal.name,
    on_view_today: animal.on_view_today,
    zones: Array.isArray(animal.zones)
      ? (animal.zones[0] ?? null)
      : animal.zones,
  }));

  // Calculate the dashboard statistics.
  const totalAnimals = animals?.length ?? 0;

  const onViewAnimals =
    animals?.filter((animal) => animal.on_view_today).length ?? 0;

  const notOnViewAnimals = totalAnimals - onViewAnimals;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      {/* Dashboard heading */}
      <section>
        <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>

        <p className="mt-2 text-muted">
          Manage WildView animal information and zoo features.
        </p>
      </section>

      {/* Animal overview cards */}
      <section className="mt-8">
        <h2 className="text-2xl font-semibold text-foreground">
          Animal Overview
        </h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-border bg-surface p-6">
            <h3 className="font-medium text-muted">Total Animals</h3>

            <p className="mt-3 text-3xl font-bold text-primary">
              {totalAnimals}
            </p>
          </div>

          <div className="rounded-lg border border-border bg-surface p-6">
            <h3 className="font-medium text-muted">On View Today</h3>

            <p className="mt-3 text-3xl font-bold text-primary">
              {onViewAnimals}
            </p>
          </div>

          <div className="rounded-lg border border-border bg-surface p-6">
            <h3 className="font-medium text-muted">Not On View</h3>

            <p className="mt-3 text-3xl font-bold text-primary">
              {notOnViewAnimals}
            </p>
          </div>
        </div>
      </section>

      {/* Animal management section */}

      <section className="mt-10">
        {/* Animal management heading and add button */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-foreground">
              Animal Management
            </h2>

            <p className="mt-2 text-muted">
              View animal records, update their on-view status, and manage
              animal information.
            </p>
          </div>

          {/* Link to the animal creation form */}
          <Link
            href="/admin/animals/new"
            className="rounded-lg bg-primary px-4 py-2 text-center font-medium text-white transition hover:bg-primary-dark"
          >
            + Add Animal
          </Link>
        </div>

        {/* Existing animal management grid */}
        <div className="mt-4">
          <AnimalTable animals={formattedAnimals} />
        </div>
      </section>

      {/* Links to other administration features */}
      <section className="mt-10">
        <h2 className="text-2xl font-semibold text-foreground">
          Administration
        </h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Link
            href="/admin/zones"
            className="rounded-lg border border-border bg-surface p-6 transition hover:shadow-md"
          >
            <h3 className="text-xl font-semibold text-primary">
              Manage Zoo Zones
            </h3>

            <p className="mt-2 text-muted">
              Add, edit, and manage the different zoo areas.
            </p>
          </Link>

          {/* Link to feeding schedule management */}
          <Link
            href="/admin/feeding"
            className="rounded-lg border border-border bg-surface p-6 transition hover:shadow-md"
          >
            <h3 className="text-xl font-semibold text-primary">
              Manage Feeding Times
            </h3>

            <p className="mt-2 text-muted">
              View and manage animal feeding schedules.
            </p>
          </Link>

          <Link
            href="/admin/staff"
            className="rounded-lg border border-border bg-surface p-6 transition hover:shadow-md"
          >
            <h3 className="text-xl font-semibold text-primary">
              Staff Schedules
            </h3>

            <p className="mt-2 text-muted">
              View and manage employee shifts and zoo assignments.
            </p>
          </Link>
        </div>
      </section>
    </div>
  );
}
