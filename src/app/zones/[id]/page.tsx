/**
 * File:        src/app/zones/[id]/page.tsx
 * Author(s):   John Leandro Loyao
 * Created:     2026-12-01
 * Project:     WildView - CPRG 306 Project Phase 2, Team TreeBytes
 *
 * Description:
 * This is one zone's page, for example /zones/3, showing the zone and every animal that lives in
 * it. Inputs: the zone's id from the address. Processing: it checks the id, then loads the zone
 * and its animals from Supabase at the same time with Promise.all, and shows the not found page if
 * there is no zone with that id. Outputs: the zone's name and description and a grid of animal
 * cards, or a message when the zone has no animals yet.
 */
import Link from "next/link";
import { notFound } from "next/navigation";
import AnimalCard from "@/components/animals/AnimalCard";
import { createClient } from "@/lib/supabase/server";
import { findAnimals } from "@/lib/animals";
import { parseId } from "@/lib/parse-id";
import { findZoneById } from "@/lib/zones";

type ZonePageProps = {
  params: Promise<{ id: string }>;
};

// The most animals one zone page shows
const MAX_ANIMALS = 48;

export default async function ZoneDetailPage({ params }: ZonePageProps) {
  const zoneId = parseId((await params).id);
  if (zoneId === null) {
    notFound();
  }

  // Load the zone and its animals at the same time
  const supabase = await createClient();
  const [zone, animalPage] = await Promise.all([
    findZoneById(supabase, zoneId),
    findAnimals(supabase, { zoneId, page: 1, limit: MAX_ANIMALS }),
  ]);

  if (!zone) {
    notFound();
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <Link href="/zones" className="text-sm font-medium text-green-700 hover:underline">
        Back to the zoo map
      </Link>

      <h1 className="mt-4 text-3xl font-bold">{zone.name}</h1>
      {zone.description && (
        <p className="mt-2 max-w-3xl leading-7 opacity-80">{zone.description}</p>
      )}

      {/* Animals in this zone */}
      <h2 className="mt-8 text-xl font-semibold">Animals in this zone ({animalPage.total})</h2>

      {animalPage.animals.length === 0 ? (
        <p className="mt-4 rounded-lg bg-zinc-50 p-6 text-center text-zinc-700">
          No animals have been added to this zone yet.
        </p>
      ) : (
        <ul className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {animalPage.animals.map((animal) => (
            <li key={animal.id} className="flex">
              <AnimalCard animal={animal} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
