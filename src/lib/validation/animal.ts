import { z } from "zod";

export const animalCategories = [
  "Mammal",
  "Bird",
  "Reptile",
  "Amphibian",
  "Fish",
  "Invertebrate",
] as const;

export const animalSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  species: z.string().trim().min(1, "Species is required"),
  category: z.enum(animalCategories, "Pick a valid category"),
  description: z.string().trim().nullish(),
  diet: z.string().trim().nullish(),
  habitat: z.string().trim().nullish(),
  conservation_status: z.string().trim().nullish(),
  fun_fact: z.string().trim().nullish(),
  image_url: z.string().trim().nullish(),
  on_view_today: z.boolean().optional(),
  zone_id: z.number().int().positive().nullish(),
});

export const animalUpdateSchema = animalSchema.partial();