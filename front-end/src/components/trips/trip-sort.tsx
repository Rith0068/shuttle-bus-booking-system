"use client";

import type { SortKey } from "@/lib/trips";
import { useQueryUpdater } from "./use-query-updater";

export default function TripSort({ sort }: { sort: SortKey }) {
  const update = useQueryUpdater();
  return (
    <label className="flex items-center gap-3 text-sm text-gray-500">
      Sort by
      <select
        value={sort}
        onChange={(e) => update({ sort: e.target.value === "departure" ? null : e.target.value })}
        className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-green-950 outline-none focus:border-green-600"
      >
        <option value="departure">Departure time</option>
        <option value="price-asc">Price: low to high</option>
        <option value="price-desc">Price: high to low</option>
      </select>
    </label>
  );
}
