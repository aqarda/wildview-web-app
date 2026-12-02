/**
 * File:        src/app/admin/zones/page.tsx
 * Author(s):   John Leandro Loyao
 * Created:     2026-12-01
 * Project:     WildView - CPRG 306 Project Phase 2, Team TreeBytes
 *
 * Description:
 * This is the Manage zones page at /admin/zones, where admins add, edit and delete zoo zones.
 * Inputs: the visitor's login cookies. Processing: before showing anything it checks the
 * visitor's access level on the server, sending guests to the log-in page and regular users back
 * to the home page; the zone API and the database security rules also check this. Outputs: for
 * admins, the page heading and the ZoneManager form and table.
 */
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import ZoneManager from "@/components/zones/ZoneManager";
import { getAccessLevel } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Manage zones | WildView",
};

export default async function ManageZonesPage() {
  // Only admins can see this page
  const supabase = await createClient();
  const accessLevel = await getAccessLevel(supabase);

  if (accessLevel === "guest") {
    redirect("/login");
  }
  if (accessLevel !== "admin") {
    redirect("/");
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold">Manage zones</h1>
      <p className="mt-2 opacity-80">
        Add, edit or delete zoo zones. The map position decides where the zone shows on the zoo map.
      </p>

      <ZoneManager />
    </div>
  );
}
