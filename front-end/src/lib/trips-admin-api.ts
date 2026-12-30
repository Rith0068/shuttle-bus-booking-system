import axios from "axios";

export interface Location {
  id: number;
  name: string;
  address: string;
}

export interface Route {
  id: number;
  name: string;
  startLocation: Location | null;
  endLocation: Location | null;
}

export interface Bus {
  id: number;
  busCode: string;
  plateNumber: string;
  capacity: number;
  busType: string;
  status: string;
}

export interface Trip {
  id: number;
  route: Route | null;
  bus: Bus | null;
  departureTime: string; // ISO LocalDateTime string, e.g. "2026-12-31T07:00:00"
  arrivalTime: string;
  price: number;
  status: string;
  createdAt: string;
}

export interface TripPayload {
  route: { id: number };
  bus: { id: number };
  departureTime: string;
  arrivalTime: string;
  price: number;
  status: string;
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

export async function getTrips(): Promise<Trip[]> {
  const response = await api.get<Trip[]>("/trips");
  return response.data;
}

export async function getRoutes(): Promise<Route[]> {
  const response = await api.get<Route[]>("/routes");
  return response.data;
}

export async function getBuses(): Promise<Bus[]> {
  const response = await api.get<Bus[]>("/buss");
  return response.data;
}

export async function createTrip(payload: TripPayload): Promise<Trip> {
  const response = await api.post<Trip>("/trips", payload);
  return response.data;
}

export async function updateTrip(id: number, payload: TripPayload): Promise<Trip> {
  const response = await api.put<Trip>(`/trips/${id}`, payload);
  return response.data;
}

export async function deleteTrip(id: number): Promise<void> {
  await api.delete(`/trips/${id}`);
}