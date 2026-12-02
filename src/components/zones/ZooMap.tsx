/**
 * File:        src/components/zones/ZooMap.tsx
 * Author(s):   John Leandro Loyao
 * Created:     2026-12-01
 * Project:     WildView - CPRG 306 Project Phase 2, Team TreeBytes
 *
 * Description:
 * This component draws a simple map of the zoo with a marker for each zone. Inputs: a list of
 * zones, each with a name and an optional map position (map_x and map_y, from 0 to 100).
 * Processing: it draws a green park area with a walking path, then places each zone's marker at
 * its position as a percent of the map's width and height, so the map works on any screen size.
 * Zones without a position are skipped. Outputs: a map where each marker links to that zone's page.
 */
import Link from "next/link";
import type { Zone } from "@/lib/zones";

type ZooMapProps = {
  zones: Zone[];
};

export default function ZooMap({ zones }: ZooMapProps) {
  const zonesOnMap = zones.filter((zone) => zone.map_x !== null && zone.map_y !== null);

  return (
    <div
      role="img"
      aria-label={`Zoo map showing ${zonesOnMap.length} zones`}
      className="relative aspect-4/3 w-full overflow-hidden rounded-2xl border border-green-200 bg-green-100 sm:aspect-aspect-video"
    >
      {/* Walking path and pond, drawn behind the markers */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <ellipse cx="50" cy="72" rx="9" ry="7" fill="#bae6fd" />
        <path
          d="M 4 96 C 20 70, 30 90, 45 60 S 70 25, 96 12"
          fill="none"
          stroke="#e7d9b5"
          strokeWidth="14"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <span className="absolute bottom-2 left-3 rounded bg-white/80 px-2 py-0.5 text-xs font-medium text-zinc-700">
        Main entrance
      </span>

      {/* One marker per zone, placed by its map position */}
      {zonesOnMap.map((zone) => (
        <Link
          key={zone.id}
          href={`/zones/${zone.id}`}
          style={{ left: `${zone.map_x}%`, top: `${zone.map_y}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-white px-3 py-1 text-xs font-semibold text-green-900 shadow ring-1 ring-green-300 hover:bg-green-700 hover:text-white focus-visible:bg-green-700 focus-visible:text-white sm:text-sm"
        >
          {zone.name}
        </Link>
      ))}

      {zonesOnMap.length === 0 && (
        <p className="absolute inset-0 flex items-center justify-center p-4 text-center text-sm text-green-900">
          Zone positions have not been added to the map yet.
        </p>
      )}
    </div>
  );
}
