import type { Booking } from "@/lib/bookings";
import type { Trip } from "@/lib/trips";

/* Hardcoded data for the static trip detail, payment and ticket pages.
   Replace with real data once the API is connected. */
export const sampleTrip: Trip = {
  id: "pp-sr-2026-12-11-express",
  name: "SwiftRide Express",
  type: "Air-conditioned coach",
  from: "pp",
  to: "sr",
  date: "2026-12-11",
  departMin: 7 * 60,
  durationMin: 330,
  price: 12,
  capacity: 32,
  seatsLeft: 28,
};

export const sampleBooking: Booking = {
  code: "SR-8K4M2Q",
  createdAt: "2026-12-11T00:00:00.000Z",
  tripId: sampleTrip.id,
  name: sampleTrip.name,
  type: sampleTrip.type,
  from: sampleTrip.from,
  to: sampleTrip.to,
  date: sampleTrip.date,
  departMin: sampleTrip.departMin,
  durationMin: sampleTrip.durationMin,
  price: sampleTrip.price,
  passengers: [
    { seat: "3A", name: "Sok Dara" },
    { seat: "3B", name: "Chea Sreyleak" },
  ],
  contact: { phone: "+855 12 345 678", email: "dara@example.com" },
  total: sampleTrip.price * 2,
};

export const sampleStops = [
  { time: "7:00 AM", place: "Phnom Penh Station", note: "Boarding starts 30 minutes before departure" },
  { time: "9:45 AM", place: "Kampong Thom rest stop", note: "20 minute break" },
  { time: "12:30 PM", place: "Siem Reap Station", note: "Arrival" },
];
