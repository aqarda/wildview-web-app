/*
 * WildView - Manage Staff Schedules
 * Patrick Bouley (Member 2) - Group 8
 * December 4, 2026
 *
 * This page displays staff shifts for WildView administrators.
 * It checks the user's role before retrieving private schedules.
 * Staff information and assigned zoo zones come from Supabase.
 * Administrators can add, edit, and delete staff shifts.
 * The schedule list supports filtering by date.
 */

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getAccessLevel } from "@/lib/profile";
import AddStaffShiftSection from "@/components/admin/staff/AddStaffShiftSection";
import StaffScheduleList from "@/components/admin/staff/StaffScheduleList";

export const metadata: Metadata = {
  title: "Manage Staff Schedules | WildView",
};

export default async function ManageStaffPage() {
  const supabase = await createClient();

  // Check the current user's access level.
  const accessLevel = await getAccessLevel(supabase);

  if (accessLevel === "guest") {
    redirect("/login");
  }

  if (accessLevel !== "admin") {
    redirect("/");
  }

  // Retrieve the zoo zones for the Add Shift dropdown.
  const { data: zones, error: zonesError } = await supabase
    .from("zones")
    .select("id, name")
    .order("name", { ascending: true });

  if (zonesError) {
    throw new Error("Failed to load zoo zones.");
  }

  // Get staff shifts and their assigned zoo zones.
  const { data: shifts, error } = await supabase
    .from("staff_shifts")
    .select(
      "id, staff_name, shift_date, start_time, end_time, notes, zones(name)",
    )
    .order("shift_date", { ascending: true })
    .order("start_time", { ascending: true });

  if (error) {
    throw new Error("Failed to load staff schedules.");
  }

  // Prepare shift information for display.
  const formattedShifts = (shifts ?? []).map((shift) => {
    const zone = Array.isArray(shift.zones) ? shift.zones[0] : shift.zones;

    return {
      ...shift,
      zone_name: zone?.name ?? "Unassigned",
    };
  });

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      {/* Page heading and collapsible Add Shift form */}
      <section>
        <AddStaffShiftSection zones={zones ?? []} />
      </section>

      {/* Shift overview */}
      <section className="mt-8">
        <div className="rounded-lg border border-border bg-surface p-5">
          <h2 className="text-lg font-semibold text-foreground">
            Scheduled Shifts
          </h2>

          <p className="mt-2 text-3xl font-bold text-primary">
            {formattedShifts.length}
          </p>
        </div>
      </section>

      {/* Display the staff shifts with date filtering. */}
      <StaffScheduleList shifts={formattedShifts} />
    </div>
  );
}
