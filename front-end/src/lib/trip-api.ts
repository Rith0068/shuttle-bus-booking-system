import {
  api,
  type ApiBooking,
  type ApiSeat,
  type ApiSeatReservation,
  type ApiTrip,
} from "@/lib/api";
import { locations, type Trip } from "@/lib/trips";

const TIME_ZONE = "Asia/Phnom_Penh";

const BUS_TYPE_LABELS: Record<string, string> = {
  STANDARD: "Standard coach",
  VIP: "Reclining seats coach",
  SLEEPER: "Sleeper coach",
  MINIVAN: "Minivan",
  LUXURY: "Luxury coach",
  ELECTRIC: "Electric coach",
};

const BUS_CODE_TYPE_LABELS: Record<string, string> = {
  "SwiftRide Express": "Air-conditioned coach",
  "SwiftRide Comfort": "Reclining seats coach",
  "SwiftRide Economy": "Standard coach",
  "SwiftRide Night": "Sleeper coach",
};

type Availability = {
  seats: ApiSeat[];
  reservations: ApiSeatReservation[];
  bookings: ApiBooking[];
};

export type TripSeatData = {
  trip: Trip;
  taken: string[];
  seatIds: Record<string, number>;
};

function locationCode(name: string | null | undefined): string {
  if (!name) return "";
  return locations.find((location) => location.name.toLowerCase() === name.toLowerCase())?.code ?? name.toLowerCase();
}

function parseDateTime(value: string): { date: string; minutes: number } {
  const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})/.exec(value);
  if (!match) return { date: "", minutes: 0 };
  return {
    date: match[1],
    minutes: Number(match[2]) * 60 + Number(match[3]),
  };
}

function durationMinutes(departure: string, arrival: string): number {
  const diff = (Date.parse(arrival) - Date.parse(departure)) / 60000;
  return Number.isFinite(diff) && diff >= 0 ? Math.round(diff) : 0;
}

function busTypeLabel(bus: ApiTrip["bus"]): string {
  if (!bus) return "Coach";
  return BUS_CODE_TYPE_LABELS[bus.busCode ?? ""] ?? BUS_TYPE_LABELS[bus.busType ?? ""] ?? "Coach";
}

function toTripData(apiTrip: ApiTrip, availability: Availability): TripSeatData {
  const departure = parseDateTime(apiTrip.departureTime);
  const arrival = parseDateTime(apiTrip.arrivalTime);
  const busId = apiTrip.bus?.id;

  const busSeats = availability.seats
    .filter((seat) => seat.bus?.id === busId)
    .sort((a, b) => a.seatRow - b.seatRow || a.seatColumn - b.seatColumn);

  const cancelledBookings = new Set(
    availability.bookings.filter((booking) => booking.status === "CANCELLED").map((booking) => booking.id),
  );
  const taken = new Set(busSeats.filter((seat) => seat.status !== "AVAILABLE").map((seat) => seat.seatNumber));

  for (const reservation of availability.reservations) {
    if (reservation.trip?.id !== apiTrip.id || !reservation.seat?.seatNumber) continue;
    if (!cancelledBookings.has(reservation.passenger?.bookingId ?? -1)) {
      taken.add(reservation.seat.seatNumber);
    }
  }

  const capacity = apiTrip.bus?.capacity ?? busSeats.length;

  return {
    trip: {
      id: String(apiTrip.id),
      name: apiTrip.bus?.busCode || apiTrip.route?.name || `Trip ${apiTrip.id}`,
      type: busTypeLabel(apiTrip.bus),
      from: locationCode(apiTrip.route?.startLocation?.name),
      to: locationCode(apiTrip.route?.endLocation?.name),
      date: departure.date,
      departMin: departure.minutes,
      durationMin:
        durationMinutes(apiTrip.departureTime, apiTrip.arrivalTime) ||
        ((arrival.minutes - departure.minutes + 1440) % 1440),
      price: Number(apiTrip.price),
      capacity,
      seatsLeft: Math.max(0, capacity - taken.size),
      busId,
    },
    taken: [...taken],
    seatIds: Object.fromEntries(busSeats.map((seat) => [seat.seatNumber, seat.id])),
  };
}

async function loadAvailability(): Promise<Availability> {
  const [seats, reservations, bookings] = await Promise.all([
    api.get<ApiSeat[]>("/seats"),
    api.get<ApiSeatReservation[]>("/seat-reservations"),
    api.get<ApiBooking[]>("/bookings"),
  ]);
  return { seats, reservations, bookings };
}

export async function searchTrips(from: string, to: string, date: string): Promise<Trip[]> {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(new Date());
  if (from === to || !date || date < today) return [];

  const [trips, availability] = await Promise.all([api.get<ApiTrip[]>("/trips"), loadAvailability()]);

  return trips
    .filter((trip) => {
      const startCode = locationCode(trip.route?.startLocation?.name);
      const endCode = locationCode(trip.route?.endLocation?.name);
      const departureDate = parseDateTime(trip.departureTime).date;
      return (
        startCode === from &&
        endCode === to &&
        departureDate === date &&
        trip.status?.toUpperCase() !== "CANCELLED"
      );
    })
    .map((trip) => toTripData(trip, availability).trip);
}

async function loadTripSeatData(id: string): Promise<TripSeatData | null> {
  if (!/^\d+$/.test(id)) return null;

  const [apiTrip, availability] = await Promise.all([
    api.get<ApiTrip>(`/trips/${id}`).catch(() => null),
    loadAvailability(),
  ]);
  return apiTrip ? toTripData(apiTrip, availability) : null;
}

export async function getTrip(id: string): Promise<Trip | null> {
  return (await loadTripSeatData(id))?.trip ?? null;
}

export async function getTripSeatData(id: string): Promise<TripSeatData | null> {
  return loadTripSeatData(id);
}
