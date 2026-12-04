
"use client";

/*
 * WildView - Error Page
 * Member 2 - Group 8
 * December 4, 2026
 *
 * This component displays a message when an unexpected
 * error occurs while loading or displaying a page.
 * It provides a Try Again button to retry the page.
 * It also provides a link back to the homepage.
 * Next.js automatically uses this file for route errors.
 */

import Link from "next/link";

// Next.js provides the error and reset function.
export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-20 text-center">
      {/* Error heading */}
      <h1 className="text-3xl font-bold text-primary">
        Something Went Wrong
      </h1>

      <p className="mt-4 max-w-md text-muted">
        We ran into a problem while loading this page.
        Please try again or return to the homepage.
      </p>

      {/* Error actions */}
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-lg bg-green-800 px-6 py-3 font-semibold text-white hover:bg-green-900"
        >
          Try Again
        </button>

        <Link
          href="/"
          className="rounded-lg border border-border bg-surface px-6 py-3 font-semibold text-foreground hover:bg-background"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
