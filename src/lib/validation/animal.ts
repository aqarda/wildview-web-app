/*
 * Fernando Lopez (Member 1) - Group 8
 * Dec 2, 2026
 *
 * This file holds the Zod schemas that check an animal before it is saved.
 * Its input is an animal object with a name, species, category, zone and optional details like diet, habitat and a fun fact.
 * It checks that the name and species are not empty, the category is one of the six allowed ones and the zone id is a whole number.
 * The update schema uses the same rules but makes every field optional, so an admin can change only a few fields at a time.
 * The animal API and the add/edit form use these with safeParse, which gives back either the clean animal or an error message.
 */

import { z } from "zod";

// allowed categories, these match the check in the animals table
export const animalCategories = [
  "Mammal",
  "Bird",
  "Reptile",
  "Amphibian",
  "Fish",
  "Invertebrate",
] as const;

// animal rules
export const animalSchema = z.object({
  name: z.string().trim().min(1, "Name is required."),
  species: z.string().trim().min(1, "Species is required."),
  category: z.enum(animalCategories, "Pick a valid category."),
  description: z.string().trim().nullish(),
  diet: z.string().trim().nullish(),
  habitat: z.string().trim().nullish(),
  conservation_status: z.string().trim().nullish(),
  fun_fact: z.string().trim().nullish(),
  image_url: z.string().trim().nullish(),
  on_view_today: z.boolean().optional(),
  zone_id: z.number().int("Pick a valid zone.").positive("Pick a valid zone.").nullish(),
});

// same rules but every field is optional
export const animalUpdateSchema = animalSchema.partial();