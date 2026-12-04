/*
 * WildView - Not Found Page
 * Member 2 - Group 8
 * December 4, 2026
 *
 * This component displays a custom 404 page when
 * a requested page cannot be found.
 * It gives visitors a clear explanation and
 * provides a link back to the homepage.
 * Next.js automatically handles missing routes.
 */

import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-20 text-center">
      {/* 404 message */}
      <h1 className="text-6xl font-bold text-primary">404</h1>

      <h2 className="mt-4 text-2xl font-semibold text-foreground">
        Page Not Found
      </h2>

      <p className="mt-4 max-w-md text-muted">
        Looks like this page wandered away from the zoo! The page you are
        looking for does not exist.
      </p>

      {/* Return to homepage */}
      <Link
        href="/"
        className="mt-8 rounded-lg bg-green-800 px-6 py-3 font-semibold text-white hover:bg-green-900"
      >
        Back to Home
      </Link>
    </div>
  );
}
