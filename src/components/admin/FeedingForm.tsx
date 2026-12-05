"use client";

/*
 * WildView - Feeding Schedule Form
 * Patick Bouley (Member 2) - Group 8
 * December 4, 2026
 *
 * This form allows administrators to add or edit feeding schedules.
 * It receives available animal records and optional feeding information.
 * The administrator selects an animal, weekday, time, and optional notes.
 * The form validates required fields and sends the data to the API.
 * After saving, the schedule information is refreshed.
 */

import { useState } from "react";
import { useRouter } from "next/navigation";

// Information needed for the animal dropdown.
type AnimalOption = {
  id: number;
  name: string;
};

// Information for an existing feeding schedule.
type FeedingData = {
  id: number;
  animal_id: number;
  day_of_week: string;
  feeding_time: string;
  notes: string | null;
};

type FeedingFormProps = {
  animals: AnimalOption[];
  initialFeeding?: FeedingData;
};

const weekdays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export default function FeedingForm({
  animals,
  initialFeeding,
}: FeedingFormProps) {
  const router = useRouter();

  // Check whether we are adding or editing a feeding schedule.
  const isEditing = initialFeeding !== undefined;

  // Store the form values. Use existing values when editing.
  const [animalId, setAnimalId] = useState(
    initialFeeding?.animal_id.toString() ?? "",
  );

  const [day, setDay] = useState(initialFeeding?.day_of_week ?? "");

  const [time, setTime] = useState(
    initialFeeding?.feeding_time.slice(0, 5) ?? "",
  );

  const [notes, setNotes] = useState(initialFeeding?.notes ?? "");

  // Track saving and feedback messages.
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Enable the button only when required fields are filled in.
  const isValid = animalId !== "" && day !== "" && time !== "";

  // Add a new feeding schedule or update an existing one.
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isValid || saving) {
      return;
    }

    setSaving(true);
    setMessage("");
    setErrorMessage("");

    try {
      // Choose the API endpoint based on the form action.
      const url = isEditing
        ? `/api/feeding/${initialFeeding.id}`
        : "/api/feeding";

      // POST adds a schedule. PATCH edits an existing schedule.
      const response = await fetch(url, {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          animal_id: Number(animalId),
          day_of_week: day,
          feeding_time: time,
          notes: notes.trim() || null,
        }),
      });

      // Check whether the API accepted the request.
      if (!response.ok) {
        throw new Error("Failed to save feeding schedule.");
      }

      if (isEditing) {
        // Return to the management page after editing.
        router.push("/admin/feeding");
        router.refresh();
      } else {
        // Clear the form after adding a schedule.
        setAnimalId("");
        setDay("");
        setTime("");
        setNotes("");

        setMessage("Feeding schedule added successfully.");

        // Refresh the schedule list.
        router.refresh();
      }
    } catch (error) {
      // Display an error if saving fails.
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong while saving the schedule.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-border bg-surface p-6"
    >
      {/* Form heading */}
      <h2 className="text-xl font-semibold text-foreground">
        {isEditing ? "Edit Feeding Schedule" : "Add Feeding Schedule"}
      </h2>

      {/* Animal selection */}
      <div className="mt-5">
        <label
          htmlFor="feeding-animal"
          className="mb-2 block font-medium text-foreground"
        >
          Animal
        </label>

        <select
          id="feeding-animal"
          value={animalId}
          onChange={(event) => setAnimalId(event.target.value)}
          className="w-full rounded-lg border border-border bg-surface p-3 text-foreground"
          required
        >
          <option value="">Select an animal</option>

          {animals.map((animal) => (
            <option key={animal.id} value={animal.id}>
              {animal.name}
            </option>
          ))}
        </select>
      </div>

      {/* Weekday and feeding time */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="feeding-day"
            className="mb-2 block font-medium text-foreground"
          >
            Day of the Week
          </label>

          <select
            id="feeding-day"
            value={day}
            onChange={(event) => setDay(event.target.value)}
            className="w-full rounded-lg border border-border bg-surface p-3 text-foreground"
            required
          >
            <option value="">Select a day</option>

            {weekdays.map((weekday) => (
              <option key={weekday} value={weekday}>
                {weekday}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="feeding-time"
            className="mb-2 block font-medium text-foreground"
          >
            Feeding Time
          </label>

          <input
            id="feeding-time"
            type="time"
            value={time}
            onChange={(event) => setTime(event.target.value)}
            className="w-full rounded-lg border border-border bg-surface p-3 text-foreground"
            required
          />
        </div>
      </div>

      {/* Optional feeding notes */}
      <div className="mt-4">
        <label
          htmlFor="feeding-notes"
          className="mb-2 block font-medium text-foreground"
        >
          Notes (optional)
        </label>

        <textarea
          id="feeding-notes"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          rows={3}
          maxLength={500}
          placeholder="Example: Afternoon feeding session"
          className="w-full rounded-lg border border-border bg-surface p-3 text-foreground"
        />
      </div>

      {/* Display feedback after submitting */}
      {message && (
        <p role="status" className="mt-4 text-sm text-green-700">
          {message}
        </p>
      )}

      {errorMessage && (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {errorMessage}
        </p>
      )}

      {/* Submit and cancel buttons */}
      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={!isValid || saving || animals.length === 0}
          className="cursor-pointer rounded-lg bg-primary px-5 py-2 font-medium text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? "Saving..." : isEditing ? "Save Changes" : "Add Feeding"}
        </button>

        {/* Only show Cancel when editing. */}
        {isEditing && (
          <button
            type="button"
            onClick={() => router.push("/admin/feeding")}
            disabled={saving}
            className="cursor-pointer rounded-lg border border-border px-5 py-2 font-medium text-foreground hover:bg-gray-100 disabled:opacity-50"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
