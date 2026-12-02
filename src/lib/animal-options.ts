/**
 * File:        src/lib/animal-options.ts
 * Author(s):   John Leandro Loyao
 * Created:     2026-12-01
 * Project:     WildView - CPRG 306 Project Phase 2, Team TreeBytes
 *
 * Description:
 * This file holds the fixed lists of values that an animal's category and conservation status
 * can have. Inputs: none, because the values are written here by hand. Processing: the gallery
 * filters, the animals API and the add/edit animal form all import these same lists. Outputs: the
 * two lists of allowed values and the badge colour for each conservation status, so what is saved
 * in the database always matches what the filters look for.
 */
import { animalCategories } from "@/lib/validation/animal";

// ---------- Allowed values ----------

// Categories come from the animal form rules in validation/animal.ts, so the filter and the form always match
export const CATEGORIES = animalCategories;

// Conservation statuses from the IUCN Red List, from safest to most at risk
export const CONSERVATION_STATUSES = [
  "Least Concern",
  "Near Threatened",
  "Vulnerable",
  "Endangered",
  "Critically Endangered",
  "Extinct in the Wild",
] as const;

// ---------- Badge colours ----------

// Tailwind classes for the conservation status badge on animal cards and pages
export const STATUS_COLOURS: Record<string, string> = {
  "Least Concern": "bg-green-100 text-green-800",
  "Near Threatened": "bg-lime-100 text-lime-800",
  Vulnerable: "bg-yellow-100 text-yellow-800",
  Endangered: "bg-orange-100 text-orange-800",
  "Critically Endangered": "bg-red-100 text-red-800",
  "Extinct in the Wild": "bg-purple-100 text-purple-800",
};
