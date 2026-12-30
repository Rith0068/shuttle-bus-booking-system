import axios from "axios";

export interface Bus {
  id: number;
  busCode: string;
  plateNumber: string;
  capacity: number;
  busType: string;
  status: string;
}

export type SeatStatus = "AVAILABLE" | "UNAVAILABLE" | "MAINTENANCE" | "IN_SERVICE";
export type SeatType = "STANDARD" | "VIP" | "BUSINESS" | "SLEEPER";

export interface Seat {
  id: number;
  bus: Bus | null;
  seatNumber: string;
  status: SeatStatus;
  seatType: SeatType;
  seatRow: number;
  seatColumn: number;
}

export interface SeatPayload {
  bus: { id: number };
  seatNumber: string;
  status: SeatStatus;
  seatType: SeatType;
  seatRow: number;
  seatColumn: number;
}

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8080/api"
).replace(/\/+$/, "");

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { Accept: "application/json", "Content-Type": "application/json" },
});

export async function getSeats(): Promise<Seat[]> {
  const response = await api.get<Seat[]>("/seats");
  return response.data;
}

export async function getBuses(): Promise<Bus[]> {
  const response = await api.get<Bus[]>("/buss");
  return response.data;
}

export async function createSeat(payload: SeatPayload): Promise<Seat> {
  const response = await api.post<Seat>("/seats", payload);
  return response.data;
}

export async function updateSeat(id: number, payload: SeatPayload): Promise<Seat> {
  const response = await api.put<Seat>(`/seats/${id}`, payload);
  return response.data;
}

export async function deleteSeat(id: number): Promise<void> {
  await api.delete(`/seats/${id}`);
}