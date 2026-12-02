/**
 * File:        src/components/animals/AnimalCard.tsx
 * Author(s):   John Leandro Loyao
 * Created:     2026-12-01
 * Project:     WildView - CPRG 306 Project Phase 2, Team TreeBytes
 *
 * Description:
 * This component shows one animal as a card in the gallery and on zone pages. Inputs: an animal
 * object with its name, species, category, photo link, conservation status, zone and "on view today" value.
 * Processing: it shows the photo through next/image so it is resized and compressed, or a plain
 * box when the animal has no photo yet, and picks a badge colour for the conservation status.
 * Outputs: a card that links to the animal's own page at /animals/[id].
 */
import Image from "next/image";
import Link from "next/link";
import type { AnimalSummary } from "@/lib/animals";
import { STATUS_COLOURS } from "@/lib/animal-options";

type AnimalCardProps = {
  animal: AnimalSummary;
};

export default function AnimalCard({ animal }: AnimalCardProps) {
  const statusColour =
    (animal.conservation_status && STATUS_COLOURS[animal.conservation_status]) ||
    "bg-zinc-100 text-zinc-700";

  return (
    <Link
      href={`/animals/${animal.id}`}
      className="group flex w-full flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white text-zinc-900 shadow-sm transition hover:shadow-md focus-visible:outline-2 focus-visible:outline-green-700"
    >
      {/* Photo */}
      <div className="relative aspect-[4/3] bg-zinc-100">
        {animal.image_url ? (
          <Image
            src={animal.image_url}
            alt={`Photo of ${animal.name}`}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-zinc-500">
            No photo yet
          </div>
        )}

        {animal.on_view_today && (
          <span className="absolute left-2 top-2 rounded-full bg-green-700 px-2 py-0.5 text-xs font-medium text-white">
            On view today
          </span>
        )}
      </div>

      {/* Name, species and badges */}
      <div className="flex flex-1 flex-col gap-1 p-4">
        <h2 className="text-lg font-semibold group-hover:text-green-800">{animal.name}</h2>
        {animal.species && <p className="text-sm italic text-zinc-600">{animal.species}</p>}

        <div className="mt-auto flex flex-wrap gap-2 pt-3 text-xs">
          {animal.conservation_status && (
            <span className={`rounded-full px-2 py-0.5 font-medium ${statusColour}`}>
              {animal.conservation_status}
            </span>
          )}
          {animal.category && (
            <span className="rounded-full bg-sky-100 px-2 py-0.5 text-sky-800">
              {animal.category}
            </span>
          )}
          {animal.zone && (
            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-zinc-700">
              {animal.zone.name}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
