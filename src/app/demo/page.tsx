
"use client";

/*
 * WildView - UI States Demo
 * Member 2 - Group 8
 * December 4, 2026
 *
 * This page allows the team to demonstrate the loading,
 * error, and not-found designs during our presentation.
 * Buttons switch between the different preview states.
 * No real application errors are triggered.
 * This page is separate from the normal visitor features.
 */

import { useState } from "react";
import Link from "next/link";

export default function DemoPage() {
  const [view, setView] = useState("loading");

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-12">
      <h1 className="text-3xl font-bold text-primary">
        WildView UI States Demo
      </h1>

      <p className="mt-3 text-muted">
        Preview the loading, error, and not-found pages.
      </p>

      {/* Select which page to demonstrate */}
      <div className="mt-8 flex flex-wrap gap-3">
        <button
          onClick={() => setView("loading")}
          className="rounded-lg bg-green-800 px-4 py-2 text-white"
        >
          Loading
        </button>

        <button
          onClick={() => setView("error")}
          className="rounded-lg bg-green-800 px-4 py-2 text-white"
        >
          Error
        </button>

        <button
          onClick={() => setView("not-found")}
          className="rounded-lg bg-green-800 px-4 py-2 text-white"
        >
          Not Found
        </button>
      </div>

      {/* Display the selected UI state */}
      <div className="mt-8 flex min-h-80 flex-col items-center justify-center rounded-xl border border-border bg-surface p-6 text-center">
        {view === "loading" && (
          <>
            <div
              className="h-12 w-12 animate-spin rounded-full border-4 border-border border-t-primary"
              aria-hidden="true"
            />

            <h2 className="mt-6 text-xl font-semibold">
              Loading WildView...
            </h2>

            <p className="mt-2 text-muted">
              Getting everything ready for your visit.
            </p>
          </>
        )}

        {view === "error" && (
          <>
            <h2 className="text-3xl font-bold text-primary">
              Something Went Wrong
            </h2>

            <p className="mt-4 text-muted">
              We ran into a problem while loading this page.
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-4">
              <button
                onClick={() => setView("loading")}
                className="rounded-lg bg-green-800 px-6 py-3 text-white"
              >
                Try Again
              </button>

              <Link
                href="/"
                className="rounded-lg border border-border px-6 py-3"
              >
                Back to Home
              </Link>
            </div>
          </>
        )}

        {view === "not-found" && (
          <>
            <h2 className="text-6xl font-bold text-primary">
              404
            </h2>

            <h3 className="mt-4 text-2xl font-semibold">
              Page Not Found
            </h3>

            <p className="mt-4 text-muted">
              Looks like this page wandered away from the zoo!
            </p>

            <Link
              href="/"
              className="mt-6 rounded-lg bg-green-800 px-6 py-3 text-white"
            >
              Back to Home
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
