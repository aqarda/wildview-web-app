/*
 * WildView - Edit Staff Shift Page
 * Patrick Bouley (Member 2) - Group 8
 * December 4, 2026
 *
 * This page lets administrators edit existing staff shifts.
 * It checks the user's access level before loading shift data.
 * The selected staff shift is retrieved from Supabase.
 * Zoo zones are retrieved for the assignment dropdown.
 * The information is passed into the reusable StaffShiftForm.
 */

import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getAccessLevel } from "@/lib/profile";
import StaffShiftForm from "@/components/admin/staff/StaffShiftForm";

type EditStaffPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditStaffPage({ params }: EditStaffPageProps) {
  const supabase = await createClient();

  // Verify that the user is an administrator.
  const accessLevel = await getAccessLevel(supabase);

  if (accessLevel === "guest") {
    redirect("/login");
  }

  if (accessLevel !== "admin") {
    redirect("/");
  }

  // Get the selected shift ID from the URL.
  const { id } = await params;
  const shiftId = Number(id);

  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(shiftId)) {
    notFound();
  }

  // Retrieve the existing staff shift.
  const { data: shift, error: shiftError } = await supabase
    .from("staff_shifts")
    .select("id, staff_name, shift_date, start_time, end_time, zone_id, notes")
    .eq("id", shiftId)
    .maybeSingle();

  if (shiftError) {
    throw new Error("Failed to load staff shift.");
  }

  if (!shift) {
    notFound();
  }

  // Retrieve zoo zones for the dropdown.
  const { data: zones, error: zonesError } = await supabase
    .from("zones")
    .select("id, name")
    .order("name", { ascending: true });

  if (zonesError) {
    throw new Error("Failed to load zoo zones.");
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      {/* Return to the staff management dashboard. */}
      <Link
        href="/admin/staff"
        className="text-sm font-medium text-primary hover:underline"
      >
        Back to Staff Schedules
      </Link>

      <h1 className="mt-6 mb-6 text-3xl font-bold text-foreground">
        Edit Staff Shift
      </h1>

      {/* Reuse the existing form with saved shift information. */}
      <StaffShiftForm zones={zones ?? []} initialShift={shift} />
    </div>
  );
}
