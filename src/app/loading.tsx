/*
 * WildView - Loading Page
 * Member 2 - Group 8
 * December 4, 2026
 *
 * This component displays a loading message while a page
 * is being loaded. Next.js automatically displays this
 * component when route content is loading.
 * The spinner uses Tailwind CSS for its animation.
 * Once the page is ready, Next.js replaces this component.
 */

export default function Loading() {
  return (
    <div
      role="status"
      className="flex flex-1 flex-col items-center justify-center px-4 py-20"
    >
      {/* Loading spinner */}
      <div
        className="h-12 w-12 animate-spin rounded-full border-4 border-border border-t-primary"
        aria-hidden="true"
      />

      {/* Loading message */}
      <h1 className="mt-6 text-xl font-semibold text-foreground">
        Loading WildView...
      </h1>

      <p className="mt-2 text-center text-muted">
        Getting everything ready for your visit.
      </p>
    </div>
  );
}
