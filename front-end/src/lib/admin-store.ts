"use client";

import { useSyncExternalStore } from "react";

export type Bus = { id: string; name: string; plate: string; capacity: number; status: "ACTIVE" | "INACTIVE" | "MAINTENANCE" };
export type Route = { id: string; from: string; to: string; duration: number; distance: number; status: "ACTIVE" | "INACTIVE" };
export type Trip = { id: string; routeId: string; busId: string; date: string; departure: string; arrival: string; price: number; status: "SCHEDULED" | "DEPARTED" | "COMPLETED" | "CANCELLED" };
export type Seat = { id: string; busId: string; number: string; status: "ACTIVE" | "INACTIVE" };
export type AdminBooking = { id: string; tripId: string; customerEmail: string; passengers: { name: string; seat: string }[]; total: number; status: "CONFIRMED" | "PENDING" | "CANCELLED"; paymentStatus: "PAID" | "PENDING" | "REFUNDED" };
export type AdminData = { buses: Bus[]; routes: Route[]; trips: Trip[]; seats: Seat[]; bookings: AdminBooking[] };

export const locations = [
  { id: "pp", name: "Phnom Penh" },
  { id: "sr", name: "Siem Reap" },
  { id: "sh", name: "Sihanoukville" },
  { id: "kp", name: "Kampot" },
  { id: "bb", name: "Battambang" },
];

export function locationName(id: string): string {
  return locations.find((location) => location.id === id)?.name ?? id;
}

export function routeName(data: AdminData, routeId: string): string {
  const route = data.routes.find((item) => item.id === routeId);
  return route ? `${locationName(route.from)} → ${locationName(route.to)}` : "Unknown route";
}

export function tripName(data: AdminData, tripId: string): string {
  const trip = data.trips.find((item) => item.id === tripId);
  return trip ? `${routeName(data, trip.routeId)} · ${trip.date} ${trip.departure}` : "Unknown trip";
}

export function availableSeats(data: AdminData, trip: Trip): number {
  const reserved = new Set(data.bookings
    .filter((booking) => booking.tripId === trip.id && booking.status !== "CANCELLED")
    .flatMap((booking) => booking.passengers.map((passenger) => passenger.seat)));
  return data.seats.filter((seat) => seat.busId === trip.busId && seat.status === "ACTIVE" && !reserved.has(seat.number)).length;
}

const STORAGE_KEY = "swiftride-admin-v2";
const LEGACY_FLEET_KEY = "swiftride-admin-fleet-v1";
const CHANGE_EVENT = "swiftride-admin-change";
let cachedRaw: string | null | undefined;
let cachedData: AdminData | null = null;

