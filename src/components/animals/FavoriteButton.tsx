"use client";

/*
 * WildView - Favourite Button
 * Patrick Bouley (Member 2) - Group 8
 * December 5, 2026
 *
 * This component lets signed-in users save animals as favourites.
 * It receives the animal ID and current favourite status.
 * Users can add or remove a favourite by clicking the button.
 * The change is saved through the favourites API.
 * Guests are directed to the login page.
 */

import { useState } from "react";
import Link from "next/link";

type FavouriteButtonProps = {
  animalId: number;
  isSignedIn: boolean;
  initialFavorite: boolean;
};

export default function FavoriteButton({
  animalId,
  isSignedIn,
  initialFavorite,
}: FavouriteButtonProps) {
  // Track whether this animal is saved.
  const [isFavorite, setIsFavorite] = useState(initialFavorite);

  // Track the request and any error message.
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Add or remove the animal from favorites.
  const handleFavorite = async () => {
    if (saving) {
      return;
    }

    setSaving(true);
    setErrorMessage("");

    try {
      // Choose the action based on the current favorite status.
      const response = await fetch("/api/favorites", {
        method: isFavorite ? "DELETE" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          animal_id: animalId,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update favorite.");
      }

      // Update the button only after Supabase saves the change.
      setIsFavorite(!isFavorite);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong.",
      );
    } finally {
      setSaving(false);
    }
  };

  // Guests must sign in before saving animals.
  if (!isSignedIn) {
    return (
      <Link
        href="/login"
        className="inline-block rounded-lg border border-border px-4 py-2 font-medium text-foreground hover:bg-surface-hover"
      >
        Sign in to save
      </Link>
    );
  }

  return (
    <div>
      {/* Favourite button */}
      <button
        type="button"
        onClick={handleFavorite}
        disabled={saving}
        aria-pressed={isFavorite}
        className={
          isFavorite
            ? "cursor-pointer rounded-lg bg-red-600 px-4 py-2 font-medium text-white transition hover:bg-red-700 disabled:opacity-50"
            : "cursor-pointer rounded-lg bg-primary px-4 py-2 font-medium text-white transition hover:bg-primary-dark disabled:opacity-50"
        }
      >
        {saving
          ? "Saving..."
          : isFavorite
            ? "Remove from Favourites"
            : "Add to Favourites"}
      </button>

      {/* Show an error if saving fails. */}
      {errorMessage && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
