/*
 * WildView - My Zoo Page
 * Patrick Bouley (Member 2) - Group 8
 * December 5, 2026
 *
 * This page displays animals saved by the signed-in user.
 * Guests are redirected to the login page.
 * Supabase retrieves only the current user's favourites.
 * Saved animal information is displayed using AnimalCard.
 * Users can open an animal's detail page to remove a favourite.
 */

import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AnimalCard from "@/components/animals/AnimalCard";
import SeenChecklist from "@/components/my-zoo/SeenChecklist";
import type { AnimalSummary } from "@/lib/animals";

export const metadata: Metadata = {
  title: "My Zoo | WildView",
};

export default async function MyZooPage() {
  const supabase = await createClient();

  // Check whether the visitor is signed in.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Guests must sign in to access My Zoo.
  if (!user) {
    redirect("/login");
  }

  // Retrieve animal IDs saved by the current user.
  const { data: favorites, error: favoritesError } = await supabase
    .from("favourites")
    .select("animal_id")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (favoritesError) {
    console.error("Could not load favorites:", favoritesError.message);
    throw new Error("Failed to load your favorites.");
  }

  // Get the IDs of the user's saved animals.
  const animalIds = (favorites ?? []).map((favorite) => favorite.animal_id);

  // Start with an empty list of animal records.
  let savedAnimals: AnimalSummary[] = [];

  // Only query animals when the user has favorites.
  if (animalIds.length > 0) {
    const { data: animals, error: animalsError } = await supabase
      .from("animals")
      .select(
        "id, name, species, category, habitat, diet, conservation_status, image_url, on_view_today, zone:zones(id, name)",
      )
      .in("id", animalIds)
      .overrideTypes<AnimalSummary[], { merge: false }>();

    if (animalsError) {
      console.error("Could not load saved animals:", animalsError.message);
      throw new Error("Failed to load saved animal information.");
    }

    // Keep the animals in the order they were favorited.
    const animalList = animals ?? [];

    savedAnimals = animalIds
      .map((id) => animalList.find((animal) => animal.id === id))
      .filter((animal): animal is AnimalSummary => animal !== undefined);
  }

  // Retrieve all animals for the Seen / Not Seen checklist.
  const { data: checklistAnimals, error: checklistAnimalsError } =
    await supabase
      .from("animals")
      .select("id, name")
      .order("name", { ascending: true });

  if (checklistAnimalsError) {
    throw new Error("Failed to load animals for the checklist.");
  }

  // Retrieve the animals this user has already marked as seen.
  const { data: seenAnimals, error: seenError } = await supabase
    .from("seen_animals")
    .select("animal_id")
    .eq("user_id", user.id);

  if (seenError) {
    console.error("Could not load seen animals:", seenError.message);
    throw new Error("Failed to load seen checklist.");
  }

  // Convert the seen records into an array of animal IDs.
  const seenAnimalIds = (seenAnimals ?? []).map((record) => record.animal_id);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      {/* Page heading */}
      <section>
        <h1 className="text-3xl font-bold text-foreground">My Zoo</h1>

        <p className="mt-2 text-muted">
          View the animals you have saved as favorites.
        </p>
      </section>

      {/* Saved animal overview */}
      <section className="mt-8">
        <div className="rounded-lg border border-border bg-surface p-5">
          <h2 className="text-lg font-semibold text-foreground">
            Saved Animals
          </h2>

          <p className="mt-2 text-3xl font-bold text-primary">
            {savedAnimals.length}
          </p>
        </div>
      </section>

      {/* Display a message when there are no favorites. */}
      {savedAnimals.length === 0 ? (
        <section className="mt-8 rounded-lg border border-border bg-surface p-6">
          <h2 className="text-xl font-semibold text-foreground">
            No favorites yet
          </h2>

          <p className="mt-2 text-muted">
            Browse the animals and save your favorites to see them here.
          </p>

          <Link
            href="/animals"
            className="mt-4 inline-block rounded-lg bg-primary px-5 py-2 font-medium text-white transition hover:bg-primary-dark"
          >
            Browse Animals
          </Link>
        </section>
      ) : (
        <section className="mt-8">
          <h2 className="text-2xl font-semibold text-foreground">
            My Favorites
          </h2>

          {/* Reuse the existing animal cards. */}
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {savedAnimals.map((animal) => (
              <AnimalCard key={animal.id} animal={animal} />
            ))}
          </div>
        </section>
      )}
      {/* Personal Seen / Not Seen animal checklist */}
      <SeenChecklist
        animals={checklistAnimals ?? []}
        initialSeenIds={seenAnimalIds}
      />
    </div>
  );
}
