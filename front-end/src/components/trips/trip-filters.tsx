"use client";

import { useState } from "react";
import { PRICE_MAX, PRICE_MIN, type TimeFilter } from "@/lib/trips";
import { useQueryUpdater } from "./use-query-updater";

const timeOptions: { value: TimeFilter; label: string }[] = [
  { value: "any", label: "Any time" },
  { value: "morning", label: "Morning (before 12 PM)" },
  { value: "afternoon", label: "Afternoon (12 – 6 PM)" },
  { value: "evening", label: "Evening (after 6 PM)" },
];

function PriceFilter({ maxPrice }: { maxPrice: number }) {
  const update = useQueryUpdater();
  const [value, setValue] = useState(maxPrice);

  function commit() {
    update({ maxPrice: value >= PRICE_MAX ? null : String(value) });
  }

  return (
    <div className="mt-5">
      <p className="text-sm text-gray-700">
        Maximum price <span className="font-bold text-green-950">${value.toFixed(2)}</span>
      </p>
      <input
        type="range"
        min={PRICE_MIN}
        max={PRICE_MAX}
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        onPointerUp={commit}
        onKeyUp={commit}
        onBlur={commit}
        aria-label="Maximum price"
        className="mt-2 w-full accent-green-700"
      />
    </div>
  );
}

type Props = { maxPrice: number; time: TimeFilter; availableOnly: boolean };

export default function TripFilters({ maxPrice, time, availableOnly }: Props) {
  const update = useQueryUpdater();

  return (
    <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 lg:sticky lg:top-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold text-green-950">Filters</h3>
        <button
          type="button"
          onClick={() => update({ maxPrice: null, time: null, available: null, sort: null })}
          className="font-semibold text-green-700 hover:underline"
        >
          Reset
        </button>
      </div>

      <PriceFilter key={maxPrice} maxPrice={maxPrice} />

      <div className="mt-5 border-t border-gray-200 pt-5">
        <p className="font-bold text-green-950">Departure time</p>
        <div className="mt-3 flex flex-col gap-3">
          {timeOptions.map((o) => (
            <label key={o.value} className="flex cursor-pointer items-center gap-3 text-gray-700">
              <input
                type="radio"
                name="time"
                checked={time === o.value}
                onChange={() => update({ time: o.value === "any" ? null : o.value })}
                className="h-4 w-4 accent-green-700"
              />
              {o.label}
            </label>
          ))}
        </div>
      </div>

      <div className="mt-5 border-t border-gray-200 pt-5">
        <label className="flex cursor-pointer items-center gap-3 text-gray-700">
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(e) => update({ available: e.target.checked ? "1" : null })}
            className="h-4 w-4 accent-green-700"
          />
          Available seats only
        </label>
      </div>
    </aside>
  );
}
