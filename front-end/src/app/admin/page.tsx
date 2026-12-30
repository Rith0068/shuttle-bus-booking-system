"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { getDashboard } from "@/lib/dashboard-api";
import type { DashboardResponse } from "@/types/dashboard";

export default function AdminPage() {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ message: string; unauthorized: boolean } | null>(null);

  useEffect(() => {
    let active = true;

    getDashboard()
      .then((response) => {
        if (active) setData(response);
      })
      .catch((reason: unknown) => {
        if (!active) return;
        const unauthorized = axios.isAxiosError(reason) &&
          (reason.response?.status === 401 || reason.response?.status === 403);
        setError({
          unauthorized,
          message: unauthorized
            ? "Your account is not authorized to view the admin dashboard."
            : reason instanceof Error ? reason.message : "Could not load dashboard data.",
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const stats = data
    ? [
        { label: "Total bookings", value: data.totalBookings, note: "Recorded reservations" },
        { label: "Scheduled trips", value: data.scheduledTrips, note: "Planned departures" },
        { label: "Active buses", value: data.activeBuses, note: "Ready for service" },
        { label: "Locations", value: data.totalLocations, note: "Cities in the network" },
      ]
    : [];

  return (
    <div className="space-y-7 text-[#172d21]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#348044]">Overview</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">Dashboard</h1>
          <p className="mt-2 text-sm text-[#617367]">A quick look at your shuttle operations.</p>
        </div>
        <span className="rounded-full border border-[#cce5cf] bg-[#e6f2e5] px-3 py-1.5 text-xs font-bold text-[#286439]">Live server data</span>
      </div>

      {loading ? (
        <p role="status" className="rounded-2xl border border-[#dbe6da] bg-white p-6 text-[#617367]">Loading dashboard...</p>
      ) : error ? (
        <div role="alert" className="rounded-2xl border border-red-200 bg-white p-6 text-sm text-red-800">
          <p className="font-bold">{error.unauthorized ? "Admin access required." : "Dashboard data could not be loaded."}</p>
          <p className="mt-1">{error.message}</p>
          {!error.unauthorized && <p className="mt-2 text-red-700">Check that the Spring Boot dashboard endpoint is available and the API base URL is correct.</p>}
        </div>
      ) : data ? (
        <>
          <section aria-label="Key metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-[#dbe6da] bg-white p-5 shadow-sm">
                <p className="text-sm font-semibold text-[#617367]">{stat.label}</p>
                <p className="mt-3 text-3xl font-extrabold tracking-tight">{stat.value}</p>
                <p className="mt-1 text-xs text-[#617367]">{stat.note}</p>
              </div>
            ))}
          </section>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
            <section className="overflow-hidden rounded-2xl border border-[#dbe6da] bg-white shadow-sm">
              <div className="border-b border-[#e7eee6] px-5 py-5 sm:px-6">
                <h2 className="text-lg font-bold">Upcoming departures</h2>
                <p className="mt-1 text-sm text-[#617367]">Next scheduled departures</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] text-left text-sm">
                  <thead className="bg-[#f7faf7] text-xs font-bold uppercase tracking-wide text-[#617367]">
                    <tr><th scope="col" className="px-5 py-3 sm:px-6">Route</th><th scope="col" className="px-4 py-3">Departure</th><th scope="col" className="px-4 py-3">Seats booked</th><th scope="col" className="px-5 py-3 sm:px-6">Status</th></tr>
                  </thead>
                  <tbody className="divide-y divide-[#edf1ec]">
                    {data.upcomingDepartures.length > 0 ? data.upcomingDepartures.map((departure) => (
                      <tr key={departure.tripId}>
                        <td className="px-5 py-4 sm:px-6"><span className="block font-semibold">{departure.routeName}</span><span className="mt-0.5 block text-xs text-[#617367]">{departure.busCode}</span></td>
                        <td className="whitespace-nowrap px-4 py-4 font-medium">{departure.departureTime.replace("T", " ")}</td>
                        <td className="whitespace-nowrap px-4 py-4 text-[#617367]">{departure.seatsBooked} / {departure.totalSeats}</td>
                        <td className="whitespace-nowrap px-5 py-4 sm:px-6"><span className="rounded-full bg-[#e6f2e5] px-2.5 py-1 text-xs font-semibold text-[#286439]">{departure.status.toLowerCase()}</span></td>
                      </tr>
                    )) : (
                      <tr><td colSpan={4} className="px-5 py-8 text-center text-sm text-[#617367] sm:px-6">No upcoming departures.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="h-fit rounded-2xl border border-[#dbe6da] bg-white p-5 shadow-sm sm:p-6">
              <h2 className="text-lg font-bold">Manage locations</h2>
              <p className="mt-2 text-sm leading-6 text-[#617367]">View the cities currently shown in the admin directory.</p>
              <div className="mt-5 rounded-xl bg-[#f0f7ef] p-4">
                <p className="text-2xl font-extrabold text-[#286439]">{data.totalLocations} locations</p>
                <p className="mt-1 text-xs text-[#617367]">Locations in the server database</p>
              </div>
              <Link href="/admin/locations" className="mt-5 inline-flex w-full items-center justify-center rounded-lg bg-[#348044] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#286439]">
                View locations <span aria-hidden="true" className="ml-2">→</span>
              </Link>
            </section>
          </div>
        </>
      ) : null}
    </div>
  );
}
