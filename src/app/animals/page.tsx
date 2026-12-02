/**
 * File:        src/app/animals/page.tsx
 * Author(s):   John Leandro Loyao
 * Created:     2026-12-01
 * Project:     WildView - CPRG 306 Project Phase 2, Team TreeBytes
 *
 * Description:
 * This is the animal gallery page at /animals, where anyone can browse, search and filter the
 * zoo's animals without an account. Inputs: none from the address; the visitor's searches and
 * filters are handled inside the AnimalGallery component. Processing: this page only sets the
 * browser tab title and the heading, then hands everything else to AnimalGallery. Outputs: the
 * page heading, a short line of help text and the gallery.
 */
import type { Metadata } from "next";
import AnimalGallery from "@/components/animals/AnimalGallery";

export const metadata: Metadata = {
  title: "Animals | WildView",
};

export default function AnimalsPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold">Meet the animals</h1>
      <p className="mt-2 opacity-80">
        Search by name, species, habitat or diet, or narrow the list by category, conservation
        status and zone.
      </p>

      <AnimalGallery />
    </div>
  );
}
