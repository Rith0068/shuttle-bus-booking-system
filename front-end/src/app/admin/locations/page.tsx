
"use client";

import { useEffect, useState } from "react";
import axios from "axios";

interface Location {
  id: number;
  name: string;
  address: string;
}

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8080/api"
).replace(/\/+$/, "");

const locationsApi = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: "application/json",
  },
});

export default function AdminLocationsPage() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchLocations() {
      try {
        setLoading(true);
        setError("");

        const response = await locationsApi.get<Location[]>("/locations");

        setLocations(response.data);
      } catch (err) {
        console.error("Failed to fetch locations:", err);
        setError("Unable to load locations. Please check the API connection.");
      } finally {
        setLoading(false);
      }
    }

    fetchLocations();
  }, []);

  const totalLocations = locations.length;

  const locationsWithAddress = locations.filter(
    (location) => location.address?.trim()
  ).length;

  return (
    <div className="space-y-7 text-[#172d21]">
      {/* Page heading */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#348044]">
            Network
          </p>

          <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Locations
          </h1>

          <p className="mt-2 text-sm text-[#617367]">
            Cities currently listed in SwiftRide.
          </p>
        </div>

        <span className="rounded-full border border-[#cce5cf] bg-[#e6f2e5] px-3 py-1.5 text-xs font-bold text-[#286439]">
          Live server data
        </span>
      </div>

      {/* Error message */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-white p-4 text-sm text-red-700">
          <p className="font-bold">Locations could not be loaded.</p>
          <p className="mt-1">{error}</p>
        </div>
      )}

      {/* Summary */}
      <section aria-label="Location summary" className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#dbe6da] bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold text-[#617367]">
            Total locations
          </p>

          <p className="mt-2 text-3xl font-extrabold">
            {loading ? "..." : totalLocations}
          </p>

          <p className="mt-1 text-xs text-[#617367]">
            Cities listed below
          </p>
        </div>

        <div className="rounded-2xl border border-[#dbe6da] bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold text-[#617367]">
            Locations with address
          </p>

          <p className="mt-2 text-3xl font-extrabold">
            {loading ? "..." : locationsWithAddress}
          </p>

          <p className="mt-1 text-xs text-[#617367]">
            Locations with an address recorded
          </p>
        </div>
      </section>

      {/* Location table */}
      <section className="overflow-hidden rounded-2xl border border-[#dbe6da] bg-white shadow-sm">
        <div className="border-b border-[#e7eee6] px-5 py-5 sm:px-6">
          <h2 className="text-lg font-bold">All locations</h2>

          <p className="mt-1 text-sm text-[#617367]">
            Locations retrieved from the database
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[570px] text-left text-sm">
            <thead className="bg-[#f7faf7] text-xs font-bold uppercase tracking-wide text-[#617367]">
              <tr>
                <th scope="col" className="px-5 py-3 sm:px-6">
                  Location
                </th>

                <th scope="col" className="px-4 py-3">
                  ID
                </th>

                <th scope="col" className="px-5 py-3 sm:px-6">
                  Address
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#edf1ec]">
              {loading ? (
                <tr>
                  <td colSpan={3} className="px-5 py-10 text-center text-[#617367]">
                    Loading locations...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={3} className="px-5 py-10 text-center text-[#617367]">
                    Could not retrieve locations.
                  </td>
                </tr>
              ) : locations.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-5 py-12 text-center">
                    <p className="font-semibold text-[#172d21]">
                      No locations found
                    </p>
                    <p className="mt-1 text-xs text-[#617367]">
                      There are currently no locations in the database.
                    </p>
                  </td>
                </tr>
              ) : (
                locations.map((location) => (
                  <tr key={location.id}>
                    <td className="px-5 py-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#e6f2e5] text-[#348044]">
                          <svg
                            aria-hidden="true"
                            className="h-5 w-5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                          >
                            <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
                            <circle cx="12" cy="10" r="2.5" />
                          </svg>
                        </span>

                        <span className="font-semibold">
                          {location.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <span className="rounded-md bg-[#f0f5ef] px-2 py-1 font-mono text-xs font-bold text-[#286439]">
                        {location.id}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-[#617367] sm:px-6">
                      {location.address || "No address provided"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
