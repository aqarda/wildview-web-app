/**
 * File:        src/components/animals/PageButtons.tsx
 * Author(s):   John Leandro Loyao
 * Created:     2026-12-01
 * Project:     WildView - CPRG 306 Project Phase 2, Team TreeBytes
 *
 * Description:
 * This component shows the Previous and Next buttons under the animal gallery. Inputs: the page
 * the visitor is on, the total number of pages, and a function to call with the new page number.
 * Processing: it turns off Previous on the first page and Next on the last page, and scrolls back
 * to the top of the gallery when the page changes. Outputs: two buttons with "Page 2 of 5" between
 * them, or nothing at all when every animal fits on one page.
 */
"use client";

type PageButtonsProps = {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

const buttonClasses =
  "rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-900 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50";

export default function PageButtons({ page, totalPages, onPageChange }: PageButtonsProps) {
  if (totalPages <= 1) {
    return null;
  }

  function goToPage(newPage: number) {
    onPageChange(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <nav aria-label="Gallery pages" className="mt-8 flex items-center justify-center gap-4">
      <button
        type="button"
        onClick={() => goToPage(page - 1)}
        disabled={page <= 1}
        className={buttonClasses}
      >
        Previous
      </button>

      <span className="text-sm">
        Page {page} of {totalPages}
      </span>

      <button
        type="button"
        onClick={() => goToPage(page + 1)}
        disabled={page >= totalPages}
        className={buttonClasses}
      >
        Next
      </button>
    </nav>
  );
}
