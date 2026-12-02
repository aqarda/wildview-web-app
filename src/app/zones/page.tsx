/**
 * File:        src/app/zones/page.tsx
 * Author(s):   John Leandro Loyao
 * Created:     2026-12-01
 * Project:     WildView - CPRG 306 Project Phase 2, Team TreeBytes
 *
 * Description:
 * This is the zoo zones page at /zones, open to everyone. Inputs: none from the visitor; the
 * zones come from the Supabase zones table. Processing: it loads every zone with the number of
 * animals in it on the server before the page is sent, so the map and list show up straight away.
 * Outputs: the zoo map with a marker for each zone and a list of zone cards with a short
 * description and animal count, each linking to that zone's page.
 */
import type { Metadata } from "next";
import Link from "next/link";
import ZooMap from "@/components/zones/ZooMap";
import { createClient } from "@/lib/supabase/server";
import { findZones } from "@/lib/zones";

export const metadata: Metadata = {
  title: "Zoo zones | WildView",
};

export default async function ZonesPage() {
  const supabase = await createClient();
  const zones = await findZones(supabase);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold">Zoo zones</h1>
      <p className="mt-2 opacity-80">
        Pick a zone on the map or from the list to see the animals that live there.
      </p>

      <div className="mt-6">
        <ZooMap zones={zones} />
      </div>

      {/* List of zones */}
      {zones.length === 0 ? (
        <p className="mt-8 rounded-lg bg-zinc-50 p-6 text-center text-zinc-700">
          No zones have been added yet.
        </p>
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {zones.map((zone) => (
            <li key={zone.id}>
              <Link
                href={`/zones/${zone.id}`}
                className="flex h-full flex-col rounded-xl border border-zinc-200 bg-white p-5 text-zinc-900 shadow-sm transition hover:shadow-md"
              >
                <h2 className="text-lg font-semibold">{zone.name}</h2>
                {zone.description && (
                  <p className="mt-1 line-clamp-3 text-sm text-zinc-600">{zone.description}</p>
                )}
                <p className="mt-auto pt-3 text-sm font-medium text-green-800">
                  {zone.animal_count} {zone.animal_count === 1 ? "animal" : "animals"}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
