"use client";

/*
 * WildView - Feeding Schedule Form
 * Member 2 - Group 8
 * December 4, 2026
 *
 * This form allows administrators to add feeding schedules.
 * It receives the available animal records from the admin page.
 * The administrator selects an animal, weekday, time, and optional notes.
 * The form validates required fields and sends the data to the API.
 * After a successful save, the schedule list is refreshed.
 */

import { useState } from "react";
import { useRouter } from "next/navigation";

// Information needed for the animal dropdown.
type AnimalOption = {
  id: number;
  name: string;
};

type FeedingFormProps = {
  animals: AnimalOption[];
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

export default function FeedingForm({ animals }: FeedingFormProps) {
  const router = useRouter();

  // Store the information entered in the form.
  const [animalId, setAnimalId] = useState("");
  const [day, setDay] = useState("");
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");

  // Track saving and feedback messages.
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Enable the button only when required fields are filled in.
  const isValid = animalId !== "" && day !== "" && time !== "";

  // Save a new feeding schedule.
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isValid || saving) {
      return;
    }

    setSaving(true);
    setMessage("");
    setErrorMessage("");

    try {
      // Send the feeding information to our API.
      const response = await fetch("/api/feeding", {
        method: "POST",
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

      if (!response.ok) {
        throw new Error("Failed to add feeding schedule.");
      }

      // Clear the form after a successful save.
      setAnimalId("");
      setDay("");
      setTime("");
      setNotes("");

      setMessage("Feeding schedule added successfully.");

      // Refresh the schedule records displayed on the page.
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong while adding the schedule.",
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
      <h2 className="text-xl font-semibold text-foreground">
        Add Feeding Schedule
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

      {/* Submit button */}
      <button
        type="submit"
        disabled={!isValid || saving || animals.length === 0}
        className="mt-5 cursor-pointer rounded-lg bg-primary px-5 py-2 font-medium text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
      >
        {saving ? "Saving..." : "Add Feeding"}
      </button>
    </form>
  );
}
