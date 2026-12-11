import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import BookingSteps from "@/components/booking/booking-steps";
import SeatSelection from "@/components/booking/seat-selection";
import { ArrowIcon } from "@/components/trips/icons";
import { formatLongDate, getTrip, locationName, takenSeats } from "@/lib/trips";

type PageProps = { params: Promise<{ id: string }> };

export default function TripDetailsPage({ params }: PageProps) {
  return (
    <Suspense fallback={<div className="min-h-screen animate-pulse bg-gray-50" aria-label="Loading trip" />}>
      <TripDetails params={params} />
    </Suspense>
  );
}

async function TripDetails({ params }: PageProps) {
  const { id } = await params;
  const trip = await getTrip(id);
  if (!trip) notFound();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <Link
          href={`/customer/trips?from=${trip.from}&to=${trip.to}&date=${trip.date}`}
          className="text-sm font-semibold text-green-700 hover:underline"
        >
          ← Back to results
        </Link>
        <h1 className="mt-3 flex flex-wrap items-center gap-x-3 text-3xl font-extrabold tracking-tight text-green-950 sm:text-4xl">
          {locationName(trip.from)} <ArrowIcon size={28} className="text-gray-500" /> {locationName(trip.to)}
        </h1>
        <p className="mb-6 mt-2 text-gray-500">{formatLongDate(trip.date)}</p>

        <BookingSteps current={1} />
        <SeatSelection trip={trip} takenOnServer={takenSeats(trip)} />
      </div>
    </div>
  );
}
