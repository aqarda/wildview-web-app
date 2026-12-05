"use client";

/*
 * WildView - Staff Shift Form
 * Patrick Bouley (Member 2) - Group 8
 * December 4, 2026
 *
 * This form lets administrators add or edit staff shifts.
 * It receives available zoo zones from the admin page.
 * When editing, it receives the selected shift's saved information.
 * Administrators enter a name, date, shift times, zone, and notes.
 * The form checks the required fields before sending data to the API.
 * After saving, the staff schedule page is updated.
 */

import { useState } from "react";
import { useRouter } from "next/navigation";

// Information needed for the zone dropdown.
type ZoneOption = {
  id: number;
  name: string;
};

// Information about an existing staff shift.
type StaffShiftData = {
  id: number;
  staff_name: string;
  shift_date: string;
  start_time: string;
  end_time: string;
  zone_id: number | null;
  notes: string | null;
};

// The form always receives zones.
// An existing shift is only provided when editing.
type StaffShiftFormProps = {
  zones: ZoneOption[];
  initialShift?: StaffShiftData;
};

export default function StaffShiftForm({
  zones,
  initialShift,
}: StaffShiftFormProps) {
  const router = useRouter();

  // Check whether this form is adding or editing a shift.
  const isEditing = initialShift !== undefined;

  // Store the shift information entered by the administrator.
  // When editing, fill the fields with the saved shift information.
  const [staffName, setStaffName] = useState(initialShift?.staff_name ?? "");

  const [shiftDate, setShiftDate] = useState(initialShift?.shift_date ?? "");

  // Supabase returns TIME values such as "09:00:00".
  // The time inputs use "09:00", so we keep the first 5 characters.
  const [startTime, setStartTime] = useState(
    initialShift?.start_time.slice(0, 5) ?? "",
  );

  const [endTime, setEndTime] = useState(
    initialShift?.end_time.slice(0, 5) ?? "",
  );

  // Convert the saved zone ID into a string for the dropdown.
  const [zoneId, setZoneId] = useState(initialShift?.zone_id?.toString() ?? "");

  const [notes, setNotes] = useState(initialShift?.notes ?? "");

  // Track saving and feedback messages.
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // A shift must finish after it starts on the same day.
  const validTimes = startTime !== "" && endTime !== "" && endTime > startTime;

  // Required information must be valid before saving.
  // The zoo zone is optional in our database.
  const isValid = staffName.trim() !== "" && shiftDate !== "" && validTimes;

  // Add a new shift or update an existing one.
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isValid || saving) {
      return;
    }

    setSaving(true);
    setMessage("");
    setErrorMessage("");

    try {
      // Choose the correct API endpoint.
      // Editing uses the shift ID, while adding does not.
      const url = isEditing ? `/api/staff/${initialShift.id}` : "/api/staff";

      // Send the shift information to the API.
      const response = await fetch(url, {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          staff_name: staffName.trim(),
          shift_date: shiftDate,
          start_time: startTime,
          end_time: endTime,
          zone_id: zoneId === "" ? null : Number(zoneId),
          notes: notes.trim() || null,
        }),
      });

      // Check whether the API accepted the request.
      if (!response.ok) {
        throw new Error(
          isEditing
            ? "Failed to update staff shift."
            : "Failed to add staff shift.",
        );
      }

      if (isEditing) {
        // Return to the staff management page after editing.
        router.push("/admin/staff");
        router.refresh();
      } else {
        // Clear the form after successfully adding a shift.
        setStaffName("");
        setShiftDate("");
        setStartTime("");
        setEndTime("");
        setZoneId("");
        setNotes("");

        setMessage("Staff shift added successfully.");

        // Refresh the schedule list and total.
        router.refresh();
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong while saving the shift.",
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
      {/* Change the heading depending on Add or Edit mode. */}
      <h2 className="text-xl font-semibold text-foreground">
        {isEditing ? "Edit Staff Shift" : "Add Staff Shift"}
      </h2>

      {/* Staff name */}
      <div className="mt-5">
        <label
          htmlFor="staff-name"
          className="mb-2 block font-medium text-foreground"
        >
          Staff Name
        </label>

        <input
          id="staff-name"
          type="text"
          value={staffName}
          onChange={(event) => setStaffName(event.target.value)}
          maxLength={100}
          placeholder="Enter employee name"
          className="w-full rounded-lg border border-border bg-surface p-3 text-foreground"
          required
        />
      </div>

      {/* Date */}
      <div className="mt-4">
        <label
          htmlFor="shift-date"
          className="mb-2 block font-medium text-foreground"
        >
          Shift Date
        </label>

        <input
          id="shift-date"
          type="date"
          value={shiftDate}
          onChange={(event) => setShiftDate(event.target.value)}
          className="w-full rounded-lg border border-border bg-surface p-3 text-foreground"
          required
        />
      </div>

      {/* Start and end times */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="start-time"
            className="mb-2 block font-medium text-foreground"
          >
            Start Time
          </label>

          <input
            id="start-time"
            type="time"
            value={startTime}
            onChange={(event) => setStartTime(event.target.value)}
            className="w-full rounded-lg border border-border bg-surface p-3 text-foreground"
            required
          />
        </div>

        <div>
          <label
            htmlFor="end-time"
            className="mb-2 block font-medium text-foreground"
          >
            End Time
          </label>

          <input
            id="end-time"
            type="time"
            value={endTime}
            onChange={(event) => setEndTime(event.target.value)}
            className="w-full rounded-lg border border-border bg-surface p-3 text-foreground"
            required
          />
        </div>
      </div>

      {/* Explain invalid shift times. */}
      {startTime && endTime && !validTimes && (
        <p className="mt-2 text-sm text-red-600">
          End time must be later than start time.
        </p>
      )}

      {/* Zoo zone */}
      <div className="mt-4">
        <label
          htmlFor="staff-zone"
          className="mb-2 block font-medium text-foreground"
        >
          Assigned Zoo Zone (optional)
        </label>

        <select
          id="staff-zone"
          value={zoneId}
          onChange={(event) => setZoneId(event.target.value)}
          className="w-full rounded-lg border border-border bg-surface p-3 text-foreground"
        >
          <option value="">Unassigned</option>

          {zones.map((zone) => (
            <option key={zone.id} value={zone.id}>
              {zone.name}
            </option>
          ))}
        </select>
      </div>

      {/* Optional notes */}
      <div className="mt-4">
        <label
          htmlFor="shift-notes"
          className="mb-2 block font-medium text-foreground"
        >
          Notes (optional)
        </label>

        <textarea
          id="shift-notes"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          rows={3}
          maxLength={500}
          placeholder="Example: Morning animal care"
          className="w-full rounded-lg border border-border bg-surface p-3 text-foreground"
        />
      </div>

      {/* Feedback after saving */}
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

      {/* Save and Cancel buttons */}
      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={!isValid || saving}
          className="cursor-pointer rounded-lg bg-primary px-5 py-2 font-medium text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? "Saving..." : isEditing ? "Save Changes" : "Add Shift"}
        </button>

        {/* Only display Cancel when editing. */}
        {isEditing && (
          <button
            type="button"
            onClick={() => router.push("/admin/staff")}
            disabled={saving}
            className="cursor-pointer rounded-lg border border-border px-5 py-2 font-medium text-foreground transition hover:bg-surface-hover disabled:opacity-50"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
