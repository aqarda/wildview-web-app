/**
 * File:        src/components/animals/AnimalGallery.tsx
 * Author(s):   John Leandro Loyao
 * Created:     2026-12-01
 * Project:     WildView - CPRG 306 Project Phase 2, Team TreeBytes
 *
 * Description:
 * This component is the main part of the gallery page: the filters, the animal cards and the page
 * buttons. Inputs: what the visitor types in the search box, the filters they pick and the page
 * they move to. Processing: it keeps these in React state, waits until the visitor stops typing,
 * then fetches one page of animals from /api/animals with useEffect and cancels any older request
 * that has not finished yet. Outputs: a grid of animal cards with a result count, or a loading,
 * error or "no animals found" message.
 */
"use client";

import { useEffect, useState } from "react";
import type { AnimalPage } from "@/lib/animals";
import AnimalCard from "./AnimalCard";
import AnimalFilters, { EMPTY_FILTERS, type FilterValues } from "./AnimalFilters";
import PageButtons from "./PageButtons";

const ANIMALS_PER_PAGE = 12;

// How long to wait after the last key press before searching
const SEARCH_DELAY_MS = 400;

export default function AnimalGallery() {
  // ---------- State ----------

  // What is in the search box right now, and the text actually used for the search
  const [searchText, setSearchText] = useState("");
  const [search, setSearch] = useState("");

  const [filters, setFilters] = useState<FilterValues>(EMPTY_FILTERS);
  const [page, setPage] = useState(1);

  const [animalPage, setAnimalPage] = useState<AnimalPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  // ---------- Search box delay ----------

  // Wait until the visitor stops typing before searching, so we don't send one request per key
  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmed = searchText.trim();
      if (trimmed !== search) {
        setLoading(true);
        setSearch(trimmed);
        setPage(1);
      }
    }, SEARCH_DELAY_MS);

    // If another key is pressed first, cancel this timer and start a new one
    return () => clearTimeout(timer);
  }, [searchText, search]);

  // ---------- Load animals ----------

  // Runs again whenever the search, the filters or the page change
  useEffect(() => {
    const controller = new AbortController();

    const params = new URLSearchParams({ page: String(page), limit: String(ANIMALS_PER_PAGE) });
    if (search) params.set("search", search);
    if (filters.category) params.set("category", filters.category);
    if (filters.status) params.set("status", filters.status);
    if (filters.zone) params.set("zone", filters.zone);
    if (filters.onViewToday) params.set("onView", "true");

    async function loadAnimals() {
      try {
        const response = await fetch(`/api/animals?${params}`, { signal: controller.signal });
        const data = await response.json();

        if (response.ok) {
          setAnimalPage(data);
          setErrorMessage("");
        } else {
          setErrorMessage(data.error ?? "Could not load animals.");
        }
      } catch {
        // An aborted request was replaced by a newer one, so there is nothing to show
        if (controller.signal.aborted) {
          return;
        }
        setErrorMessage("Could not reach the server. Check your connection and try again.");
      }
      setLoading(false);
    }

    loadAnimals();

    // Cancel this request if the search, filters or page change before it finishes
    return () => controller.abort();
  }, [search, filters, page]);

  // ---------- Event handlers ----------

  function handleFiltersChange(newFilters: FilterValues) {
    setLoading(true);
    setFilters(newFilters);
    setPage(1);
  }

  function handlePageChange(newPage: number) {
    setLoading(true);
    setPage(newPage);
  }

  function handleClear() {
    setSearchText("");

    // Only reload if the search, filters or page will actually change.
    // Otherwise the load effect would not run and "Loading" would stay on screen.
    const somethingToClear = search !== "" || filters !== EMPTY_FILTERS || page !== 1;
    if (somethingToClear) {
      setLoading(true);
      setSearch("");
      setFilters(EMPTY_FILTERS);
      setPage(1);
    }
  }

  // ---------- Page ----------

  const firstShown = animalPage ? (animalPage.page - 1) * animalPage.limit + 1 : 0;
  const lastShown = animalPage ? firstShown + animalPage.animals.length - 1 : 0;

  return (
    <div>
      <AnimalFilters
        searchText={searchText}
        filters={filters}
        onSearchTextChange={setSearchText}
        onFiltersChange={handleFiltersChange}
        onClear={handleClear}
      />

      {/* Result count, read out by screen readers when it changes */}
      <p className="mt-6 text-sm text-zinc-600" aria-live="polite">
        {loading && "Loading animals..."}
        {!loading &&
          animalPage &&
          animalPage.total > 0 &&
          `Showing ${firstShown} to ${lastShown} of ${animalPage.total} animals`}
      </p>

      {errorMessage && (
        <p role="alert" className="mt-4 rounded-lg bg-red-50 p-4 text-sm text-red-800">
          {errorMessage}
        </p>
      )}

      {!loading && !errorMessage && animalPage?.animals.length === 0 && (
        <p className="mt-4 rounded-lg bg-zinc-50 p-6 text-center text-zinc-700">
          No animals match your search. Try a different word or clear the filters.
        </p>
      )}

      {/* Animal cards. Faded while the next page is loading. */}
      {animalPage && animalPage.animals.length > 0 && (
        <ul
          className={`mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${loading ? "opacity-50" : ""}`}
        >
          {animalPage.animals.map((animal) => (
            <li key={animal.id} className="flex">
              <AnimalCard animal={animal} />
            </li>
          ))}
        </ul>
      )}

      {animalPage && (
        <PageButtons
          page={animalPage.page}
          totalPages={animalPage.totalPages}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  );
}
