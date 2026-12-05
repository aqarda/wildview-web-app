"use client";

/*
 * WildView - Add Feeding Section
 * Member 2 - Group 8
 * December 4, 2026
 *
 * This component controls when the Add Feeding form is displayed.
 * It receives the available animals from the admin page.
 * Administrators can show or hide the form using a button.
 * The form appears below the heading and takes the full width.
 */

import { useState } from "react";
import FeedingForm from "@/components/admin/feeding/FeedingForm";

// Information needed for the animal dropdown.
type AnimalOption = {
  id: number;
  name: string;
};

type AddFeedingSectionProps = {
  animals: AnimalOption[];
};

export default function AddFeedingSection({ animals }: AddFeedingSectionProps) {
  // Track whether the form is visible.
  const [showForm, setShowForm] = useState(false);

  return (
    <div>
      {/* Heading and button share the same row. */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Manage Feeding Times
          </h1>

          <p className="mt-2 text-muted">
            View and manage scheduled animal feeding sessions.
          </p>
        </div>

        {/* Button stays beside the heading on larger screens. */}
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          aria-expanded={showForm}
          className="cursor-pointer rounded-lg bg-primary px-5 py-2 font-medium text-white transition hover:bg-primary-dark"
        >
          {showForm ? "Cancel" : "+ Add Feeding"}
        </button>
      </div>

      {/* Form expands below the entire heading row. */}
      {showForm && (
        <div className="mt-6">
          <FeedingForm animals={animals} />
        </div>
      )}
    </div>
  );
}
