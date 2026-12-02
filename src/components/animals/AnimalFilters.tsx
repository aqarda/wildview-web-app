/**
 * File:        src/components/animals/AnimalFilters.tsx
 * Author(s):   John Leandro Loyao
 * Created:     2026-12-01
 * Project:     WildView - CPRG 306 Project Phase 2, Team TreeBytes
 *
 * Description:
 * This component shows the search box and filter menus above the animal gallery. Inputs: the
 * current search text and filter values from AnimalGallery, plus functions to call when the
 * visitor changes them. Processing: it loads the zone names once from /api/zones with useEffect
 * for the zone menu, and passes every change straight back up to AnimalGallery. Outputs: a search
 * box, menus for category, conservation status and zone, an "on view today" checkbox and a
 * button that clears everything.
 */
"use client";

import { useEffect, useState } from "react";
import { CATEGORIES, CONSERVATION_STATUSES } from "@/lib/animal-options";
import type { ZoneWithCount } from "@/lib/zones";

// ---------- Types ----------

export type FilterValues = {
  category: string;
  status: string;
  zone: string;
  onViewToday: boolean;
};

export const EMPTY_FILTERS: FilterValues = {
  category: "",
  status: "",
  zone: "",
  onViewToday: false,
};

type AnimalFiltersProps = {
  searchText: string;
  filters: FilterValues;
  onSearchTextChange: (text: string) => void;
  onFiltersChange: (filters: FilterValues) => void;
  onClear: () => void;
};

const inputClasses =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-700/30";

export default function AnimalFilters({
  searchText,
  filters,
  onSearchTextChange,
  onFiltersChange,
  onClear,
}: AnimalFiltersProps) {
  const [zones, setZones] = useState<ZoneWithCount[]>([]);

  // Load the zone names for the zone menu once, when the gallery first opens
  useEffect(() => {
    fetch("/api/zones")
      .then((response) => (response.ok ? response.json() : { zones: [] }))
      .then((data) => setZones(data.zones))
      .catch(() => setZones([]));
  }, []);

  // Change one filter and keep the rest
  function updateFilter(name: keyof FilterValues, value: string | boolean) {
    onFiltersChange({ ...filters, [name]: value });
  }

  const hasFilters = searchText !== "" || JSON.stringify(filters) !== JSON.stringify(EMPTY_FILTERS);

  return (
    <form
      role="search"
      onSubmit={(event) => event.preventDefault()}
      className="mt-6 grid gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-zinc-900 sm:grid-cols-2 lg:grid-cols-6"
    >
      {/* Search box */}
      <label className="flex flex-col gap-1 text-sm font-medium sm:col-span-2 lg:col-span-3">
        Search
        <input
          type="search"
          value={searchText}
          onChange={(event) => onSearchTextChange(event.target.value)}
          placeholder="Name, species, habitat or diet"
          maxLength={50}
          className={inputClasses}
        />
      </label>

      {/* Filter menus */}
      <label className="flex flex-col gap-1 text-sm font-medium">
        Category
        <select
          value={filters.category}
          onChange={(event) => updateFilter("category", event.target.value)}
          className={inputClasses}
        >
          <option value="">All categories</option>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium">
        Conservation status
        <select
          value={filters.status}
          onChange={(event) => updateFilter("status", event.target.value)}
          className={inputClasses}
        >
          <option value="">All statuses</option>
          {CONSERVATION_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium">
        Zone
        <select
          value={filters.zone}
          onChange={(event) => updateFilter("zone", event.target.value)}
          className={inputClasses}
        >
          <option value="">All zones</option>
          {zones.map((zone) => (
            <option key={zone.id} value={String(zone.id)}>
              {zone.name}
            </option>
          ))}
        </select>
      </label>

      {/* Checkbox and clear button */}
      <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2 lg:col-span-6">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={filters.onViewToday}
            onChange={(event) => updateFilter("onViewToday", event.target.checked)}
            className="h-4 w-4 accent-green-700"
          />
          Only show animals on view today
        </label>

        <button
          type="button"
          onClick={onClear}
          disabled={!hasFilters}
          className="rounded-lg px-3 py-2 text-sm font-medium text-green-800 hover:bg-green-100 disabled:cursor-not-allowed disabled:text-zinc-400 disabled:hover:bg-transparent"
        >
          Clear search and filters
        </button>
      </div>
    </form>
  );
}
