/*
 * WildView - Home Page
 * Member 2 - Group 8
 * December 3, 2026
 *
 * This is the main homepage for WildView.
 * Visitors can learn about the application and navigate
 * to animal profiles and zoo locations.
 * The page uses Tailwind CSS for responsive styling.
 * Navigation links direct users to the other pages.
 */

import Link from "next/link";

export default function Home() {
  return (
    <div className="flex-1">
      {/* Welcome section */}
      <section className="bg-green-900 px-4 py-16 text-white sm:py-24">
        <div className="mx-auto max-w-6xl">
          <p className="mb-4 font-semibold text-green-200">
            Welcome to WildView
          </p>

          <h1 className="max-w-3xl text-4xl font-bold sm:text-5xl">
            Discover the Wildlife Around You
          </h1>

          <p className="mt-6 max-w-2xl text-lg text-green-100">
            Explore animals at the Calgary Zoo, learn about their habitats, and
            discover the different areas of the zoo.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/animals"
              className="rounded-lg bg-white px-6 py-3 font-semibold text-green-900 hover:bg-green-100"
            >
              Browse Animals
            </Link>

            <Link
              href="/zones"
              className="rounded-lg border border-white px-6 py-3 font-semibold text-white hover:bg-green-800"
            >
              Explore Zones
            </Link>
          </div>
        </div>
      </section>

      {/* Main features */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-center text-3xl font-bold">Explore WildView</h2>

        <p className="mt-3 text-center text-muted">
          Learn more about the animals and their environments.
        </p>

        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {/* Animal gallery */}
          <Link
            href="/animals"
            className="rounded-xl border border-border bg-surface p-6 transition hover:shadow-lg"
          >
            <h3 className="text-xl font-semibold text-primary">
              Meet the Animals
            </h3>

            <p className="mt-3 text-muted">
              Browse animal profiles, view photographs, and learn about
              different species, habitats, and diets.
            </p>

            <p className="mt-5 font-medium text-primary">View Animals →</p>
          </Link>

          {/* Zoo zones */}
          <Link
            href="/zones"
            className="rounded-xl border border-border bg-surface p-6 transition hover:shadow-lg"
          >
            <h3 className="text-xl font-semibold text-primary">
              Explore Zoo Zones
            </h3>

            <p className="mt-3 text-muted">
              Discover the different areas of the zoo and find out which animals
              are located in each zone.
            </p>

            <p className="mt-5 font-medium text-primary">View Zones →</p>
          </Link>
        </div>
      </section>

      {/* About section */}
      <section className="bg-green-100 px-4 py-12 text-green-950">
        <div className="mx-auto max-w-6xl text-center">
          <h2 className="text-2xl font-bold">Learn. Explore. Discover.</h2>

          <p className="mx-auto mt-4 max-w-2xl">
            WildView is a wildlife discovery application created by TreeBytes.
            Our goal is to make learning about zoo animals simple, accessible,
            and enjoyable.
          </p>
        </div>
      </section>
    </div>
  );
}
