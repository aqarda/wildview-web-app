/**
 * File:        src/app/animals/[id]/page.tsx
 * Author(s):   John Leandro Loyao
 * Created:     2026-12-01
 * Project:     WildView - CPRG 306 Project Phase 2, Team TreeBytes
 *
 * Description:
 * This is one animal's page, for example /animals/12, with its photo, facts, zone and feeding
 * times. Inputs: the animal's id from the address. Processing: it checks the id, then loads the
 * animal and its feeding times from Supabase at the same time with Promise.all, and shows the
 * not found page if there is no animal with that id. Outputs: the animal's photo, name, species,
 * category, description, fun fact, habitat, diet, conservation status, "on view today" status, a link to its zone and
 * a list of feeding times.
 */
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { findAnimalById, findFeedingTimes } from "@/lib/animals";
import { STATUS_COLOURS } from "@/lib/animal-options";
import { parseId } from "@/lib/parse-id";
import FavouriteButton from "@/components/animals/FavoriteButton";

type AnimalPageProps = {
  params: Promise<{ id: string }>;
};

// Turns a database time like "14:30:00" into "2:30 PM"
function formatFeedTime(time: string): string {
  const [hours, minutes] = time.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${String(minutes).padStart(2, "0")} ${period}`;
}

export default async function AnimalDetailPage({ params }: AnimalPageProps) {
  const animalId = parseId((await params).id);
  if (animalId === null) {
    notFound();
  }

  // ---------- Load data ----------

  // Both queries run at the same time instead of one after the other
  const supabase = await createClient();
  const [animal, feedingTimes] = await Promise.all([
    findAnimalById(supabase, animalId),
    findFeedingTimes(supabase, animalId),
  ]);

  if (!animal) {
    notFound();
  }

  // Check whether the visitor is signed in.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Assume the animal is not saved until we check Supabase.
  let isFavorite = false;

  if (user) {
    // Look for this animal in the current user's favourites.
    const { data: favourite, error: favouriteError } = await supabase
      .from("favourites")
      .select("animal_id")
      .eq("user_id", user.id)
      .eq("animal_id", animalId)
      .maybeSingle();

    if (favouriteError) {
      console.error("Could not load favourite status:", favouriteError.message);

      throw new Error(
        `Failed to load favourite status: ${favouriteError.message}`,
      );
    }

    // A matching record means the animal is already saved.
    isFavorite = favourite !== null;
  }

  const statusColour =
    (animal.conservation_status &&
      STATUS_COLOURS[animal.conservation_status]) ||
    "bg-zinc-100 text-zinc-700";

  // Facts shown in the list. Empty values are left out.
  const facts = [
    { label: "Category", value: animal.category },
    { label: "Habitat", value: animal.habitat },
    { label: "Diet", value: animal.diet },
    { label: "Conservation status", value: animal.conservation_status },
  ].filter((fact) => fact.value);

  // ---------- Page ----------

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <Link
        href="/animals"
        className="text-sm font-medium text-green-700 hover:underline"
      >
        Back to all animals
      </Link>

      <article className="mt-4 grid gap-8 md:grid-cols-2">
        {/* Photo */}
        <div className="relative aspect-4/3 overflow-hidden rounded-2xl bg-zinc-100">
          {animal.image_url ? (
            <Image
              src={animal.image_url}
              alt={`Photo of ${animal.name}`}
              fill
              priority
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-zinc-500">
              No photo yet
            </div>
          )}
        </div>

        {/* Name, badges and facts */}
        <div>
          <h1 className="text-3xl font-bold">{animal.name}</h1>
          {animal.species && (
            <p className="mt-1 text-lg italic opacity-80">{animal.species}</p>
          )}
          {/* Let signed-in users save or remove this animal. */}
          <div className="mt-4">
            <FavouriteButton
              animalId={animalId}
              isSignedIn={user !== null}
              initialFavorite={isFavorite}
            />
          </div>

          <div className="mt-4 flex flex-wrap gap-2 text-sm">
            {animal.on_view_today ? (
              <span className="rounded-full bg-green-700 px-3 py-1 font-medium text-white">
                On view today
              </span>
            ) : (
              <span className="rounded-full bg-zinc-200 px-3 py-1 font-medium text-zinc-700">
                Not on view today
              </span>
            )}
            {animal.conservation_status && (
              <span
                className={`rounded-full px-3 py-1 font-medium ${statusColour}`}
              >
                {animal.conservation_status}
              </span>
            )}
          </div>

          {animal.description && (
            <p className="mt-6 leading-7">{animal.description}</p>
          )}

          {animal.fun_fact && (
            <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-900">
              <span className="font-semibold">Fun fact: </span>
              {animal.fun_fact}
            </p>
          )}

          <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
            {facts.map((fact) => (
              <div key={fact.label} className="contents">
                <dt className="font-semibold">{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
            <div className="contents">
              <dt className="font-semibold">Zone</dt>
              <dd>
                {animal.zone ? (
                  <Link
                    href={`/zones/${animal.zone.id}`}
                    className="font-medium text-green-700 hover:underline"
                  >
                    {animal.zone.name}
                  </Link>
                ) : (
                  "Not in a zone yet"
                )}
              </dd>
            </div>
          </dl>

          {/* Feeding times */}
          <section className="mt-8">
            <h2 className="text-xl font-semibold">Feeding times</h2>
            {feedingTimes.length > 0 ? (
              <ul className="mt-3 divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white text-zinc-900">
                {feedingTimes.map((feeding) => (
                  <li
                    key={feeding.id}
                    className="flex justify-between gap-4 px-4 py-3 text-sm"
                  >
                    <span className="font-medium">
                      {feeding.day_of_week} -{" "}
                      {formatFeedTime(feeding.feeding_time)}
                    </span>

                    {feeding.notes && (
                      <span className="text-zinc-600">{feeding.notes}</span>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm opacity-80">
                No feeding times are listed for this animal.
              </p>
            )}
          </section>
        </div>
      </article>
    </div>
  );
}
