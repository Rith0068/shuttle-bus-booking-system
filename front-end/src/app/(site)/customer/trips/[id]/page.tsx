import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import BookingSteps from "@/components/booking/booking-steps";
import {
  ArrowIcon,
  BusIcon,
  LuggageIcon,
  PinIcon,
  SeatIcon,
  WifiIcon,
  WindIcon,
} from "@/components/trips/icons";
import { getTrip } from "@/lib/trip-api";
import {
  formatDuration,
  formatLongDate,
  formatPrice,
  formatTime,
  locationName,
} from "@/lib/trips";

type PageProps = { params: Promise<{ id: string }> };

function JourneyIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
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

export default function TripDetailsPage({ params }: PageProps) {
  return (
    <Suspense fallback={<div className="min-h-screen animate-pulse bg-[#f6f9f5]" aria-label="Loading trip" />}>
      <TripDetails params={params} />
    </Suspense>
  );
}

async function TripDetails({ params }: PageProps) {
  const { id } = await params;
  const trip = await getTrip(id);
  if (!trip) notFound();

  const arriveMin = trip.departMin + trip.durationMin;
  const soldOut = trip.seatsLeft === 0;

  return (
    <div className="min-h-screen bg-[#f6f9f5]">
      <div className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6 lg:py-10 xl:px-0">
        <Link
          href={`/customer/trips?from=${trip.from}&to=${trip.to}&date=${trip.date}`}
          className="inline-flex items-center gap-2 text-[14px] font-bold text-[#2f7d46] hover:underline"
        >
          <span aria-hidden="true">←</span> Back
        </Link>

        <h1 className="mt-4 text-[32px] font-bold leading-tight tracking-[-0.02em] text-[#102f1f] sm:text-[34px]">
          Trip details
        </h1>
        <p className="mt-2 text-[15px] text-[#617367]">Review your journey before choosing a seat.</p>

        <div className="mt-6">
          <BookingSteps current={1} />
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_440px]">
          <section className="rounded-xl border border-[#dfe8e0] bg-white p-5 shadow-[0_1px_3px_rgba(16,47,31,0.05)] sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-xl bg-[#ecf4eb] text-[#2f7d46]">
                  <BusIcon size={26} />
                </div>
                <div>
                  <h2 className="text-[24px] font-bold leading-tight tracking-[-0.01em] text-[#102f1f] sm:text-[26px]">
                    {trip.name}
                  </h2>
                  <p className="mt-1.5 text-[14px] text-[#617367]">{formatLongDate(trip.date)}</p>
                </div>
              </div>
              <span
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-bold ${
                  soldOut ? "bg-[#fde8e6] text-[#b42318]" : "bg-[#e0f2dd] text-[#23633f]"
                }`}
              >
                {soldOut ? "Sold out" : "Scheduled"}
              </span>
            </div>

            <div className="mt-6 border-t border-[#e2eae2]" />

            <ol className="mt-6">
              <li className="flex gap-4">
                <div className="flex flex-col items-center">
                  <PinIcon size={20} className="shrink-0 text-[#2f7d46]" />
                  <span className="my-2 w-px flex-1 border-l border-dashed border-[#c8d7cc]" />
                </div>
                <div className="pb-1">
                  <p className="text-[17px] font-bold text-[#102f1f]">
                    {formatTime(trip.departMin)} · {locationName(trip.from)}
                  </p>
                  <p className="mt-2 text-[15px] text-[#617367]">Central bus station</p>
                  <p className="mt-5 text-[13px] text-[#617367]">{formatDuration(trip.durationMin)} journey</p>
                </div>
              </li>
              <li className="flex gap-4">
                <PinIcon size={20} className="shrink-0 text-[#2f7d46]" />
                <div>
                  <p className="text-[17px] font-bold text-[#102f1f]">
                    {formatTime(arriveMin)}
                    {arriveMin >= 1440 && <span className="ml-1 text-xs font-semibold text-[#617367]">+1 day</span>} ·{" "}
                    {locationName(trip.to)}
                  </p>
                  <p className="mt-2 text-[15px] text-[#617367]">City bus station</p>
                </div>
              </li>
            </ol>

            <div className="mt-7 border-t border-[#e2eae2] pt-6">
              <h3 className="text-[17px] font-bold text-[#102f1f]">Bus amenities</h3>
              <ul className="mt-4 grid grid-cols-1 gap-x-8 gap-y-4 text-[15px] text-[#3f5046] sm:grid-cols-2">
                <li className="flex items-center gap-2.5">
                  <WifiIcon size={18} className="shrink-0 text-[#2f7d46]" /> Wi-Fi
                </li>
                <li className="flex items-center gap-2.5">
                  <WindIcon size={18} className="shrink-0 text-[#2f7d46]" /> Air conditioning
                </li>
                <li className="flex items-center gap-2.5">
                  <SeatIcon size={18} className="shrink-0 text-[#2f7d46]" /> Comfortable seating
                </li>
                <li className="flex items-center gap-2.5">
                  <LuggageIcon size={18} className="shrink-0 text-[#2f7d46]" /> Luggage
                </li>
              </ul>
            </div>

            <div className="mt-6 flex items-center gap-2.5 rounded-lg bg-[#f1f7f0] px-4 py-3 text-[14px] text-[#365240]">
              <SeatIcon size={18} className="shrink-0 text-[#2f7d46]" />
              {soldOut ? "No seats available for this trip." : `${trip.seatsLeft} seats available for this trip.`}
            </div>

            {soldOut ? (
              <span className="mt-5 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg bg-[#dfe8e0] px-6 py-3.5 text-[15px] font-bold text-[#617367]">
                Sold out
              </span>
            ) : (
              <Link
                href={`/customer/trips/${trip.id}/seats`}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-[#2f7d46] px-6 py-3.5 text-[15px] font-bold text-white transition-colors hover:bg-[#24663a]"
              >
                Select seats <ArrowIcon size={18} />
              </Link>
            )}
          </section>

          <aside className="h-fit rounded-xl border border-[#dfe8e0] bg-white p-5 shadow-[0_1px_3px_rgba(16,47,31,0.05)] sm:p-7 lg:sticky lg:top-6">
            <p className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.12em] text-[#2f7d46]">
              <JourneyIcon /> Your journey
            </p>

            <h2 className="mt-4 text-[21px] font-bold leading-snug tracking-[-0.01em] text-[#102f1f]">
              {locationName(trip.from)} <span className="font-normal text-[#4f5f55]">→</span>{" "}
              {locationName(trip.to)}
            </h2>
            <p className="mt-2 text-[14px] text-[#617367]">{formatLongDate(trip.date)}</p>

            <dl className="mt-5 border-t border-[#e7eee7] text-[14px]">
              <div className="flex items-center justify-between gap-4 border-b border-[#e7eee7] py-3.5">
                <dt className="text-[#617367]">Departure</dt>
                <dd className="font-bold text-[#102f1f]">{formatTime(trip.departMin)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-[#e7eee7] py-3.5">
                <dt className="text-[#617367]">Arrival</dt>
                <dd className="font-bold text-[#102f1f]">
                  {formatTime(arriveMin)}
                  {arriveMin >= 1440 && <sup className="ml-1 text-[10px] text-[#617367]">+1</sup>}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-[#e7eee7] py-3.5">
                <dt className="text-[#617367]">Bus</dt>
                <dd className="font-bold text-[#102f1f]">{trip.name}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-[#e7eee7] py-3.5">
                <dt className="text-[#617367]">1 × ticket</dt>
                <dd className="font-bold text-[#102f1f]">{formatPrice(trip.price)}</dd>
              </div>
            </dl>

            <div className="flex items-center justify-between gap-4 py-5">
              <span className="text-[16px] font-bold text-[#102f1f]">Total</span>
              <span className="text-[26px] font-bold text-[#2f7d46]">{formatPrice(trip.price)}</span>
            </div>
            <p className="text-[12px] text-[#7a8a80]">All prices in USD. No hidden fees.</p>
          </aside>
        </div>
      </div>
    </div>
  );
}
