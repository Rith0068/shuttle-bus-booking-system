import type { Booking } from "@/lib/bookings";
import type { Trip } from "@/lib/trips";

export const sampleTrip: Trip = {
  id: "pp-sr-2026-12-20-express",
  name: "SwiftRide Express",
  type: "Air-conditioned coach",
  from: "pp",
  to: "sr",
  date: "2026-12-20",
  departMin: 7 * 60,
  durationMin: 330,
  price: 12,
  capacity: 32,
  seatsLeft: 20,
};

export const sampleBooking: Booking = {
  code: "SR-PREVIEW",
  createdAt: "2026-12-18T00:00:00.000Z",
  tripId: sampleTrip.id,
  name: sampleTrip.name,
  type: sampleTrip.type,
  from: sampleTrip.from,
  to: sampleTrip.to,
  date: sampleTrip.date,
  departMin: sampleTrip.departMin,
  durationMin: sampleTrip.durationMin,
  price: sampleTrip.price,
  passengers: [{ seat: "1A", name: "Preview Passenger" }],
  contact: { phone: "+855 12 345 678", email: "preview@example.com" },
  total: sampleTrip.price,
};
