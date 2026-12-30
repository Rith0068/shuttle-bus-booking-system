"use client";

import Link from "next/link";
import { useBookings, type Booking } from "@/lib/bookings";
import { formatLongDate, formatPrice, formatTime, locationName } from "@/lib/trips";

function PrinterIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-[18px] w-[18px]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 9V3h12v6" />
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <rect x="6" y="14" width="12" height="7" rx="1" />
    </svg>
  );
}

function buildQrPattern(value: string): boolean[][] {
  const size = 25;
  const grid = Array.from({ length: size }, () => Array<boolean>(size).fill(false));

  function drawFinder(top: number, left: number) {
    for (let r = 0; r < 7; r += 1) {
      for (let c = 0; c < 7; c += 1) {
        const border = r === 0 || r === 6 || c === 0 || c === 6;
        const center = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[top + r][left + c] = border || center;
      }
    }
  }

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  let seed = 2166136261;
  for (const char of value) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619) >>> 0;
  const random = () => {
    seed ^= seed << 13;
    seed >>>= 0;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    seed >>>= 0;
    return seed / 4294967296;
  };

  const inFinderZone = (r: number, c: number) =>
    (r < 8 && c < 8) || (r < 8 && c >= size - 8) || (r >= size - 8 && c < 8);

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (!inFinderZone(r, c)) grid[r][c] = random() > 0.52;
    }
  }

  for (let i = 8; i < size - 8; i += 1) {
    grid[6][i] = i % 2 === 0;
    grid[i][6] = i % 2 === 0;
  }

  return grid;
}

function QrCode({ value }: { value: string }) {
  const grid = buildQrPattern(value);
  return (
    <svg
      viewBox="-2 -2 29 29"
      className="h-32 w-32 shrink-0"
      shapeRendering="crispEdges"
      role="img"
      aria-label={`QR ticket ${value}`}
    >
      <rect x="-2" y="-2" width="29" height="29" fill="#ffffff" />
      {grid.flatMap((row, r) =>
        row.map((filled, c) =>
          filled ? <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" fill="#0b1f14" /> : null,
        ),
      )}
    </svg>
  );
}

export function Ticket({ booking }: { booking: Booking }) {
  const cancelled = booking.status === "cancelled";
  const seats = booking.passengers.map((passenger) => passenger.seat).join(", ");

  return (
    <article className="overflow-hidden rounded-[14px] border border-[#dfe8e0] bg-white shadow-[0_1px_3px_rgba(16,47,31,0.06)]">
      <header className="flex items-center justify-between gap-4 bg-[#1f5739] px-6 py-[22px] sm:px-7">
        <p className="text-[27px] font-black italic leading-none tracking-[-1px] text-white">
          Swift<span className="text-[#9bd18b]">Ride</span>
        </p>
        <span
          className={`rounded-full px-4 py-1.5 text-[13px] font-bold ${
            cancelled ? "bg-[#fde8e6] text-[#b42318]" : "bg-[#d8efd4] text-[#1f5739]"
          }`}
        >
          {cancelled ? "Cancelled" : "Confirmed"}
        </span>
      </header>

      <div className="px-6 pt-8 sm:px-7">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#2f7d49]">E-TICKET · {booking.code}</p>
        <h2 className="mt-4 text-[32px] font-bold leading-tight tracking-[-0.02em] text-[#102f1f] sm:text-[40px]">
          {locationName(booking.from)}{" "}
          <span className="font-normal text-[#3d5145]">→</span> {locationName(booking.to)}
        </h2>

        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5">
          <div>
            <dt className="text-[15px] text-[#6a786e]">Date</dt>
            <dd className="mt-1 text-[17px] font-bold text-[#102f1f]">{formatLongDate(booking.date)}</dd>
          </div>
          <div>
            <dt className="text-[15px] text-[#6a786e]">Departure</dt>
            <dd className="mt-1 text-[17px] font-bold text-[#102f1f]">{formatTime(booking.departMin)}</dd>
          </div>
          <div>
            <dt className="text-[15px] text-[#6a786e]">Bus</dt>
            <dd className="mt-1 text-[17px] font-bold text-[#102f1f]">{booking.name}</dd>
          </div>
          <div>
            <dt className="text-[15px] text-[#6a786e]">Seats</dt>
            <dd className="mt-1 text-[17px] font-bold text-[#102f1f]">{seats}</dd>
          </div>
        </dl>

        <ul className="mt-7 border-t border-[#dfe8e0]">
          {booking.passengers.map((passenger) => (
            <li
              key={`${passenger.seat}-${passenger.name}`}
              className="flex items-center justify-between gap-4 border-b border-[#dfe8e0] py-3 text-[17px] text-[#102f1f] last:border-b-0"
            >
              <span>{passenger.name}</span>
              <span className="font-semibold">{passenger.seat}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-3 border-t-2 border-dashed border-[#cfdcd2]" />

      <div className="flex flex-col items-start gap-5 px-6 pb-6 pt-5 sm:flex-row sm:items-center sm:gap-7 sm:px-7 sm:pb-7">
        <QrCode value={booking.code} />
        <div>
          <p className="text-[15px] text-[#6a786e]">Booking reference</p>
          <p className="mt-0.5 text-[24px] font-extrabold tracking-[0.02em] text-[#102f1f]">{booking.code}</p>
          <p className="mt-4 text-[13px] text-[#6a786e]">Show your QR ticket at the station.</p>
          <p className={`mt-1 text-[14px] font-bold ${cancelled ? "text-[#b42318]" : "text-[#2f7d49]"}`}>
            {formatPrice(booking.total)} · {cancelled ? "Cancelled" : "Paid (demo)"}
          </p>
        </div>
      </div>
    </article>
  );
}

export function TicketActions() {
  return (
    <div className="no-print mt-6 flex flex-wrap justify-center gap-3">
      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex items-center gap-2 rounded-lg bg-[#2f7d46] px-6 py-3 text-[15px] font-bold text-white transition-colors hover:bg-[#24663a]"
      >
        <PrinterIcon />
        Print / Save PDF
      </button>
      <Link
        href="/customer/bookings"
        className="inline-flex items-center justify-center rounded-lg border border-[#cddbd1] bg-white px-6 py-3 text-[15px] font-bold text-[#102f1f] transition-colors hover:bg-[#f8fbf8]"
      >
        My bookings
      </Link>
    </div>
  );
}

export default function TicketView({ code }: { code: string }) {
  const bookings = useBookings();

  if (bookings === null) {
    return (
      <div className="space-y-4">
        <div className="h-[480px] animate-pulse rounded-[14px] bg-[#e6eee7]" aria-label="Loading ticket" />
      </div>
    );
  }

  const booking = bookings.find((b) => b.code === code);
  if (!booking) {
    return (
      <div className="rounded-[14px] border border-dashed border-[#cfdcd2] bg-white p-8 text-center">
        <p className="text-lg font-bold text-[#102f1f]">We couldn&apos;t find booking {code}</p>
        <p className="mt-2 text-[#617367]">
          Bookings are saved in this browser only. It may have been cancelled or made on another device.
        </p>
        <Link
          href="/customer/trips"
          className="mt-5 inline-block rounded-lg bg-[#2f7d46] px-5 py-2.5 font-bold text-white hover:bg-[#24663a]"
        >
          Find buses
        </Link>
      </div>
    );
  }

  return (
    <div>
      <Ticket booking={booking} />
      <TicketActions />
    </div>
  );
}
