"use client";

/*
 * WildView - Add Staff Shift Section
 * Patrick Bouley (Member 2) - Group 8
 * December 4, 2026
 *
 * This component displays the staff schedule page heading.
 * It lets administrators show or hide the Add Shift form.
 * The form appears below the heading at full width.
 * The StaffShiftForm component handles validation and saving.
 */

import { useState } from "react";
import StaffShiftForm from "@/components/admin/staff/StaffShiftForm";

type ZoneOption = {
  id: number;
  name: string;
};

type AddStaffShiftSectionProps = {
  zones: ZoneOption[];
};

export default function AddStaffShiftSection({
  zones,
}: AddStaffShiftSectionProps) {
  // Track whether the form is visible.
  const [showForm, setShowForm] = useState(false);

  return (
    <div>
      {/* Page heading and Add Shift button */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Manage Staff Schedules
          </h1>

          <p className="mt-2 text-muted">
            View and manage staff shifts and zoo assignments.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          aria-expanded={showForm}
          className="cursor-pointer rounded-lg bg-primary px-5 py-2 font-medium text-white transition hover:bg-primary-dark"
        >
          {showForm ? "Cancel" : "+ Add Shift"}
        </button>
      </div>

      {/* Show the form below the heading when requested */}
      {showForm && (
        <div className="mt-6">
          <StaffShiftForm zones={zones} />
        </div>
      )}
    </div>
  );
}
