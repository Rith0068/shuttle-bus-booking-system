import { Suspense } from "react";
import TripCard from "@/components/trips/trip-card";
import TripFilters from "@/components/trips/trip-filters";
import TripSearchForm from "@/components/trips/trip-search-form";
import TripSort from "@/components/trips/trip-sort";
import { ArrowIcon } from "@/components/trips/icons";
import { searchTrips } from "@/lib/trip-api";
import { applyFilters, formatLongDate, locationName, parseTripQuery, todayISO } from "@/lib/trips";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function TripsPage({ searchParams }: PageProps) {
  return (
    <Suspense fallback={<div className="min-h-screen animate-pulse bg-gray-50" aria-label="Loading trips" />}>
      <TripsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function TripsContent({ searchParams }: PageProps) {
  const query = await parseTripQuery(await searchParams);
  const today = await todayISO();

  const allTrips = await searchTrips(query.from, query.to, query.date);
  const trips = applyFilters(allTrips, query);

  let emptyMessage = "No trips match your filters. Try resetting them.";
  if (query.from === query.to) emptyMessage = "Departure and destination are the same. Please choose two different cities.";
  else if (query.date < today) emptyMessage = "This date has already passed. Please choose a later date.";
  else if (allTrips.length === 0) emptyMessage = "There are no buses on this route yet. Try another route.";

  return (
    <div className="min-h-screen bg-gray-50">
      <TripSearchForm
        key={`${query.from}-${query.to}-${query.date}`}
        from={query.from}
        to={query.to}
        date={query.date}
        minDate={today}
      />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <h1 className="flex flex-wrap items-center gap-x-3 text-3xl font-extrabold tracking-tight text-green-950 sm:text-4xl lg:text-5xl">
          {locationName(query.from)} <ArrowIcon size={32} className="text-gray-500" /> {locationName(query.to)}
        </h1>
        <p className="mt-2 text-gray-500">{formatLongDate(query.date)}</p>

        <div className="mt-6 grid gap-6 sm:mt-8 lg:grid-cols-[300px_1fr]">
          <TripFilters maxPrice={query.maxPrice} time={query.time} availableOnly={query.availableOnly} />

          <section>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="font-bold text-green-950">
                {trips.length} {trips.length === 1 ? "trip" : "trips"} found
              </p>
              <TripSort sort={query.sort} />
            </div>

            {trips.length > 0 ? (
              <div className="flex flex-col gap-4">
                {trips.map((trip) => (
                  <TripCard key={trip.id} trip={trip} />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center text-gray-500">
                {emptyMessage}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
