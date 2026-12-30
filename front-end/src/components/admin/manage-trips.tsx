"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  createTrip,
  deleteTrip,
  getBuses,
  getRoutes,
  getTrips,
  updateTrip,
  type Bus,
  type Route,
  type Trip,
} from "@/lib/trips-admin-api";

interface TripFormState {
  id: number;
  routeId: string;
  busId: string;
  travelDate: string; // yyyy-mm-dd, from <input type="date">
  departureTime: string; // HH:mm, from <input type="time">
  arrivalTime: string; // HH:mm
  price: string;
  status: string;
}

const inputClass =
  "mt-1 w-full rounded-lg border border-[#dbe6da] bg-white px-3 py-2.5 text-sm text-[#172d21] outline-none focus:border-[#348044]";

const STATUS_OPTIONS = ["scheduled", "departed", "arrived", "cancelled"];

function routeLabel(route: Route | null) {
  if (!route) return "Unknown route";
  return `${route.startLocation?.name ?? "?"} → ${route.endLocation?.name ?? "?"}`;
}

function busLabel(bus: Bus | null) {
  if (!bus) return "Unknown bus";
  return `${bus.busCode} · ${bus.plateNumber}`;
}

// Split a backend LocalDateTime ("2026-12-31T07:00:00") into date + time parts for the two inputs
function splitDateTime(value: string): { date: string; time: string } {
  const [date, timePart] = value.split("T");
  const time = (timePart ?? "00:00:00").slice(0, 5); // "07:00:00" -> "07:00"
  return { date: date ?? "", time };
}

// Combine date ("2026-12-31") + time ("07:00") back into "2026-12-31T07:00:00" for the backend
function combineDateTime(date: string, time: string): string {
  return `${date}T${time}:00`;
}

function emptyForm(routes: Route[], buses: Bus[]): TripFormState {
  return {
    id: 0,
    routeId: routes[0] ? String(routes[0].id) : "",
    busId: buses[0] ? String(buses[0].id) : "",
    travelDate: "",
    departureTime: "",
    arrivalTime: "",
    price: "",
    status: "scheduled",
  };
}

