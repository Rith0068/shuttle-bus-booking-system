import Link from "next/link";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import BookingSteps from "@/components/booking/booking-steps";
import CheckoutForm from "@/components/booking/checkout-form";
import { getTripSeatData } from "@/lib/trip-api";
import { firstQueryValue } from "@/lib/utils";
import { MAX_SEATS } from "@/lib/trips";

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
  const data = await getTripSeatData(id);
  if (!data) notFound();

  const { trip, taken, seatIds } = data;
  const valid = new Set(Object.keys(seatIds));
  const takenSet = new Set(taken);
  const seats = [...new Set(firstQueryValue((await searchParams).seats).split(",").filter(Boolean))]
    .filter((s) => valid.has(s) && !takenSet.has(s))
    .slice(0, MAX_SEATS);

  if (seats.length === 0) redirect(`/customer/trips/${trip.id}/seats`);

  return (
    <div className="min-h-screen bg-[#f6f9f5]">
      <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10 xl:px-0">
        <Link href={`/customer/trips/${trip.id}/seats`} className="text-sm font-semibold text-green-700 hover:underline">
          ← Change seats
        </Link>
        <h1 className="mb-6 mt-3 text-3xl font-extrabold tracking-tight text-green-950 sm:text-4xl">Passenger details</h1>
        <BookingSteps current={3} />
        <CheckoutForm trip={trip} seats={seats} takenOnServer={taken} seatIds={seatIds} />
      </div>
    </div>
  );
}
