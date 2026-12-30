"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { getBookings, makeBookingCode, savePendingBooking, seatsBookedFor } from "@/lib/bookings";
import { formatPrice, type Trip } from "@/lib/trips";
import TripSummary from "./trip-summary";

type Props = {
  trip: Trip;
  seats: string[];
  takenOnServer: string[];
  seatIds: Record<string, number>;
};

const inputClass =
  "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-green-950 outline-none focus:border-green-600";

export default function CheckoutForm({ trip, seats, takenOnServer, seatIds }: Props) {
  const router = useRouter();
  const [names, setNames] = useState<string[]>(seats.map(() => ""));
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (names.some((n) => n.trim().length < 2)) return setError("Please enter the full name of every passenger.");
    if (!/^[+\d][\d\s-]{6,}$/.test(phone.trim())) return setError("Please enter a valid phone number.");
    if (email.trim() && !/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Please enter a valid email address.");

    const unavailable = new Set([...takenOnServer, ...seatsBookedFor(trip.id, getBookings())]);
    const clash = seats.filter((s) => unavailable.has(s));
    if (clash.length) return setError(`Seat ${clash.join(", ")} was just taken. Please go back and choose another seat.`);

    if (seats.some((seat) => seatIds[seat] == null)) {
      return setError("We couldn't find one of those seats on the server. Please go back and choose again.");
    }

    setError("");
    setSaving(true);
    const code = makeBookingCode();
    savePendingBooking({
      code,
      createdAt: new Date().toISOString(),
      tripId: trip.id,
      name: trip.name,
      type: trip.type,
      from: trip.from,
      to: trip.to,
      date: trip.date,
      departMin: trip.departMin,
      durationMin: trip.durationMin,
      price: trip.price,
      passengers: seats.map((seat, i) => ({ seat, name: names[i].trim(), seatId: seatIds[seat] })),
      contact: { phone: phone.trim(), email: email.trim() },
      total: trip.price * seats.length,
    });
    router.push(`/customer/payment?code=${encodeURIComponent(code)}`);
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="flex flex-col gap-6">
        <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
          <h2 className="text-xl font-bold text-green-950">Passengers</h2>
          <div className="mt-4 flex flex-col gap-4">
            {seats.map((seat, i) => (
              <label key={seat} className="block text-sm font-semibold text-gray-600">
                Passenger {i + 1} · Seat {seat}
                <input
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Full name"
                  value={names[i]}
                  onChange={(e) => setNames(names.map((n, j) => (j === i ? e.target.value : n)))}
                  className={inputClass}
                />
              </label>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
          <h2 className="text-xl font-bold text-green-950">Contact details</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold text-gray-600">
              Phone number
              <input
                type="tel"
                required
                autoComplete="tel"
                placeholder="+855 12 345 678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={inputClass}
              />
            </label>
            <label className="block text-sm font-semibold text-gray-600">
              Email (optional)
              <input
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
              />
            </label>
          </div>
          <p className="mt-4 text-sm text-gray-500">You will review and pay on the next step. No payment is taken yet.</p>
        </section>
      </div>

      <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 lg:sticky lg:top-6">
        <TripSummary trip={trip} />
        <div className="mt-4 border-t border-gray-200 pt-4 text-sm text-gray-500">
          <p className="flex justify-between">
            Seats <span className="font-bold text-green-950">{seats.join(", ")}</span>
          </p>
          <p className="mt-2 flex items-center justify-between">
            Total <span className="text-2xl font-bold text-green-700">{formatPrice(trip.price * seats.length)}</span>
          </p>
        </div>

        {error && (
          <p role="alert" className="mt-4 text-sm font-semibold text-red-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="mt-5 w-full rounded-xl bg-green-700 px-6 py-3.5 font-semibold text-white hover:bg-green-800 disabled:opacity-70"
        >
          {saving ? "Continuing…" : "Continue to payment"}
        </button>
      </aside>
    </form>
  );
}