function seedData(): AdminData {
  const routes: Route[] = [
    { id: "r1", from: "pp", to: "sr", duration: 330, distance: 314, status: "ACTIVE" },
    { id: "r2", from: "sr", to: "pp", duration: 330, distance: 314, status: "ACTIVE" },
    { id: "r3", from: "pp", to: "sh", duration: 180, distance: 230, status: "ACTIVE" },
    { id: "r4", from: "pp", to: "kp", duration: 180, distance: 150, status: "ACTIVE" },
    { id: "r5", from: "pp", to: "bb", duration: 300, distance: 291, status: "ACTIVE" },
    { id: "r6", from: "sh", to: "pp", duration: 180, distance: 230, status: "ACTIVE" },
    { id: "r7", from: "kp", to: "pp", duration: 180, distance: 150, status: "ACTIVE" },
    { id: "r8", from: "bb", to: "pp", duration: 300, distance: 291, status: "ACTIVE" },
  ];
  const services = [
    { name: "SwiftRide Express", capacity: 32 },
    { name: "SwiftRide Comfort", capacity: 24 },
    { name: "SwiftRide Premium", capacity: 28 },
  ];
  const buses: Bus[] = routes.flatMap((_, routeIndex) => services.map((service, serviceIndex) => {
    const number = routeIndex * services.length + serviceIndex + 1;
    return { id: `b${number}`, ...service, plate: `2A-${1000 + number - 1}`, status: "ACTIVE" };
  }));
  const start = new Date();
  const trips: Trip[] = routes.flatMap((route, routeIndex) => Array.from({ length: 30 }, (_, day) => {
    const date = new Date(start);
    date.setDate(start.getDate() + day);
    return [7, 10, 14].map((hour, serviceIndex) => {
      const arrivalMinutes = hour * 60 + route.duration;
      const basePrice = ["r3", "r6"].includes(route.id) ? 10 : ["r4", "r7"].includes(route.id) ? 8 : 12;
      return {
        id: `${route.id}-${date.toISOString().slice(0, 10)}-${serviceIndex}`,
        routeId: route.id,
        busId: buses[routeIndex * 3 + serviceIndex].id,
        date: date.toISOString().slice(0, 10),
        departure: `${String(hour).padStart(2, "0")}:00`,
        arrival: `${String(Math.floor(arrivalMinutes / 60) % 24).padStart(2, "0")}:${String(arrivalMinutes % 60).padStart(2, "0")}`,
        price: basePrice + serviceIndex * 2,
        status: "SCHEDULED" as const,
      };
    });
  }).flat());
  const seats: Seat[] = buses.flatMap((bus) => Array.from({ length: bus.capacity }, (_, index) => ({
    id: `${bus.id}-${index + 1}`,
    busId: bus.id,
    number: `${String.fromCharCode(65 + Math.floor(index / 4))}${index % 4 + 1}`,
    status: "ACTIVE" as const,
  })));
  return { buses, routes, trips, seats, bookings: [] };
}

function readData(raw: string | null): AdminData {
  const seed = seedData();
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (parsed && typeof parsed === "object" && "buses" in parsed && "routes" in parsed &&
      Array.isArray(parsed.buses) && Array.isArray(parsed.routes)) {
      return {
        buses: parsed.buses as Bus[],
        routes: parsed.routes as Route[],
        trips: "trips" in parsed && Array.isArray(parsed.trips) ? parsed.trips as Trip[] : seed.trips,
        seats: "seats" in parsed && Array.isArray(parsed.seats) ? parsed.seats as Seat[] : seed.seats,
        bookings: "bookings" in parsed && Array.isArray(parsed.bookings) ? parsed.bookings as AdminBooking[] : [],
      };
    }
  } catch {
    // Invalid browser data falls back to the initial records.
  }
  try {
    const legacy: unknown = JSON.parse(window.localStorage.getItem(LEGACY_FLEET_KEY) ?? "null");
    if (legacy && typeof legacy === "object" && "buses" in legacy && "routes" in legacy &&
      Array.isArray(legacy.buses) && Array.isArray(legacy.routes)) {
      const buses = legacy.buses as Bus[];
      const routes = legacy.routes as Route[];
      return {
        ...seed,
        buses,
        routes,
        trips: seed.trips.filter((trip) => buses.some((bus) => bus.id === trip.busId) && routes.some((route) => route.id === trip.routeId)),
        seats: seed.seats.filter((seat) => buses.some((bus) => bus.id === seat.busId)),
      };
    }
  } catch {
    // The old fleet store is optional.
  }
  return seed;
}

export function getAdminData(): AdminData {
  let raw: string | null;
  try { raw = window.localStorage.getItem(STORAGE_KEY); }
  catch { raw = null; }
  if (raw !== cachedRaw || !cachedData) {
    cachedRaw = raw;
    cachedData = readData(raw);
  }
  return cachedData;
}

function subscribe(callback: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function useAdminData(): AdminData | null {
  return useSyncExternalStore(subscribe, getAdminData, () => null);
}

export function saveAdminData(data: AdminData): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    cachedRaw = undefined;
    window.dispatchEvent(new Event(CHANGE_EVENT));
    return true;
  } catch {
    return false;
  }
}
