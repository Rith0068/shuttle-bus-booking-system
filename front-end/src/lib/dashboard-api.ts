import axios from "axios";
import type { DashboardResponse } from "@/types/dashboard";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8080/api"
).replace(/\/+$/, "");

const dashboardApi = axios.create({
  baseURL: API_BASE_URL,
  headers: { Accept: "application/json" },
});

export async function getDashboard(): Promise<DashboardResponse> {
  const { data } = await dashboardApi.get<DashboardResponse>("/admin/dashboard");
  return data;
}
