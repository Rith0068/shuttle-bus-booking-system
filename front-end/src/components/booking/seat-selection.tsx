"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { seatsBookedFor, useBookings } from "@/lib/bookings";
import { MAX_SEATS, formatPrice, seatLabels, type Trip } from "@/lib/trips";
import TripSummary from "./trip-summary";

type Props = { trip: Trip; takenOnServer: string[] };

function Seat({
  label,
  state,
  onToggle,
}: {
  label: string;
  state: "free" | "selected" | "taken";
  onToggle: (seat: string) => void;
}) {
  const styles = {
    free: "border-green-300 bg-white text-green-800 hover:bg-green-50",
    selected: "border-green-700 bg-green-700 text-white",
    taken: "cursor-not-allowed border-gray-200 bg-gray-200 text-gray-400",
  }[state];
  return (
    <button
      type="button"
      disabled={state === "taken"}
      aria-pressed={state === "selected"}
      aria-label={`Seat ${label}${state === "taken" ? ", unavailable" : ""}`}
      onClick={() => onToggle(label)}
      className={`h-11 w-11 rounded-lg border text-xs font-bold transition-colors ${styles}`}
    >
      {label}
    </button>
  );
}

export default function SeatSelection({ trip, takenOnServer }: Props) {
  const router = useRouter();
  const bookings = useBookings();
  const [selected, setSelected] = useState<string[]>([]);
  const [notice, setNotice] = useState("");

  const taken = new Set([...takenOnServer, ...seatsBookedFor(trip.id, bookings)]);
  const labels = seatLabels(trip.capacity);
  const rows: string[][] = [];
  for (let i = 0; i < labels.length; i += 4) rows.push(labels.slice(i, i + 4));

  const chosen = selected.filter((s) => !taken.has(s));
  const available = labels.length - taken.size;
  const total = chosen.length * trip.price;

  function toggle(seat: string) {
    setNotice("");
    if (chosen.includes(seat)) {
      setSelected(chosen.filter((s) => s !== seat));
    } else if (chosen.length >= MAX_SEATS) {
      setNotice(`You can book up to ${MAX_SEATS} seats at a time.`);
    } else {
      setSelected([...chosen, seat].sort((a, b) => labels.indexOf(a) - labels.indexOf(b)));
    }
  }

  function next() {
    router.push(`/customer/trips/${trip.id}/checkout?seats=${chosen.join(",")}`);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-green-950">Choose your seats</h2>
          <p className="text-sm text-gray-500">{available} seats available</p>
        </div>

        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-600">
          <span className="flex items-center gap-2">
            <span className="h-4 w-4 rounded border border-green-300 bg-white" /> Available
          </span>
          <span className="flex items-center gap-2">
            <span className="h-4 w-4 rounded border border-green-700 bg-green-700" /> Selected
          </span>
          <span className="flex items-center gap-2">
            <span className="h-4 w-4 rounded border border-gray-200 bg-gray-200" /> Unavailable
          </span>
        </div>

        <div className="mx-auto mt-6 w-fit rounded-[28px] border-2 border-gray-200 bg-gray-50 px-5 pb-6 pt-4">
          <p className="mb-4 text-center text-xs font-semibold uppercase tracking-wide text-gray-400">Front · Driver</p>
          <div className="flex flex-col gap-2">
            {rows.map((row) => (
              <div key={row[0]} className="flex items-center gap-2">
                {row.slice(0, 2).map((s) => (
                  <Seat key={s} label={s} state={taken.has(s) ? "taken" : chosen.includes(s) ? "selected" : "free"} onToggle={toggle} />
                ))}
                <span className="w-8" aria-hidden="true" />
                {row.slice(2).map((s) => (
                  <Seat key={s} label={s} state={taken.has(s) ? "taken" : chosen.includes(s) ? "selected" : "free"} onToggle={toggle} />
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 lg:sticky lg:top-6">
        <TripSummary trip={trip} />

        <div className="mt-4 border-t border-gray-200 pt-4">
          <p className="text-sm text-gray-500">Selected seats</p>
          <p className="mt-1 font-bold text-green-950">{chosen.length ? chosen.join(", ") : "None yet"}</p>
          {notice && (
            <p role="alert" className="mt-2 text-sm font-semibold text-red-600">
              {notice}
            </p>
          )}
          <p className="mt-4 flex items-center justify-between text-sm text-gray-500">
            Total <span className="text-2xl font-bold text-green-700">{formatPrice(total)}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={next}
          disabled={chosen.length === 0}
          className="mt-5 w-full rounded-xl bg-green-700 px-6 py-3.5 font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          Continue
        </button>
        <Link
          href={`/customer/trips?from=${trip.from}&to=${trip.to}&date=${trip.date}`}
          className="mt-3 block text-center text-sm font-semibold text-green-700 hover:underline"
        >
          Back to results
        </Link>
      </aside>
    </div>
  );
}
