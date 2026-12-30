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
  busId?: number;
};

/* ---------- seats ---------- */
export const MAX_SEATS = 5;

/** 4 seats per row (A B | C D); the last row may be partial. */
export function seatLabels(capacity: number): string[] {
  return Array.from({ length: capacity }, (_, i) => `${Math.floor(i / 4) + 1}${"ABCD"[i % 4]}`);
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
