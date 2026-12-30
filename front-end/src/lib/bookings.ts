"use client";

import { useSyncExternalStore } from "react";

export type Booking = {
  code: string;
  createdAt: string;
  tripId: string;
  name: string;
  type: string;
  from: string;
  to: string;
  date: string;
  departMin: number;
  durationMin: number;
  price: number;
  passengers: { seat: string; name: string; seatId?: number }[];
  contact: { phone: string; email: string };
  fee?: number;
  total: number;
  status?: "confirmed" | "cancelled";
  backendId?: number;
  userId?: number;
  paymentMethod?: string;
};

export const SERVICE_FEE = 0.5;

const STORAGE_KEY = "swiftride-bookings";
const CHANGE_EVENT = "swiftride-bookings-change";
const PENDING_KEY = "swiftride-pending-booking";
const PENDING_CHANGE_EVENT = "swiftride-pending-booking-change";
const EMPTY_BOOKINGS: Booking[] = [];
let cachedValue: string | null = null;
let cachedBookings: Booking[] = EMPTY_BOOKINGS;
let pendingLoaded = false;
let cachedPendingValue: string | null = null;
let cachedPending: Booking | null = null;

export function getBookings(): Booking[] {
  if (typeof window === "undefined") return EMPTY_BOOKINGS;

  const value = window.localStorage.getItem(STORAGE_KEY);
  if (value === cachedValue) return cachedBookings;

  cachedValue = value;
  try {
    const parsed: unknown = value ? JSON.parse(value) : [];
    cachedBookings = Array.isArray(parsed) ? (parsed as Booking[]) : EMPTY_BOOKINGS;
  } catch {
    cachedBookings = EMPTY_BOOKINGS;
  }
  return cachedBookings;
}

function subscribe(callback: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function useBookings(): Booking[] | null {
  return useSyncExternalStore(subscribe, getBookings, () => null);
}

function writeBookings(bookings: Booking[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function saveBooking(booking: Booking): void {
  writeBookings([booking, ...getBookings()]);
}

export function cancelBooking(code: string): void {
  writeBookings(
    getBookings().map((booking) =>
      booking.code === code ? { ...booking, status: "cancelled" as const } : booking,
    ),
  );
}

export function seatsBookedFor(tripId: string, bookings: Booking[] | null): string[] {
  return (bookings ?? EMPTY_BOOKINGS)
    .filter((booking) => booking.tripId === tripId && booking.status !== "cancelled")
    .flatMap((booking) => booking.passengers.map((passenger) => passenger.seat));
}

export function makeBookingCode(): string {
  return `SR-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
}

export function getPendingBooking(): Booking | null {
  if (typeof window === "undefined") return null;

  const value = window.sessionStorage.getItem(PENDING_KEY);
  if (pendingLoaded && value === cachedPendingValue) return cachedPending;

  pendingLoaded = true;
  cachedPendingValue = value;
  try {
    const parsed: unknown = value ? JSON.parse(value) : null;
    cachedPending = parsed && typeof parsed === "object" && "code" in parsed ? (parsed as Booking) : null;
  } catch {
    cachedPending = null;
  }
  return cachedPending;
}

function subscribePending(callback: () => void): () => void {
  window.addEventListener(PENDING_CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(PENDING_CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function usePendingBooking(): Booking | null | undefined {
  return useSyncExternalStore(subscribePending, getPendingBooking, () => undefined);
}

function writePendingBooking(booking: Booking | null): void {
  if (booking) {
    window.sessionStorage.setItem(PENDING_KEY, JSON.stringify(booking));
  } else {
    window.sessionStorage.removeItem(PENDING_KEY);
  }
  window.dispatchEvent(new Event(PENDING_CHANGE_EVENT));
}

export function savePendingBooking(booking: Booking): void {
  writePendingBooking(booking);
}

export function clearPendingBooking(): void {
  writePendingBooking(null);
}
