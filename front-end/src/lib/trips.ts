import { io } from "next/cache";
import { firstQueryValue } from "@/lib/utils";

/* ---------- locations ---------- */
export type Location = { code: string; name: string };

export const locations: Location[] = [
  { code: "pp", name: "Phnom Penh" },
  { code: "sr", name: "Siem Reap" },
  { code: "sv", name: "Sihanoukville" },
  { code: "kp", name: "Kampot" },
  { code: "bb", name: "Battambang" },
];

export function locationName(code: string): string {
  return locations.find((l) => l.code === code)?.name ?? code;
}

/* ---------- query (everything lives in the URL) ---------- */
export type TimeFilter = "any" | "morning" | "afternoon" | "evening";
export type SortKey = "departure" | "price-asc" | "price-desc";

export const PRICE_MIN = 5;
export const PRICE_MAX = 30;

export type TripQuery = {
  from: string;
  to: string;
  date: string;
  maxPrice: number;
  time: TimeFilter;
  availableOnly: boolean;
  sort: SortKey;
};

const TIME_ZONE = "Asia/Phnom_Penh";

/** Today's date (YYYY-MM-DD) in Cambodia. */
export async function todayISO(): Promise<string> {
  await io(); // the date changes every request, so keep it out of the static shell
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(new Date());
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/** "Fri, Dec 11, 2026" */
export function formatLongDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

type RawParams = Record<string, string | string[] | undefined>;

export async function parseTripQuery(params: RawParams): Promise<TripQuery> {
  const codes = locations.map((l) => l.code);
  const from = firstQueryValue(params.from).toLowerCase();
  const to = firstQueryValue(params.to).toLowerCase();
  const date = firstQueryValue(params.date);
  const time = firstQueryValue(params.time);
  const sort = firstQueryValue(params.sort);
  const price = Number(firstQueryValue(params.maxPrice));

  return {
    from: codes.includes(from) ? from : "pp",
    to: codes.includes(to) ? to : "sr",
    date: isValidDate(date) ? date : await todayISO(),
    maxPrice: Number.isFinite(price) && price > 0 ? Math.min(PRICE_MAX, Math.max(PRICE_MIN, price)) : PRICE_MAX,
    time: (["morning", "afternoon", "evening"] as const).find((t) => t === time) ?? "any",
    availableOnly: firstQueryValue(params.available) === "1",
    sort: (["price-asc", "price-desc"] as const).find((s) => s === sort) ?? "departure",
  };
}

/* ---------- trips ---------- */
export type Trip = {
  id: string;
  name: string;
  type: string;
  from: string;
  to: string;
  date: string;
  departMin: number; // minutes after midnight
  durationMin: number;
  price: number;
  capacity: number;
  seatsLeft: number;
};

/* Sample data. Replace searchTrips() with a fetch to the Spring Boot API
   (see apiUrl() in lib/api.ts) once the back end exposes a trips endpoint. */
const routes: Record<string, { durationMin: number; basePrice: number }> = {
  "pp-sr": { durationMin: 330, basePrice: 12 },
  "pp-sv": { durationMin: 240, basePrice: 9 },
  "pp-kp": { durationMin: 180, basePrice: 7 },
  "bb-pp": { durationMin: 330, basePrice: 11 },
  "bb-sr": { durationMin: 210, basePrice: 8 },
  "kp-sv": { durationMin: 90, basePrice: 5 },
};

const services = [
  { key: "express", name: "SwiftRide Express", type: "Air-conditioned coach", departMin: 7 * 60, capacity: 32, factor: 1, extraMin: 0 },
  { key: "comfort", name: "SwiftRide Comfort", type: "Reclining seats coach", departMin: 9 * 60, capacity: 24, factor: 1.25, extraMin: 0 },
  { key: "economy", name: "SwiftRide Economy", type: "Standard coach", departMin: 13 * 60, capacity: 18, factor: 0.85, extraMin: 15 },
  { key: "night", name: "SwiftRide Night", type: "Sleeper coach", departMin: 21 * 60, capacity: 20, factor: 1.4, extraMin: 0 },
];

function hash(text: string): number {
  let h = 0;
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

export async function searchTrips(from: string, to: string, date: string): Promise<Trip[]> {
  if (from === to || date < (await todayISO())) return [];
  const route = routes[[from, to].sort().join("-")];
  if (!route) return [];

  return services.map((s) => {
    const id = `${from}-${to}-${date}-${s.key}`;
    const h = hash(id);
    return {
      id,
      name: s.name,
      type: s.type,
      from,
      to,
      date,
      departMin: s.departMin,
      durationMin: route.durationMin + s.extraMin,
      price: Math.round(route.basePrice * s.factor * 2) / 2,
      capacity: s.capacity,
      seatsLeft: h % 100 < 8 ? 0 : 1 + (h % s.capacity),
    };
  });
}

export async function getTrip(id: string): Promise<Trip | null> {
  const m = /^([a-z]{2})-([a-z]{2})-(\d{4}-\d{2}-\d{2})-([a-z]+)$/.exec(id);
  if (!m) return null;
  const trips = await searchTrips(m[1], m[2], m[3]);
  return trips.find((t) => t.id === id) ?? null;
}

/* ---------- seats ---------- */
export const MAX_SEATS = 5;

/** 4 seats per row (A B | C D); the last row may be partial. */
export function seatLabels(capacity: number): string[] {
  return Array.from({ length: capacity }, (_, i) => `${Math.floor(i / 4) + 1}${"ABCD"[i % 4]}`);
}

/** Seats already sold on this trip (deterministic sample data). */
export function takenSeats(trip: Trip): string[] {
  const count = trip.capacity - trip.seatsLeft;
  return seatLabels(trip.capacity)
    .map((seat) => ({ seat, key: hash(`${trip.id}-${seat}`) }))
    .sort((a, b) => a.key - b.key)
    .slice(0, count)
    .map((x) => x.seat);
}

export function applyFilters(trips: Trip[], q: TripQuery): Trip[] {
  const slot = (min: number): TimeFilter => (min < 12 * 60 ? "morning" : min < 18 * 60 ? "afternoon" : "evening");
  return trips
    .filter((t) => t.price <= q.maxPrice)
    .filter((t) => q.time === "any" || slot(t.departMin) === q.time)
    .filter((t) => !q.availableOnly || t.seatsLeft > 0)
    .sort((a, b) =>
      q.sort === "price-asc" ? a.price - b.price : q.sort === "price-desc" ? b.price - a.price : a.departMin - b.departMin,
    );
}

/* ---------- formatting ---------- */
export function formatTime(totalMin: number): string {
  const m = ((totalMin % 1440) + 1440) % 1440;
  const h24 = Math.floor(m / 60);
  const suffix = h24 >= 12 ? "PM" : "AM";
  return `${h24 % 12 || 12}:${String(m % 60).padStart(2, "0")} ${suffix}`;
}

export function formatDuration(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? (m ? `${h}h ${m}m` : `${h}h`) : `${m}m`;
}

export function formatPrice(price: number): string {
  return `$${price.toFixed(2)}`;
}

export function getPopularRoutes() {
  return Object.entries(routes).map(([key, cfg]) => {
    const [from, to] = key.split("-");
    return { from, to, durationMin: cfg.durationMin, basePrice: cfg.basePrice };
  });
}
