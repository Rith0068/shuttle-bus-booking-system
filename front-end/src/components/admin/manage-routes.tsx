"use client";

import { useEffect, useState, type FormEvent } from "react";
import axios from "axios";

interface Location {
  id: number;
  name: string;
  address: string;
}

interface Route {
  id: number;
  name: string;
  startLocation: Location | null;
  endLocation: Location | null;
}

// Shape of the form state while adding/editing — holds location ids as strings
// (so they bind cleanly to <select> values) instead of full Location objects.
interface RouteFormState {
  id: number;
  name: string;
  startLocationId: string;
  endLocationId: string;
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

const inputClass =
  "mt-1 w-full rounded-lg border border-[#dbe6da] bg-white px-3 py-2.5 text-sm text-[#172d21] outline-none focus:border-[#348044]";

function emptyForm(): RouteFormState {
  return { id: 0, name: "", startLocationId: "", endLocationId: "" };
}

export default function ManageRoutes() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const [editing, setEditing] = useState<RouteFormState | null>(null);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function fetchAll() {
    try {
      setLoading(true);
      setLoadError("");

      // fetch both in parallel since the route form needs the location list too
      const [routesRes, locationsRes] = await Promise.all([
        api.get<Route[]>("/routes"),
        api.get<Location[]>("/locations"),
      ]);

      setRoutes(routesRes.data);
      setLocations(locationsRes.data);
    } catch (err) {
      console.error("Failed to fetch routes:", err);
      setLoadError("Unable to load routes. Please check the API connection.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAll();
  }, []);

  function locationName(location: Location | null) {
    return location?.name ?? "Unknown";
  }

  const filtered = routes.filter((route) =>
    `${route.name} ${locationName(route.startLocation)} ${locationName(route.endLocation)}`
      .toLowerCase()
      .includes(query.trim().toLowerCase())
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / 10));
  const currentPage = Math.min(page, totalPages);

  function openNew() {
    setMessage("");
    setEditing({
      ...emptyForm(),
      startLocationId: locations[0] ? String(locations[0].id) : "",
      endLocationId: locations[1] ? String(locations[1].id) : locations[0] ? String(locations[0].id) : "",
    });
  }

  function openEdit(route: Route) {
    setMessage("");
    setEditing({
      id: route.id,
      name: route.name ?? "",
      startLocationId: route.startLocation ? String(route.startLocation.id) : "",
      endLocationId: route.endLocation ? String(route.endLocation.id) : "",
    });
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;

    const name = editing.name.trim();

    if (!editing.startLocationId || !editing.endLocationId) {
      setMessage("Choose a departure and destination.");
      return;
    }
    if (editing.startLocationId === editing.endLocationId) {
      setMessage("Departure and destination must be different.");
      return;
    }

    setSaving(true);
    setMessage("");

    const payload = {
      name: name || undefined,
      startLocation: { id: Number(editing.startLocationId) },
      endLocation: { id: Number(editing.endLocationId) },
    };

    try {
      if (editing.id) {
        await api.put(`/routes/${editing.id}`, payload);
      } else {
        await api.post("/routes", payload);
      }
      setEditing(null);
      await fetchAll();
    } catch (err) {
      console.error("Failed to save route:", err);
      setMessage("Unable to save route. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(record: Route) {
    if (!window.confirm(`Delete route "${locationName(record.startLocation)} → ${locationName(record.endLocation)}"?`)) return;

    try {
      await api.delete(`/routes/${record.id}`);
      await fetchAll();
    } catch (err) {
      console.error("Failed to delete route:", err);
      setMessage("This route could not be deleted.");
    }
  }

  if (loading) {
    return (
      <p role="status" className="rounded-2xl border border-[#dbe6da] bg-white p-6 text-[#617367]">
        Loading routes...
      </p>
    );
  }

  return (
    <div className="space-y-5 text-[#172d21]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Routes</h1>
          <p className="mt-2 text-sm text-[#617367]">Manage routes between stations.</p>
        </div>
        <button
          type="button"
          onClick={openNew}
          disabled={locations.length < 2}
          className="flex items-center gap-2 rounded-lg bg-[#348044] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#286439] disabled:opacity-50"
        >
          <span aria-hidden="true">+</span> Add route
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
      {locations.length < 2 && !loadError && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          You need at least two locations before you can create a route.
        </p>
      )}

      <section className="overflow-hidden rounded-2xl border border-[#dbe6da] bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e7eee6] p-4 sm:p-5">
          <label className="relative w-full sm:max-w-sm">
            <span className="sr-only">Search routes</span>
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
              placeholder="Search routes..."
              className="w-full rounded-lg border border-[#dbe6da] py-2 pl-9 pr-3 text-sm outline-none focus:border-[#348044]"
            />
          </label>
          <span className="text-sm text-[#617367]">{filtered.length} records</span>
        </div>

        {filtered.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[570px] text-left text-sm">
              <thead className="bg-[#f7faf7] text-xs font-bold uppercase tracking-wide text-[#617367]">
                <tr>
                  <th scope="col" className="px-5 py-3">Departure</th>
                  <th scope="col" className="px-5 py-3">Destination</th>
                  <th scope="col" className="px-5 py-3">Name</th>
                  <th scope="col" className="px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf1ec]">
                {filtered.slice((currentPage - 1) * 10, currentPage * 10).map((route) => (
                  <tr key={route.id}>
                    <td className="px-5 py-4 font-semibold">{locationName(route.startLocation)}</td>
                    <td className="px-5 py-4">{locationName(route.endLocation)}</td>
                    <td className="px-5 py-4">{route.name || "—"}</td>
                    <td className="whitespace-nowrap px-5 py-4">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(route)}
                          aria-label={`Edit ${locationName(route.startLocation)} to ${locationName(route.endLocation)}`}
                          className="grid h-8 w-8 place-items-center rounded-lg border border-[#dbe6da] text-[#348044] hover:bg-[#f7faf7]"
                        >
                          <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 20h9" />
                            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(route)}
                          aria-label={`Delete ${locationName(route.startLocation)} to ${locationName(route.endLocation)}`}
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
            aria-label={`${editing.id ? "Edit" : "Add"} route`}
            className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl sm:p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">{editing.id ? "Edit" : "Add"} route</h2>
              <button type="button" onClick={() => setEditing(null)} aria-label="Close" className="text-2xl text-[#617367]">
                ×
              </button>
            </div>

            <form onSubmit={save} className="mt-4 grid gap-4">
              <label className="text-sm font-semibold">
                Name (optional)
                <input
                  value={editing.name}
                  onChange={(event) => setEditing({ ...editing, name: event.target.value })}
                  placeholder="e.g. PP-SR"
                  className={inputClass}
                />
              </label>

              <label className="text-sm font-semibold">
                Departure
                <select
                  value={editing.startLocationId}
                  onChange={(event) => setEditing({ ...editing, startLocationId: event.target.value })}
                  className={inputClass}
                >
                  {locations.map((location) => (
                    <option key={location.id} value={location.id}>{location.name}</option>
                  ))}
                </select>
              </label>

              <label className="text-sm font-semibold">
                Destination
                <select
                  value={editing.endLocationId}
                  onChange={(event) => setEditing({ ...editing, endLocationId: event.target.value })}
                  className={inputClass}
                >
                  {locations.map((location) => (
                    <option key={location.id} value={location.id}>{location.name}</option>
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
                  {saving ? "Saving..." : "Save route"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}   