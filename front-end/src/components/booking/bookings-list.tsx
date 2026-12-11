"use client";

import Link from "next/link";
import { cancelBooking, useBookings } from "@/lib/bookings";
import { formatLongDate, formatPrice, formatTime, locationName } from "@/lib/trips";

export default function BookingsList() {
  const bookings = useBookings();

  if (bookings === null) return <div className="h-40 animate-pulse rounded-2xl bg-gray-200" aria-label="Loading bookings" />;

  if (bookings.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center">
        <p className="font-bold text-green-950">You have no bookings yet</p>
        <p className="mt-2 text-gray-500">Find a bus and your tickets will appear here.</p>
        <Link href="/customer/trips" className="mt-5 inline-block rounded-lg bg-green-700 px-5 py-2.5 font-semibold text-white hover:bg-green-800">
          Find buses
        </Link>
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-4">
      {bookings.map((b) => (
        <li key={b.code} className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-lg font-bold text-green-950">
                {locationName(b.from)} → {locationName(b.to)}
              </p>
              <p className="text-sm text-gray-500">
                {formatLongDate(b.date)} · {formatTime(b.departMin)} · {b.name}
              </p>
            </div>
            <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold tracking-wider text-green-700">{b.code}</span>
          </div>

          <p className="mt-3 text-sm text-gray-600">
            Seats {b.passengers.map((p) => p.seat).join(", ")} · {b.passengers.length}{" "}
            {b.passengers.length === 1 ? "passenger" : "passengers"} ·{" "}
            <span className="font-bold text-green-700">{formatPrice(b.total)}</span>
          </p>

          <div className="mt-4 flex flex-wrap gap-3 border-t border-gray-200 pt-4">
            <Link href={`/customer/bookings/${b.code}`} className="rounded-lg bg-green-700 px-5 py-2.5 font-semibold text-white hover:bg-green-800">
              View ticket
            </Link>
            <button
              type="button"
              onClick={() => {
                if (window.confirm(`Cancel booking ${b.code}? The seats will be released.`)) cancelBooking(b.code);
              }}
              className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 font-semibold text-red-600 hover:bg-red-50"
            >
              Cancel booking
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
