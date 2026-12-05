"use client";

/*
 * WildView - Staff Schedule List
 * Patrick Bouley (Member 2) - Group 8
 * December 5, 2026
 *
 * This component displays staff shifts for administrators.
 * It receives staff shift data from the admin page.
 * Administrators can view all shifts or filter by a specific date.
 * Shifts are sorted by date and start time.
 * Each shift includes Edit and Delete actions.
 */

import { useState } from "react";
import Link from "next/link";
import DeleteStaffShiftButton from "@/components/admin/staff/DeleteStaffShiftButton";

// Information needed to display each staff shift.
type StaffShift = {
  id: number;
  staff_name: string;
  shift_date: string;
  start_time: string;
  end_time: string;
  notes: string | null;
  zone_name: string;
};

// The admin page passes its staff shifts into this component.
type StaffScheduleListProps = {
  shifts: StaffShift[];
};

// Convert database times into a 12-hour format.
function formatTime(time: string) {
  const [hours, minutes] = time.split(":").map(Number);

  const period = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 || 12;

  return `${displayHour}:${String(minutes).padStart(2, "0")} ${period}`;
}

// Convert a database date into a readable format.
// Example: "2026-12-06" becomes "Dec 6, 2026".
function formatDate(date: string) {
  const [year, month, day] = date.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function StaffScheduleList({ shifts }: StaffScheduleListProps) {
  // Track whether the administrator wants all dates or one date.
  const [filterMode, setFilterMode] = useState("all");

  // Store the date selected by the administrator.
  const [selectedDate, setSelectedDate] = useState("");

  // Filter the shifts based on the selected date.
  const filteredShifts = shifts
    .filter(
      (shift) =>
        filterMode === "all" ||
        selectedDate === "" ||
        shift.shift_date === selectedDate,
    )
    .sort((a, b) => {
      // Sort by date first.
      const dateDifference = a.shift_date.localeCompare(b.shift_date);

      if (dateDifference !== 0) {
        return dateDifference;
      }

      // Then sort by start time.
      return a.start_time.localeCompare(b.start_time);
    });

  return (
    <section className="mt-10">
      <h2 className="text-2xl font-semibold text-foreground">Staff Shifts</h2>

      {/* Choose between all dates or one specific date. */}
      <div className="mt-5">
        <label
          htmlFor="staff-filter-mode"
          className="mb-2 block font-medium text-foreground"
        >
          Filter by Date
        </label>

        <select
          id="staff-filter-mode"
          value={filterMode}
          onChange={(event) => setFilterMode(event.target.value)}
          className="w-full rounded-lg border border-border bg-surface p-3 text-foreground sm:w-64"
        >
          <option value="all">All Dates</option>
          <option value="date">Specific Date</option>
        </select>
      </div>

      {/* Only show the date picker when filtering by date. */}
      {filterMode === "date" && (
        <div className="mt-4">
          <label
            htmlFor="staff-filter-date"
            className="mb-2 block font-medium text-foreground"
          >
            Select Date
          </label>

          <input
            id="staff-filter-date"
            type="date"
            value={selectedDate}
            onChange={(event) => setSelectedDate(event.target.value)}
            className="w-full rounded-lg border border-border bg-surface p-3 text-foreground sm:w-64"
          />
        </div>
      )}

      {/* Show the number of matching shifts. */}
      <p className="mt-4 text-sm text-muted">
        Showing {filteredShifts.length} of {shifts.length} shifts
      </p>

      {/* Prompt the administrator to select a date. */}
      {filterMode === "date" && selectedDate === "" && (
        <p className="mt-3 text-sm text-muted">
          Choose a date to filter the staff shifts.
        </p>
      )}

      {/* Display a message when no shifts match. */}
      {filteredShifts.length === 0 && (
        <div className="mt-4 rounded-lg border border-border bg-surface p-6">
          <p className="text-muted">No staff shifts found for this date.</p>
        </div>
      )}

      {/* Display the matching staff shifts. */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {filteredShifts.map((shift) => (
          <div
            key={shift.id}
            className="rounded-lg border border-border bg-surface p-5"
          >
            {/* Staff name */}
            <h3 className="text-lg font-semibold text-foreground">
              {shift.staff_name}
            </h3>

            {/* Shift date and times */}
            <p className="mt-2 font-medium text-primary">
              {formatDate(shift.shift_date)}
            </p>

            <p className="mt-2 text-foreground">
              {formatTime(shift.start_time)} - {formatTime(shift.end_time)}
            </p>

            {/* Assigned zoo zone */}
            <p className="mt-2 text-sm text-muted">Zone: {shift.zone_name}</p>

            {/* Optional shift notes */}
            {shift.notes && (
              <p className="mt-3 text-sm text-muted">{shift.notes}</p>
            )}

            {/* Edit and Delete actions */}
            <div className="mt-4 flex flex-wrap items-start gap-3">
              <Link
                href={`/admin/staff/${shift.id}/edit`}
                className="inline-block rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-dark"
              >
                Edit
              </Link>

              <DeleteStaffShiftButton
                shiftId={shift.id}
                staffName={shift.staff_name}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
