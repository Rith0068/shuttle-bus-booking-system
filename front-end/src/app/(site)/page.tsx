import { Suspense } from "react";
import HomeContent, {
  type DestinationItem,
  type RouteItem,
} from "@/components/home/home-content";

import {
  formatDuration, 
  formatPrice,
  getPopularRoutes,
  locationName,
  locations,
  searchTrips,
  todayISO,
} from "@/lib/trip-api";

const DESTINATION_META: Array<{
  code: string;
  description: string;
  image: string;
}> = [
  { code: "sr", description: "Ancient temples & culture", image: "/images/destinations/siem-reap.jpg"},
  { code: "pp", description: "A vibrant capital", image: "/images/destinations/phnom-penh.jpg"},
  { code: "sv", description: "Coastal escapes", image: "/images/destinations/sihanouk.jpg"},
  { code: "kp", description: "Riverside retreats", image: "/images/destinations/kampot.jpg"},
];

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen animate-pulse bg-[#F7FAF6]" />}>
      <HomeData />
    </Suspense>
  )
}

async function HomeData() {
  const today = await todayISO();

  const destinations: DestinationItem[] = DESTINATION_META.map((d) => ({
    code: d.code,
    name: locationName(d.code),
    description: d.description,
    image: d.image,
  }));

  const pairs = getPopularRoutes().slice(0, 4);

  const routes: RouteItem[] = await Promise.all(
    pairs.map(async (r) => {
      const trips = await searchTrips(r.from, r.to, today);
      const minPrice = trips.length
      ? Math.min(...trips.map((t) => t.price))
      : r.basePrice;
      const durationMin = trips[0]?.durationMin ?? r.durationMin;
      
      return {
        from: locationName(r.from),
        fromCode: r.from,
        to: locationName(r.to),
        toCode: r.to,
        duration: `Approx. ${formatDuration(durationMin)}`,
        price: formatPrice(minPrice),
      };
    })
  );

  return (
    <HomeContent
    initialCities={locations}
    initialDestinations={destinations}
    initialRoutes={routes}
    initialDate={today}
    />
  )
}