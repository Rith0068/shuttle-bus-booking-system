"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarIcon, SeatIcon } from "@/components/trips/icons";
import { api, type ApiBooking } from "@/lib/api";
import { cancelBooking, useBookings, type Booking } from "@/lib/bookings";
import { formatLongDate, formatPrice, formatTime, locationName } from "@/lib/trips";

type Filter = "all" | "confirmed" | "cancelled";

const tabs: { id: Filter; label: string }[] = [
  { id: "all", label: "All bookings" },
  { id: "confirmed", label: "Confirmed" },
  { id: "cancelled", label: "Cancelled" },
];

function ClockIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-[17px] w-[17px] text-[#7b8a80]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function TicketIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-[17px] w-[17px]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 5h16a1 1 0 0 1 1 1v3a3 3 0 0 0 0 6v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3a3 3 0 0 0 0-6V6a1 1 0 0 1 1-1Z" />
      <path d="M13 5v2m0 3v4m0 3v2" />
    </svg>
  );
}

export default function BookingsList() {
  const bookings = useBookings();
  const [filter, setFilter] = useState<Filter>("all");
  const [cancellingCode, setCancellingCode] = useState<string | null>(null);
  const [error, setError] = useState("");

  const list = bookings ?? [];
  const filtered = list.filter((booking) => {
    const status = booking.status ?? "confirmed";
    return filter === "all" || status === filter;
  });

  async function handleCancel(booking: Booking) {
    if (!window.confirm(`Cancel booking ${booking.code}? The seats will be released.`)) return;

    setError("");
    if (booking.backendId == null) {
      cancelBooking(booking.code);
      return;
    }

    setCancellingCode(booking.code);
    try {
      const current = await api.get<ApiBooking>(`/bookings/${booking.backendId}`);
      await api.put<ApiBooking>(`/bookings/${booking.backendId}`, {
        userId: current.userId,
        tripId: current.tripId,
        totalAmount: current.totalAmount ?? booking.total,
        status: "CANCELLED",
        bookingReference: current.bookingReference ?? booking.code,
        paymentMethod: current.paymentMethod ?? booking.paymentMethod ?? "demo",
        paymentStatus: "REFUNDED",
      });
      cancelBooking(booking.code);
    } catch (err) {
      setError(err instanceof Error ? `Could not cancel ${booking.code}: ${err.message}` : `Could not cancel ${booking.code}.`);
    } finally {
      setCancellingCode(null);
    }
  }

  return (
    <div>
      <div role="tablist" aria-label="Booking status" className="mt-8 flex gap-8 border-b border-[#dbe6da]">
        {tabs.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(tab.id)}
              className={`relative -mb-px border-b-2 px-0 pb-4 text-[16px] font-bold transition-colors ${
                active
                  ? "border-[#2f7d46] text-[#2f7d46]"
                  : "border-transparent text-[#526458] hover:text-[#2f7d46]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {error}
        </p>
      )}

      <div className="mt-7">
        {bookings === null ? (
          <div className="h-52 animate-pulse rounded-2xl bg-[#e6eee7]" aria-label="Loading bookings" />
        ) : list.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#cfdcd2] bg-white p-10 text-center">
            <p className="text-lg font-bold text-[#102f1f]">You have no bookings yet</p>
            <p className="mt-2 text-[#617367]">Find a bus and your tickets will appear here.</p>
            <Link
              href="/customer/trips"
              className="mt-5 inline-block rounded-lg bg-[#2f7d46] px-5 py-2.5 font-bold text-white hover:bg-[#24663a]"
            >
              Find buses
            </Link>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#cfdcd2] bg-white p-10 text-center text-[#617367]">
            No {filter} bookings.
          </div>
        ) : (
          <ul className="flex flex-col gap-5">
            {filtered.map((booking) => {
              const cancelled = booking.status === "cancelled";
              return (
                <li
                  key={booking.code}
                  className="rounded-2xl border border-[#dfe9df] bg-white px-6 py-5 shadow-[0_1px_3px_rgba(16,47,31,0.05)]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#2f7d46]">{booking.code}</p>
                      <h2 className="mt-2 text-[24px] font-bold leading-tight tracking-[-0.01em] text-[#102f1f]">
                        {locationName(booking.from)}{" "}
                        <span className="font-normal text-[#4f5f55]">→</span> {locationName(booking.to)}
                      </h2>
                    </div>
                    <span
                      className={`rounded-full px-3.5 py-1.5 text-[13px] font-bold ${
                        cancelled ? "bg-[#fde8e6] text-[#b42318]" : "bg-[#e0f2dd] text-[#23633f]"
                      }`}
                    >
                      {cancelled ? "Cancelled" : "Confirmed"}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-x-7 gap-y-2 text-[15px] text-[#4f5f55]">
                      <span className="inline-flex items-center gap-2">
                        <CalendarIcon size={17} className="text-[#7b8a80]" />
                        {formatLongDate(booking.date)}
                      </span>
                      <span className="inline-flex items-center gap-2">
                        <ClockIcon />
                        {formatTime(booking.departMin)}
                      </span>
                      <span className="inline-flex items-center gap-2">
                        <SeatIcon size={17} className="text-[#7b8a80]" />
                        {booking.passengers.map((passenger) => passenger.seat).join(", ")}
                      </span>
                    </div>
                    <p className="text-[16px] font-bold text-[#23633f]">{formatPrice(booking.total)}</p>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link
                      href={`/customer/bookings/${booking.code}`}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#2f7d46] px-4 py-2.5 text-[14px] font-bold text-white transition-colors hover:bg-[#24663a]"
                    >
                      <TicketIcon />
                      View ticket
                    </Link>
                    {!cancelled && (
                      <button
                        type="button"
                        disabled={cancellingCode === booking.code}
                        onClick={() => void handleCancel(booking)}
                        className="rounded-lg border border-[#f0c9c4] bg-white px-4 py-2.5 text-[14px] font-bold text-[#b42318] transition-colors hover:bg-[#fff5f4] disabled:opacity-60"
                      >
                        {cancellingCode === booking.code ? "Cancelling…" : "Cancel booking"}
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
