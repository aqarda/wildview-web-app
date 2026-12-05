"use client";

/*
 * WildView - Delete Feeding Button
 * Patick Bouley (Member 2) - Group 8
 * December 4, 2026
 *
 * This component lets administrators delete feeding schedules.
 * It receives the schedule ID and animal name from the admin page.
 * A confirmation message appears before the delete request is sent.
 * The API removes the selected feeding schedule from Supabase.
 * The management page refreshes after a successful deletion.
 */

import { useState } from "react";
import { useRouter } from "next/navigation";

// Information passed from the feeding management page.
type DeleteFeedingButtonProps = {
  feedingId: number;
  animalName: string;
};

export default function DeleteFeedingButton({
  feedingId,
  animalName,
}: DeleteFeedingButtonProps) {
  const router = useRouter();

  // Track whether the delete request is running.
  const [deleting, setDeleting] = useState(false);

  // Store an error message if deletion fails.
  const [errorMessage, setErrorMessage] = useState("");

  // Delete the selected feeding schedule.
  const handleDelete = async () => {
    // Ask the administrator to confirm the deletion.
    const confirmed = window.confirm(
      `Are you sure you want to delete the feeding schedule for ${animalName}?`,
    );

    if (!confirmed) {
      return;
    }

    setDeleting(true);
    setErrorMessage("");

    try {
      // Send the delete request to the existing API.
      const response = await fetch(`/api/feeding/${feedingId}`, {
        method: "DELETE",
      });

      // Check whether the request succeeded.
      if (!response.ok) {
        throw new Error("Failed to delete feeding schedule.");
      }

      // Refresh the page to display the updated schedules.
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong while deleting the schedule.",
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      {/* Delete button */}
      <button
        type="button"
        onClick={handleDelete}
        disabled={deleting}
       className="cursor-pointer rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {deleting ? "Deleting..." : "Delete"}
      </button>

      {/* Display an error if deletion fails. */}
      {errorMessage && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
