"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api, type ApiBooking, type ApiPassenger, type ApiSeatReservation } from "@/lib/api";
import { ensureBookingUser } from "@/lib/auth-api";
import {
  SERVICE_FEE,
  clearPendingBooking,
  saveBooking,
  usePendingBooking,
  type Booking,
} from "@/lib/bookings";
import { formatPrice, type Trip } from "@/lib/trips";
import BookingSteps from "./booking-steps";
import TripSummary from "./trip-summary";

const methods = [
  { id: "aba", label: "ABA PAY", note: "Pay with the ABA Mobile app" },
  { id: "khqr", label: "KHQR", note: "Scan with any Cambodian banking app" },
  { id: "card", label: "Credit / debit card", note: "Visa or Mastercard" },
];

const inputClass =
  "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-green-950 outline-none focus:border-green-600";

function asTrip(booking: Booking): Trip {
  return {
    id: booking.tripId,
    name: booking.name,
    type: booking.type,
    from: booking.from,
    to: booking.to,
    date: booking.date,
    departMin: booking.departMin,
    durationMin: booking.durationMin,
    price: booking.price,
    capacity: booking.passengers.length,
    seatsLeft: 0,
  };
}

export default function PaymentForm({ code }: { code: string }) {
  const router = useRouter();
  const pending = usePendingBooking();
  const [method, setMethod] = useState("aba");
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);
  const [paid, setPaid] = useState(false);

  if (paid) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
          <p role="status" className="rounded-xl bg-green-50 px-4 py-3 font-semibold text-green-800">
            Payment complete. Redirecting to your ticket…
          </p>
        </div>
      </div>
    );
  }

  if (pending === undefined) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
          <h1 className="mb-6 text-3xl font-extrabold tracking-tight text-green-950 sm:text-4xl">Payment</h1>
          <BookingSteps current={4} />
          <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
            <div className="h-72 animate-pulse rounded-2xl bg-gray-200" aria-label="Loading payment" />
            <div className="h-72 animate-pulse rounded-2xl bg-gray-200" />
          </div>
        </div>
      </div>
    );
  }

  if (!pending || (code && pending.code !== code)) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
          <h1 className="mb-6 text-3xl font-extrabold tracking-tight text-green-950 sm:text-4xl">Payment</h1>
          <BookingSteps current={4} />
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center">
            <p className="font-bold text-green-950">This payment session has expired</p>
            <p className="mt-2 text-gray-500">Please choose your seats and enter passenger details again.</p>
            <Link
              href="/customer/trips"
              className="mt-5 inline-block rounded-lg bg-green-700 px-5 py-2.5 font-semibold text-white hover:bg-green-800"
            >
              Find buses
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const trip = asTrip(pending);
  const seats = pending.passengers.map((passenger) => passenger.seat);
  const fare = pending.price * seats.length;
  const fee = SERVICE_FEE;
  const total = fare + fee;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!pending || paying) return;

    if (method === "card") {
      if (cardName.trim().length < 2) return setError("Please enter the name on the card.");
      const digits = cardNumber.replace(/\D/g, "");
      if (digits.length < 12 || digits.length > 19) return setError("Please enter a valid card number.");
      if (!/^(0[1-9]|1[0-2])\s*\/\s*\d{2}$/.test(expiry.trim())) return setError("Please enter the expiry date as MM / YY.");
      if (!/^\d{3,4}$/.test(cvv.trim())) return setError("Please enter a valid CVV.");
    }

    if (pending.passengers.some((passenger) => passenger.seatId == null)) {
      return setError("This booking session is out of date. Please choose your seats again.");
    }

    const tripId = Number(pending.tripId);
    if (!Number.isInteger(tripId)) {
      return setError("This trip is not available on the server. Please search for the trip again.");
    }

    setError("");
    setPaying(true);

    const created = { bookingId: 0, passengers: [] as number[], reservations: [] as number[] };

    try {
      const [reservations, serverBookings] = await Promise.all([
        api.get<ApiSeatReservation[]>("/seat-reservations"),
        api.get<ApiBooking[]>("/bookings"),
      ]);
      const cancelled = new Set(
        serverBookings.filter((booking) => booking.status === "CANCELLED").map((booking) => booking.id),
      );
      const clash = pending.passengers.find((passenger) =>
        reservations.some(
          (reservation) =>
            reservation.trip?.id === tripId &&
            reservation.seat?.id === passenger.seatId &&
            !cancelled.has(reservation.passenger?.bookingId ?? -1),
        ),
      );
      if (clash) throw new Error(`Seat ${clash.seat} was just taken. Please go back and choose another seat.`);

      const user = await ensureBookingUser();
      const booking = await api.post<ApiBooking>("/bookings", {
        userId: user.id,
        tripId,
        totalAmount: total,
        status: "CONFIRMED",
        bookingReference: pending.code,
        paymentMethod: method,
        paymentStatus: "PAID",
      });
      created.bookingId = booking.id;

      for (const passenger of pending.passengers) {
        const savedPassenger = await api.post<ApiPassenger>("/passengers", {
          seatId: passenger.seatId,
          fullName: passenger.name,
          phone: pending.contact.phone,
          bookingId: booking.id,
          email: pending.contact.email || null,
        });
        created.passengers.push(savedPassenger.id);

        const reservation = await api.post<ApiSeatReservation>("/seat-reservations", {
          trip: { id: tripId },
          seat: { id: passenger.seatId },
          passenger: { id: savedPassenger.id },
        });
        created.reservations.push(reservation.id);
      }

      saveBooking({
        ...pending,
        status: "confirmed",
        fee,
        total,
        backendId: booking.id,
        userId: user.id,
        paymentMethod: method,
      });
      clearPendingBooking();
      setPaid(true);
      router.replace(`/confirmation/${pending.code}`);
    } catch (err) {
      await Promise.all(
        created.reservations.map((id) => api.delete(`/seat-reservations/${id}`).catch(() => undefined)),
      );
      await Promise.all(created.passengers.map((id) => api.delete(`/passengers/${id}`).catch(() => undefined)));
      if (created.bookingId) await api.delete(`/bookings/${created.bookingId}`).catch(() => undefined);
      setPaying(false);
      setError(err instanceof Error ? err.message : "Could not save your booking. Please try again.");
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <Link
          href={`/customer/trips/${pending.tripId}/checkout?seats=${seats.join(",")}`}
          className="text-sm font-semibold text-green-700 hover:underline"
        >
          ← Back to passenger details
        </Link>
        <h1 className="mb-6 mt-3 text-3xl font-extrabold tracking-tight text-green-950 sm:text-4xl">Payment</h1>

        <BookingSteps current={4} />

        <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="flex flex-col gap-6">
            <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
              <h2 className="text-xl font-bold text-green-950">Payment method</h2>
              <div className="mt-4 flex flex-col gap-3">
                {methods.map((m) => (
                  <label
                    key={m.id}
                    className="flex cursor-pointer items-center gap-4 rounded-xl border border-gray-200 px-4 py-3 has-[:checked]:border-green-600 has-[:checked]:bg-green-50"
                  >
                    <input
                      type="radio"
                      name="method"
                      value={m.id}
                      checked={method === m.id}
                      onChange={() => setMethod(m.id)}
                      className="h-4 w-4 accent-green-700"
                    />
                    <span>
                      <span className="block font-bold text-green-950">{m.label}</span>
                      <span className="block text-sm text-gray-500">{m.note}</span>
                    </span>
                  </label>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
              <h2 className="text-xl font-bold text-green-950">Card details</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-semibold text-gray-600 sm:col-span-2">
                  Name on card
                  <input
                    type="text"
                    placeholder="Sok Dara"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    className={inputClass}
                  />
                </label>
                <label className="block text-sm font-semibold text-gray-600 sm:col-span-2">
                  Card number
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="1234 5678 9012 3456"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className={inputClass}
                  />
                </label>
                <label className="block text-sm font-semibold text-gray-600">
                  Expiry date
                  <input
                    type="text"
                    placeholder="MM / YY"
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    className={inputClass}
                  />
                </label>
                <label className="block text-sm font-semibold text-gray-600">
                  CVV
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="123"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value)}
                    className={inputClass}
                  />
                </label>
              </div>
              <p className="mt-4 text-sm text-gray-500">
                Payment is simulated for this demo — do not enter real card details.
              </p>
            </section>
          </div>

          <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 lg:sticky lg:top-6">
            <TripSummary trip={trip} />
            <div className="mt-4 border-t border-gray-200 pt-4 text-sm text-gray-500">
              <p className="flex justify-between">
                Seats <span className="font-bold text-green-950">{seats.join(", ")}</span>
              </p>
              <p className="mt-2 flex justify-between">
                Fare ({seats.length} × {formatPrice(pending.price)}){" "}
                <span className="font-bold text-green-950">{formatPrice(fare)}</span>
              </p>
              <p className="mt-2 flex justify-between">
                Service fee <span className="font-bold text-green-950">{formatPrice(fee)}</span>
              </p>
              <p className="mt-3 flex items-center justify-between border-t border-gray-200 pt-3">
                Total <span className="text-2xl font-bold text-green-700">{formatPrice(total)}</span>
              </p>
            </div>

            {error && (
              <p role="alert" className="mt-4 text-sm font-semibold text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={paying}
              className="mt-5 w-full rounded-xl bg-green-700 px-6 py-3.5 font-semibold text-white hover:bg-green-800 disabled:opacity-70"
            >
              {paying ? "Processing payment…" : `Pay ${formatPrice(total)}`}
            </button>
          </aside>
        </form>
      </div>
    </div>
  );
}
