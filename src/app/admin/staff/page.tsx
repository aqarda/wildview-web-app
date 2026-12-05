/*
 * WildView - Manage Staff Schedules
 * Patrick Bouley (Member 2) - Group 8
 * December 4, 2026
 *
 * This page displays staff shifts for WildView administrators.
 * It checks the user's role before retrieving private schedules.
 * Staff information and assigned zoo zones come from Supabase.
 * Administrators will be able to manage these shifts later.
 */

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getAccessLevel } from "@/lib/profile";
import AddStaffShiftSection from "@/components/admin/staff/AddStaffShiftSection";
import DeleteStaffShiftButton from "@/components/admin/staff/DeleteStaffShiftButton";
import Link from "next/link";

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

      {/* Staff shift list */}
      <section className="mt-10">
        <h2 className="text-2xl font-semibold text-foreground">Staff Shifts</h2>

        {formattedShifts.length === 0 ? (
          <div className="mt-4 rounded-lg border border-border bg-surface p-6">
            <p className="text-muted">
              No staff shifts have been scheduled yet.
            </p>
          </div>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {formattedShifts.map((shift) => (
              <div
                key={shift.id}
                className="rounded-lg border border-border bg-surface p-5"
              >
                <h3 className="text-lg font-semibold text-foreground">
                  {shift.staff_name}
                </h3>

                <p className="mt-2 font-medium text-primary">
                  {shift.shift_date}
                </p>

                <p className="mt-2 text-foreground">
                  {shift.start_time.slice(0, 5)} - {shift.end_time.slice(0, 5)}
                </p>

                <p className="mt-2 text-sm text-muted">
                  Zone: {shift.zone_name}
                </p>

                {shift.notes && (
                  <p className="mt-3 text-sm text-muted">{shift.notes}</p>
                )}

                {/* Edit and Delete actions for this staff shift */}
                <div className="mt-4 flex flex-wrap items-start gap-3">
                  {/* Open the edit page for this shift. */}
                  <Link
                    href={`/admin/staff/${shift.id}/edit`}
                    className="inline-block rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-dark"
                  >
                    Edit
                  </Link>

                  {/* Delete this shift after confirmation. */}
                  <DeleteStaffShiftButton
                    shiftId={shift.id}
                    staffName={shift.staff_name}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
