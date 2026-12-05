"use client";

/*
 * WildView - Delete Staff Shift Button
 * Patrick Bouley (Member 2) - Group 8
 * December 5, 2026
 *
 * This component lets administrators delete staff shifts.
 * It asks for confirmation before deleting a shift.
 * The DELETE request is sent to the staff API.
 * After deleting, the staff schedule page is refreshed.
 */

import { useState } from "react";
import { useRouter } from "next/navigation";

type DeleteStaffShiftButtonProps = {
  shiftId: number;
  staffName: string;
};

export default function DeleteStaffShiftButton({
  shiftId,
  staffName,
}: DeleteStaffShiftButtonProps) {
  const router = useRouter();

  // Track whether the shift is being deleted.
  const [deleting, setDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Delete the selected staff shift.
  const handleDelete = async () => {
    // Ask the administrator to confirm the deletion.
    const confirmed = window.confirm(
      `Are you sure you want to delete this shift for ${staffName}?`,
    );

    // Stop if the administrator cancels.
    if (!confirmed) {
      return;
    }

    setDeleting(true);
    setErrorMessage("");

    try {
      // Send the DELETE request with the selected shift ID.
      const response = await fetch(`/api/staff/${shiftId}`, {
        method: "DELETE",
      });

      // Check whether the request succeeded.
      if (!response.ok) {
        throw new Error("Failed to delete staff shift.");
      }

      // Refresh the dashboard to update the list and total.
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong while deleting the shift.",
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

      {/* Show an error if deleting fails. */}
      {errorMessage && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
