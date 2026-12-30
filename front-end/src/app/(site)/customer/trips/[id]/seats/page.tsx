import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import BookingSteps from "@/components/booking/booking-steps";
import SeatSelection from "@/components/booking/seat-selection";
import { getTripSeatData } from "@/lib/trip-api";
import { locationName } from "@/lib/trips";

type PageProps = { params: Promise<{ id: string }> };

export default function SeatsPage({ params }: PageProps) {
  return (
    <Suspense fallback={<div className="min-h-screen animate-pulse bg-[#f6f9f5]" aria-label="Loading seats" />}>
      <Seats params={params} />
    </Suspense>
  );
}

async function Seats({ params }: PageProps) {
  const { id } = await params;
  const data = await getTripSeatData(id);
  if (!data) notFound();

  const { trip, taken } = data;

  return (
    <div className="min-h-screen bg-[#f6f9f5]">
      <div className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6 lg:py-10 xl:px-0">
        <Link href={`/customer/trips/${trip.id}`} className="inline-flex items-center gap-2 text-[14px] font-bold text-[#2f7d46] hover:underline">
          <span aria-hidden="true">←</span> Back to trip details
        </Link>
        <h1 className="mt-4 text-[32px] font-bold leading-tight tracking-[-0.02em] text-[#102f1f] sm:text-[34px]">
          Choose seats
        </h1>
        <p className="mt-2 text-[15px] text-[#617367]">
          {locationName(trip.from)} → {locationName(trip.to)}
        </p>

        <div className="mt-6">
          <BookingSteps current={2} />
        </div>

        <SeatSelection trip={trip} takenOnServer={taken} />
      </div>
    </div>
  );
}
