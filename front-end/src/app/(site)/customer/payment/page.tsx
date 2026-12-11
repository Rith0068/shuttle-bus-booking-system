import Link from "next/link";
import BookingSteps from "@/components/booking/booking-steps";
import TripSummary from "@/components/booking/trip-summary";
import { sampleBooking, sampleTrip } from "@/lib/sample";
import { formatPrice } from "@/lib/trips";

const methods = [
  { id: "aba", label: "ABA PAY", note: "Pay with the ABA Mobile app" },
  { id: "khqr", label: "KHQR", note: "Scan with any Cambodian banking app" },
  { id: "card", label: "Credit / debit card", note: "Visa or Mastercard" },
];

const inputClass =
  "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-green-950 outline-none focus:border-green-600";

export default function PaymentPage() {
  const trip = sampleTrip;
  const seats = sampleBooking.passengers.map((p) => p.seat);
  const fare = trip.price * seats.length;
  const fee = 0.5;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <Link href="/customer/trip-detail" className="text-sm font-semibold text-green-700 hover:underline">
          ← Back to trip details
        </Link>
        <h1 className="mb-6 mt-3 text-3xl font-extrabold tracking-tight text-green-950 sm:text-4xl">Payment</h1>

        <BookingSteps current={2} steps={["Trip details", "Payment", "Your ticket"]} />

        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="flex flex-col gap-6">
            <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
              <h2 className="text-xl font-bold text-green-950">Payment method</h2>
              <div className="mt-4 flex flex-col gap-3">
                {methods.map((m, i) => (
                  <label
                    key={m.id}
                    className="flex cursor-pointer items-center gap-4 rounded-xl border border-gray-200 px-4 py-3 has-[:checked]:border-green-600 has-[:checked]:bg-green-50"
                  >
                    <input type="radio" name="method" value={m.id} defaultChecked={i === 0} className="h-4 w-4 accent-green-700" />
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
                  <input type="text" placeholder="Sok Dara" className={inputClass} />
                </label>
                <label className="block text-sm font-semibold text-gray-600 sm:col-span-2">
                  Card number
                  <input type="text" inputMode="numeric" placeholder="1234 5678 9012 3456" className={inputClass} />
                </label>
                <label className="block text-sm font-semibold text-gray-600">
                  Expiry date
                  <input type="text" placeholder="MM / YY" className={inputClass} />
                </label>
                <label className="block text-sm font-semibold text-gray-600">
                  CVV
                  <input type="text" inputMode="numeric" placeholder="123" className={inputClass} />
                </label>
              </div>
              <p className="mt-4 text-sm text-gray-500">Demo only: no real payment is taken and no real ticket is sold.</p>
            </section>
          </div>

          <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 lg:sticky lg:top-6">
            <TripSummary trip={trip} />
            <div className="mt-4 border-t border-gray-200 pt-4 text-sm text-gray-500">
              <p className="flex justify-between">
                Seats <span className="font-bold text-green-950">{seats.join(", ")}</span>
              </p>
              <p className="mt-2 flex justify-between">
                Fare ({seats.length} × {formatPrice(trip.price)}) <span className="font-bold text-green-950">{formatPrice(fare)}</span>
              </p>
              <p className="mt-2 flex justify-between">
                Service fee <span className="font-bold text-green-950">{formatPrice(fee)}</span>
              </p>
              <p className="mt-3 flex items-center justify-between border-t border-gray-200 pt-3">
                Total <span className="text-2xl font-bold text-green-700">{formatPrice(fare + fee)}</span>
              </p>
            </div>
            <Link
              href="/customer/ticket"
              className="mt-5 block rounded-xl bg-green-700 px-6 py-3.5 text-center font-semibold text-white hover:bg-green-800"
            >
              Pay {formatPrice(fare + fee)}
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}
