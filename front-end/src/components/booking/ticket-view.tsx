"use client";

import Link from "next/link";
import { useBookings, type Booking } from "@/lib/bookings";
import { formatDuration, formatLongDate, formatPrice, formatTime, locationName } from "@/lib/trips";

function Barcode({ code }: { code: string }) {
  const bars: { x: number; w: number }[] = [];
  let x = 0;
  for (const ch of `${code}${code}`) {
    const n = ch.charCodeAt(0);
    const w = 1 + (n % 3);
    bars.push({ x, w });
    x += w + 1 + ((n >> 2) % 2);
  }
  return (
    <svg viewBox={`0 0 ${x} 40`} className="h-12 w-full max-w-xs" preserveAspectRatio="none" role="img" aria-label={`Barcode ${code}`}>
      {bars.map((b, i) => (
        <rect key={i} x={b.x} y="0" width={b.w} height="40" fill="#052e16" />
      ))}
    </svg>
  );
}

export function Ticket({ booking }: { booking: Booking }) {
  const arriveMin = booking.departMin + booking.durationMin;
  return (
    <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
      <div className="bg-green-700 p-5 text-white sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm text-green-100">{booking.name}</p>
            <p className="text-sm text-green-100">{booking.type}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-green-100">Booking code</p>
            <p className="text-xl font-extrabold tracking-wider">{booking.code}</p>
          </div>
        </div>
        <div className="mt-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-2xl font-extrabold sm:text-3xl">{locationName(booking.from)}</p>
            <p className="mt-1 text-green-100">{formatTime(booking.departMin)}</p>
          </div>
          <div className="flex flex-col items-center text-xs text-green-100">
            <span>{formatDuration(booking.durationMin)}</span>
            <span className="text-2xl">→</span>
          </div>
          <div className="text-right">
            <p className="text-2xl font-extrabold sm:text-3xl">{locationName(booking.to)}</p>
            <p className="mt-1 text-green-100">
              {formatTime(arriveMin)}
              {arriveMin >= 1440 && " (+1 day)"}
            </p>
          </div>
        </div>
      </div>

      <div className="border-t-2 border-dashed border-gray-200 p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <p className="text-xs font-semibold text-gray-500">Date</p>
            <p className="font-bold text-green-950">{formatLongDate(booking.date)}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500">Contact</p>
            <p className="font-bold text-green-950">{booking.contact.phone}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500">Total paid</p>
            <p className="font-bold text-green-700">{formatPrice(booking.total)}</p>
          </div>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-gray-500">
              <tr>
                <th className="py-2 pr-4 font-semibold">Passenger</th>
                <th className="py-2 pr-4 font-semibold">Seat</th>
                <th className="py-2 text-right font-semibold">Fare</th>
              </tr>
            </thead>
            <tbody>
              {booking.passengers.map((p) => (
                <tr key={p.seat} className="border-t border-gray-100">
                  <td className="py-2 pr-4 font-bold text-green-950">{p.name}</td>
                  <td className="py-2 pr-4 text-green-950">{p.seat}</td>
                  <td className="py-2 text-right text-green-950">{formatPrice(booking.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex flex-col items-start gap-2">
          <Barcode code={booking.code} />
          <p className="text-xs text-gray-500">Show this ticket to the driver when boarding. Demo ticket, not valid for travel.</p>
        </div>
      </div>
    </article>
  );
}

export default function TicketView({ code, justBooked }: { code: string; justBooked: boolean }) {
  const bookings = useBookings();

  if (bookings === null) {
    return <div className="h-96 animate-pulse rounded-2xl bg-gray-200" aria-label="Loading ticket" />;
  }

  const booking = bookings.find((b) => b.code === code);
  if (!booking) {
    return (
      <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center">
        <p className="font-bold text-green-950">We couldn&apos;t find booking {code}</p>
        <p className="mt-2 text-gray-500">Bookings are saved in this browser only. It may have been cancelled or made on another device.</p>
        <Link href="/customer/trips" className="mt-5 inline-block rounded-lg bg-green-700 px-5 py-2.5 font-semibold text-white hover:bg-green-800">
          Find buses
        </Link>
      </div>
    );
  }

  return (
    <div>
      {justBooked && (
        <p role="status" className="no-print mb-5 rounded-xl bg-green-50 px-4 py-3 font-semibold text-green-800">
          Booking confirmed. Your ticket is ready.
        </p>
      )}
      <Ticket booking={booking} />
      <div className="no-print mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-lg bg-green-700 px-5 py-2.5 font-semibold text-white hover:bg-green-800"
        >
          Print ticket
        </button>
        <Link href="/customer/bookings" className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 font-semibold text-green-950 hover:bg-gray-50">
          My bookings
        </Link>
        <Link href="/customer/trips" className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 font-semibold text-green-950 hover:bg-gray-50">
          Find another bus
        </Link>
      </div>
    </div>
  );
}
