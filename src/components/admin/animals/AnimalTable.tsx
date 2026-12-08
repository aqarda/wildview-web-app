"use client";

/*
 * WildView - Animal Management Table
 * Patick Bouley (Member 2) - Group 8
 * December 4, 2026
 *
 * This component displays animal records for administrators.
 * It receives animal information from the admin dashboard page.
 * Each animal displays its name, zoo zone, and on-view status.
 * Administrators can change an animal's on-view status using the API.
 * The layout uses Tailwind CSS to support smaller screens.
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

// Information needed to display an animal.
export type AdminAnimal = {
  id: number;
  name: string;
  on_view_today: boolean;
  zones: {
    name: string;
  } | null;
};

// The dashboard passes the animal records to this component.
type AnimalTableProps = {
  animals: AdminAnimal[];
};

export default function AnimalTable({ animals }: AnimalTableProps) {
  const router = useRouter();

  // Track which animal is currently being updated.
  const [updatingAnimal, setUpdatingAnimal] = useState<number | null>(null);

  // Store an error message if an update fails.
  const [errorMessage, setErrorMessage] = useState("");

  // Change whether an animal is on view today.
  const handleToggle = async (id: number, currentStatus: boolean) => {
    setUpdatingAnimal(id);
    setErrorMessage("");

    try {
      // Send the opposite status to the animal API.
      const response = await fetch(`/api/animals/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          on_view_today: !currentStatus,
        }),
      });

      // Check whether the API accepted the change.
      if (!response.ok) {
        throw new Error("Failed to update animal status.");
      }

      // Reload the dashboard data after a successful update.
      router.refresh();
    } catch (error) {
      // Display an error if the update fails.
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong while updating the animal.",
      );
    } finally {
      // Allow another update after the request finishes.
      setUpdatingAnimal(null);
    }
  };

  // Delete an animal after the administrator confirms.
  const handleDelete = async (id: number, name: string) => {
    // Ask for confirmation before removing the animal.
    const confirmed = window.confirm(
      `Are you sure you want to delete ${name}? This cannot be undone.`,
    );

    if (!confirmed) {
      return;
    }

    setUpdatingAnimal(id);
    setErrorMessage("");

    try {
      // Send the delete request to the existing animal API.
      const response = await fetch(`/api/animals/${id}`, {
        method: "DELETE",
      });

      // Display an error if the deletion was unsuccessful.
      if (!response.ok) {
        throw new Error("Failed to delete animal.");
      }

      // Refresh the dashboard to update the animals and statistics.
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong while deleting the animal.",
      );
    } finally {
      setUpdatingAnimal(null);
    }
  };

  // Show a message when there are no animals.
  if (animals.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-surface p-6 text-center">
        <p className="text-muted">No animals have been added yet.</p>
      </div>
    );
  }

  return (
    <div>
      {/* Display an error if an update fails. */}
      {errorMessage && (
        <p role="alert" className="mb-4 text-sm text-red-600">
          {errorMessage}
        </p>
      )}

      <div className="overflow-hidden rounded-lg border border-border bg-surface">
        {/* Headings shown on larger screens */}
        <div className="hidden grid-cols-4 gap-4 bg-green-100 p-4 font-semibold text-green-950 sm:grid">
          <p>Animal</p>
          <p>Zoo Zone</p>
          <p>On View Today</p>
          <p>Actions</p>
        </div>

        {/* Display each animal */}
        {animals.map((animal) => (
          <div
            key={animal.id}
            className="grid gap-3 border-t border-border p-4 sm:grid-cols-4 sm:items-center sm:gap-4"
          >
            {/* Animal name */}
            <div>
              <p className="text-xs text-muted sm:hidden">Animal</p>

              <p className="font-medium text-foreground">{animal.name}</p>
            </div>

            {/* Zoo zone */}
            <div>
              <p className="text-xs text-muted sm:hidden">Zoo Zone</p>

              <p className="text-foreground">
                {animal.zones?.name ?? "Unassigned"}
              </p>
            </div>

            {/* On-view status */}
            <div>
              <p className="mb-1 text-xs text-muted sm:hidden">On View Today</p>

              <button
                type="button"
                onClick={() => handleToggle(animal.id, animal.on_view_today)}
                disabled={updatingAnimal !== null}
                aria-pressed={animal.on_view_today}
                className={
                  animal.on_view_today
                    ? "cursor-pointer rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-800 hover:bg-green-200 disabled:cursor-not-allowed disabled:opacity-50"
                    : "cursor-pointer rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-700 hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
                }
              >
                {updatingAnimal === animal.id
                  ? "Updating..."
                  : animal.on_view_today
                    ? "On View"
                    : "Not On View"}
              </button>
            </div>

            {/* Animal management actions */}
            <div>
              <p className="mb-1 text-xs text-muted sm:hidden">Actions</p>

              <div className="flex flex-wrap items-center gap-2">
                {/* Open the animal editing page. */}
                <Link
                  href={`/admin/animals/${animal.id}/edit`}
                  className="inline-block rounded-md bg-primary px-3 py-1 text-sm font-medium text-white transition hover:bg-primary-dark"
                >
                  Edit
                </Link>

                {/* Delete this animal after confirmation. */}
                <button
                  type="button"
                  onClick={() => handleDelete(animal.id, animal.name)}
                  disabled={updatingAnimal !== null}
                  className="cursor-pointer rounded-md border border-red-600 px-3 py-1 text-sm font-medium text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {updatingAnimal === animal.id ? "Please wait..." : "Delete"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
