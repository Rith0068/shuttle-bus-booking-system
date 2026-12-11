import { useSyncExternalStore } from "react";

/* Bookings are kept in the browser (localStorage) until the Spring Boot API
   is ready. Swap these functions for API calls later. */

export type Passenger = { seat: string; name: string };

export type Booking = {
  code: string;
  createdAt: string;
  tripId: string;
  name: string; // bus service name
  type: string;
  from: string;
  to: string;
  date: string;
  departMin: number;
  durationMin: number;
  price: number; // per person
  passengers: Passenger[];
  contact: { phone: string; email: string };
  total: number;
};

const KEY = "swiftride.bookings";
const EMPTY: Booking[] = [];
const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedValue: Booking[] = EMPTY;

function read(): Booking[] {
  const raw = window.localStorage.getItem(KEY);
  if (raw === cachedRaw) return cachedValue;
  cachedRaw = raw;
  try {
    cachedValue = raw ? (JSON.parse(raw) as Booking[]) : EMPTY;
  } catch {
    cachedValue = EMPTY;
  }
  return cachedValue;
}

function write(bookings: Booking[]) {
  window.localStorage.setItem(KEY, JSON.stringify(bookings));
  listeners.forEach((l) => l());
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

/** null while the page is still loading on the client. */
export function useBookings(): Booking[] | null {
  return useSyncExternalStore<Booking[] | null>(subscribe, read, () => null);
}

export function getBookings(): Booking[] {
  return read();
}

export function seatsBookedFor(tripId: string, bookings: Booking[] | null): string[] {
  return (bookings ?? []).filter((b) => b.tripId === tripId).flatMap((b) => b.passengers.map((p) => p.seat));
}

export function saveBooking(booking: Booking) {
  write([booking, ...read()]);
}

export function cancelBooking(code: string) {
  write(read().filter((b) => b.code !== code));
}

export function makeBookingCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return `SR-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")}`;
}
