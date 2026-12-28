export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8080/api"
).replace(/\/+$/, "");

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    let message = text || `Request failed with status ${response.status}`;
    try {
      const data = JSON.parse(text) as { message?: string; error?: string };
      message = data.message || data.error || message;
    } catch {
      // Not JSON; use the raw response text.
    }
    throw new Error(message);
  }

  if (response.status === 204) return undefined as T;
  const text = await response.text();
  if (!text) return undefined as T;
  return response.headers.get("content-type")?.includes("application/json")
    ? (JSON.parse(text) as T)
    : (text as T);
}

export const api = {
  get<T>(path: string) {
    return apiRequest<T>(path, { cache: "no-store" });
  },
  post<T>(path: string, body: unknown) {
    return apiRequest<T>(path, { method: "POST", body: JSON.stringify(body) });
  },
  put<T>(path: string, body: unknown) {
    return apiRequest<T>(path, { method: "PUT", body: JSON.stringify(body) });
  },
  delete<T = void>(path: string) {
    return apiRequest<T>(path, { method: "DELETE" });
  },
};

export type ApiLocation = {
  id: number;
  name: string | null;
  address: string | null;
};

export type ApiRoute = {
  id: number;
  name: string | null;
  startLocation: ApiLocation | null;
  endLocation: ApiLocation | null;
};

export type ApiBus = {
  id: number;
  busCode: string | null;
  busType: string | null;
  capacity: number | null;
  plateNumber: string | null;
  status: string | null;
};

export type ApiTrip = {
  id: number;
  route: ApiRoute | null;
  bus: ApiBus | null;
  departureTime: string;
  arrivalTime: string;
  price: number;
  status: string | null;
  createdAt?: string | null;
};

export type ApiSeat = {
  id: number;
  bus: ApiBus | null;
  seatNumber: string;
  status: "AVAILABLE" | "UNAVAILABLE" | "MAINTENANCE" | "IN_SERVICE";
  seatType: string;
  seatRow: number;
  seatColumn: number;
};

export type ApiBooking = {
  id: number;
  userId: number;
  tripId: number;
  totalAmount: number | null;
  status: "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED";
  bookingReference: string | null;
  paymentMethod: string | null;
  paymentStatus: "PENDING" | "PAID" | "FAILED" | "REFUNDED" | null;
  createdAt: string | null;
  updatedAt: string | null;
};

export type ApiPassenger = {
  id: number;
  seatId: number;
  fullName: string;
  phone: string;
  bookingId: number;
  email: string | null;
};

export type ApiSeatReservation = {
  id: number;
  trip: ApiTrip | null;
  seat: ApiSeat | null;
  passenger: ApiPassenger | null;
  reservedAt: string | null;
};
