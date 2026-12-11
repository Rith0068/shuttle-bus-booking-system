import Link from "next/link";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import BookingSteps from "@/components/booking/booking-steps";
import CheckoutForm from "@/components/booking/checkout-form";
import { firstQueryValue } from "@/lib/utils";
import { MAX_SEATS, getTrip, seatLabels, takenSeats } from "@/lib/trips";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function CheckoutPage(props: PageProps) {
  return (
    <Suspense fallback={<div className="min-h-screen animate-pulse bg-gray-50" aria-label="Loading checkout" />}>
      <Checkout {...props} />
    </Suspense>
  );
}

async function Checkout({ params, searchParams }: PageProps) {
  const { id } = await params;
  const trip = await getTrip(id);
  if (!trip) notFound();

  const valid = new Set(seatLabels(trip.capacity));
  const taken = takenSeats(trip);
  const seats = [...new Set(firstQueryValue((await searchParams).seats).split(",").filter(Boolean))]
    .filter((s) => valid.has(s) && !taken.includes(s))
    .slice(0, MAX_SEATS);

  if (seats.length === 0) redirect(`/customer/trips/${trip.id}`);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <Link href={`/customer/trips/${trip.id}`} className="text-sm font-semibold text-green-700 hover:underline">
          ← Change seats
        </Link>
        <h1 className="mb-6 mt-3 text-3xl font-extrabold tracking-tight text-green-950 sm:text-4xl">Passenger details</h1>
        <BookingSteps current={2} />
        <CheckoutForm trip={trip} seats={seats} takenOnServer={taken} />
      </div>
    </div>
  );
}