export default function ManageTrips() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [buses, setBuses] = useState<Bus[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const [editing, setEditing] = useState<TripFormState | null>(null);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function fetchAll() {
    try {
      setLoading(true);
      setLoadError("");

      const [tripsData, routesData, busesData] = await Promise.all([
        getTrips(),
        getRoutes(),
        getBuses(),
      ]);

      setTrips(tripsData);
      setRoutes(routesData);
      setBuses(busesData);
    } catch (err) {
      console.error("Failed to fetch trips:", err);
      setLoadError("Unable to load schedules & trips. Please check the API connection.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAll();
  }, []);

  const filtered = trips.filter((trip) =>
    `${routeLabel(trip.route)} ${busLabel(trip.bus)} ${trip.status}`
      .toLowerCase()
      .includes(query.trim().toLowerCase())
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / 10));
  const currentPage = Math.min(page, totalPages);

  function openNew() {
    setMessage("");
    setEditing(emptyForm(routes, buses));
  }

  function openEdit(trip: Trip) {
    setMessage("");
    const departure = splitDateTime(trip.departureTime);
    const arrival = splitDateTime(trip.arrivalTime);
    setEditing({
      id: trip.id,
      routeId: trip.route ? String(trip.route.id) : "",
      busId: trip.bus ? String(trip.bus.id) : "",
      travelDate: departure.date,
      departureTime: departure.time,
      arrivalTime: arrival.time,
      price: String(trip.price),
      status: trip.status,
    });
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;

    if (!editing.routeId || !editing.busId) {
      setMessage("Choose a route and a bus.");
      return;
    }
    if (!editing.travelDate || !editing.departureTime || !editing.arrivalTime) {
      setMessage("Enter the travel date, departure time, and arrival time.");
      return;
    }
    const priceNumber = Number(editing.price);
    if (!Number.isFinite(priceNumber) || priceNumber < 0) {
      setMessage("Enter a valid price.");
      return;
    }

    setSaving(true);
    setMessage("");

    const payload = {
      route: { id: Number(editing.routeId) },
      bus: { id: Number(editing.busId) },
      departureTime: combineDateTime(editing.travelDate, editing.departureTime),
      arrivalTime: combineDateTime(editing.travelDate, editing.arrivalTime),
      price: priceNumber,
      status: editing.status,
    };

    try {
      if (editing.id) {
        await updateTrip(editing.id, payload);
      } else {
        await createTrip(payload);
      }
      setEditing(null);
      await fetchAll();
    } catch (err) {
      console.error("Failed to save trip:", err);
      setMessage("Unable to save trip. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(trip: Trip) {
    if (!window.confirm(`Delete this trip (${routeLabel(trip.route)})?`)) return;

    try {
      await deleteTrip(trip.id);
      await fetchAll();
    } catch (err) {
      console.error("Failed to delete trip:", err);
      setMessage("This trip could not be deleted.");
    }
  }

  if (loading) {
    return (
      <p role="status" className="rounded-2xl border border-[#dbe6da] bg-white p-6 text-[#617367]">
        Loading schedules & trips...
      </p>
    );
  }

  const canAdd = routes.length > 0 && buses.length > 0;

  return (
    <div className="space-y-5 text-[#172d21]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Schedules & trips</h1>
          <p className="mt-2 text-sm text-[#617367]">Set departure times, arrival times and fares.</p>
        </div>
        <button
          type="button"
          onClick={openNew}
          disabled={!canAdd}
          className="flex items-center gap-2 rounded-lg bg-[#348044] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#286439] disabled:opacity-50"
        >
          <span aria-hidden="true">+</span> Add trip
        </button>
      </div>

      {loadError && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {loadError}
        </p>
      )}
      {message && !editing && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {message}
        </p>
      )}
      {!canAdd && !loadError && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          You need at least one route and one bus before you can create a trip.
        </p>
      )}

      <section className="overflow-hidden rounded-2xl border border-[#dbe6da] bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e7eee6] p-4 sm:p-5">
          <label className="relative w-full sm:max-w-sm">
            <span className="sr-only">Search schedules & trips</span>
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9fb2a0]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3-3" />
            </svg>
            <input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="Search schedules & trips..."
              className="w-full rounded-lg border border-[#dbe6da] py-2 pl-9 pr-3 text-sm outline-none focus:border-[#348044]"
            />
          </label>
          <span className="text-sm text-[#617367]">{filtered.length} records</span>
        </div>

        {filtered.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-[#f7faf7] text-xs font-bold uppercase tracking-wide text-[#617367]">
                <tr>
                  <th scope="col" className="px-5 py-3">Route</th>
                  <th scope="col" className="px-5 py-3">Bus</th>
                  <th scope="col" className="px-5 py-3">Departure</th>
                  <th scope="col" className="px-5 py-3">Arrival</th>
                  <th scope="col" className="px-5 py-3">Price</th>
                  <th scope="col" className="px-5 py-3">Status</th>
                  <th scope="col" className="px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf1ec]">
                {filtered.slice((currentPage - 1) * 10, currentPage * 10).map((trip) => (
                  <tr key={trip.id}>
                    <td className="px-5 py-4 font-semibold">{routeLabel(trip.route)}</td>
                    <td className="px-5 py-4">{busLabel(trip.bus)}</td>
                    <td className="px-5 py-4">{trip.departureTime.replace("T", " ")}</td>
                    <td className="px-5 py-4">{trip.arrivalTime.replace("T", " ")}</td>
                    <td className="px-5 py-4">${Number(trip.price).toFixed(2)}</td>
                    <td className="px-5 py-4">
                      <span className="rounded-full bg-[#e6f2e5] px-2.5 py-1 text-xs font-semibold text-[#286439]">
                        {trip.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(trip)}
                          aria-label={`Edit trip ${routeLabel(trip.route)}`}
                          className="grid h-8 w-8 place-items-center rounded-lg border border-[#dbe6da] text-[#348044] hover:bg-[#f7faf7]"
                        >
                          <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 20h9" />
                            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(trip)}
                          aria-label={`Delete trip ${routeLabel(trip.route)}`}
                          className="grid h-8 w-8 place-items-center rounded-lg border border-[#dbe6da] text-red-600 hover:bg-red-50"
                        >
                          <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M3 6h18" />
                            <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0-1 14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L4 6" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="p-8 text-center text-sm text-[#617367]">No matching records. Add a new record or change the search.</p>
        )}

        <div className="flex items-center justify-end gap-3 border-t border-[#e7eee6] p-4 text-sm">
          <span>Page {currentPage} of {totalPages}</span>
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => setPage(currentPage - 1)}
            className="rounded border border-[#dbe6da] px-3 py-1 disabled:opacity-40"
            aria-label="Previous page"
          >
            ←
          </button>
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => setPage(currentPage + 1)}
            className="rounded border border-[#dbe6da] px-3 py-1 disabled:opacity-40"
            aria-label="Next page"
          >
            →
          </button>
        </div>
      </section>

      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#102f1f]/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setEditing(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${editing.id ? "Edit" : "Add"} trip`}
            className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl sm:p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">{editing.id ? "Edit" : "Add"} trip</h2>
              <button type="button" onClick={() => setEditing(null)} aria-label="Close" className="text-2xl text-[#617367]">
                ×
              </button>
            </div>

            <form onSubmit={save} className="mt-4 grid gap-4">
              <label className="text-sm font-semibold">
                Route
                <select
                  value={editing.routeId}
                  onChange={(event) => setEditing({ ...editing, routeId: event.target.value })}
                  className={inputClass}
                >
                  {routes.map((route) => (
                    <option key={route.id} value={route.id}>{routeLabel(route)}</option>
                  ))}
                </select>
              </label>

              <label className="text-sm font-semibold">
                Bus
                <select
                  value={editing.busId}
                  onChange={(event) => setEditing({ ...editing, busId: event.target.value })}
                  className={inputClass}
                >
                  {buses.map((bus) => (
                    <option key={bus.id} value={bus.id}>{busLabel(bus)}</option>
                  ))}
                </select>
              </label>

              <label className="text-sm font-semibold">
                Travel date
                <input
                  required
                  type="date"
                  value={editing.travelDate}
                  onChange={(event) => setEditing({ ...editing, travelDate: event.target.value })}
                  className={inputClass}
                />
              </label>

              <label className="text-sm font-semibold">
                Departure time
                <input
                  required
                  type="time"
                  value={editing.departureTime}
                  onChange={(event) => setEditing({ ...editing, departureTime: event.target.value })}
                  className={inputClass}
                />
              </label>

              <label className="text-sm font-semibold">
                Arrival time
                <input
                  required
                  type="time"
                  value={editing.arrivalTime}
                  onChange={(event) => setEditing({ ...editing, arrivalTime: event.target.value })}
                  className={inputClass}
                />
              </label>

              <label className="text-sm font-semibold">
                Price (USD)
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={editing.price}
                  onChange={(event) => setEditing({ ...editing, price: event.target.value })}
                  className={inputClass}
                />
              </label>

              <label className="text-sm font-semibold">
                Status
                <select
                  value={editing.status}
                  onChange={(event) => setEditing({ ...editing, status: event.target.value })}
                  className={inputClass}
                >
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </label>

              {message && <p role="alert" className="text-sm text-red-700">{message}</p>}

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setEditing(null)} className="rounded-lg border border-[#dbe6da] px-4 py-2 text-sm font-semibold">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#348044] px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save trip"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}