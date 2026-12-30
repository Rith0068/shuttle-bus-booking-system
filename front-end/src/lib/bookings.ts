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
  passengers: { seat: string; name: string }[];
  contact: { phone: string; email: string };
  total: number;
};

const STORAGE_KEY = "swiftride-bookings";
const CHANGE_EVENT = "swiftride-bookings-change";
const EMPTY_BOOKINGS: Booking[] = [];
let cachedValue: string | null = null;
let cachedBookings: Booking[] = EMPTY_BOOKINGS;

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
  writeBookings(getBookings().filter((booking) => booking.code !== code));
}

export function seatsBookedFor(tripId: string, bookings: Booking[] | null): string[] {
  return (bookings ?? EMPTY_BOOKINGS)
    .filter((booking) => booking.tripId === tripId)
    .flatMap((booking) => booking.passengers.map((passenger) => passenger.seat));
}

export function makeBookingCode(): string {
  return `SR-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
}
