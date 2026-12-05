"use client";

/*
 * WildView - Seen Animals Checklist
 * Patrick Bouley (Member 2) - Group 8
 * December 5, 2026
 *
 * Displays all zoo animals with Seen / Not Seen checkboxes.
 * The checklist belongs to the currently signed-in user.
 * Changes are sent to the seen-animals API.
 * The progress count updates after a successful save.
 */

import { useState } from "react";

// Basic information needed for each checklist item.
type ChecklistAnimal = {
  id: number;
  name: string;
};

type SeenChecklistProps = {
  animals: ChecklistAnimal[];
  initialSeenIds: number[];
};

export default function SeenChecklist({
  animals,
  initialSeenIds,
}: SeenChecklistProps) {
  // Store the IDs of animals marked as seen.
  const [seenIds, setSeenIds] = useState<number[]>(initialSeenIds);

  // Track which checkbox is currently saving.
  const [savingId, setSavingId] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  // Mark an animal as seen or not seen.
  const handleToggle = async (animalId: number) => {
    if (savingId !== null) {
      return;
    }

    const isSeen = seenIds.includes(animalId);

    setSavingId(animalId);
    setErrorMessage("");

    try {
      const response = await fetch("/api/seen-animals", {
        method: isSeen ? "DELETE" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          animal_id: animalId,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update seen checklist.");
      }

      // Update the checkbox after the database saves.
      if (isSeen) {
        setSeenIds((previous) => previous.filter((id) => id !== animalId));
      } else {
        setSeenIds((previous) => [...previous, animalId]);
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setSavingId(null);
    }
  };

  return (
    <section className="mt-10">
      <h2 className="text-2xl font-semibold text-foreground">
        Animals Ive Seen
      </h2>

      <p className="mt-2 text-muted">
        Check off the animals youve spotted during your zoo visits.
      </p>

      {/* Show personal checklist progress. */}
      <div className="mt-5 rounded-lg border border-border bg-surface p-5">
        <p className="text-lg font-semibold text-foreground">
          {seenIds.length} of {animals.length} animals seen
        </p>

        <p className="mt-1 text-sm text-muted">Your personal zoo checklist</p>
      </div>

      {/* Display errors if a change cannot be saved. */}
      {errorMessage && (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {errorMessage}
        </p>
      )}

      {/* Display each zoo animal as a checkbox. */}
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {animals.map((animal) => {
          const isSeen = seenIds.includes(animal.id);

          return (
            <div
              key={animal.id}
              className="rounded-lg border border-border bg-surface p-4"
            >
              <label className="flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={isSeen}
                  disabled={savingId !== null}
                  onChange={() => handleToggle(animal.id)}
                  className="h-5 w-5 accent-green-700"
                />

                <span className="font-medium text-foreground">
                  {animal.name}
                </span>
              </label>

              <p className="mt-2 text-sm text-muted">
                {isSeen ? "Seen" : "Not seen"}
              </p>
            </div>
          );
        })}
      </div>

      {/* Explain an empty animal list. */}
      {animals.length === 0 && (
        <p className="mt-4 text-muted">
          No animals are available for the checklist yet.
        </p>
      )}
    </section>
  );
}
