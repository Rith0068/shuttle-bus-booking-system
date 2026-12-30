"use client";

import { useEffect, useState, type FormEvent } from "react";
import axios from "axios";

type BusStatus = "AVAILABLE" | "BOOKED" | "ON_TRIP" | "MAINTENANCE" | "OUT_OF_SERVICE";
type BusType = "STANDARD" | "VIP" | "SLEEPER" | "MINIVAN" | "LUXURY" | "ELECTRIC";

interface Bus {
  id: number;
  busCode: string;
  plateNumber: string;
  capacity: number;
  busType: BusType;
  status: BusStatus;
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

const STATUS_OPTIONS: BusStatus[] = ["AVAILABLE", "BOOKED", "ON_TRIP", "MAINTENANCE", "OUT_OF_SERVICE"];
const TYPE_OPTIONS: BusType[] = ["STANDARD", "VIP", "SLEEPER", "MINIVAN", "LUXURY", "ELECTRIC"];

const emptyBus = (): Bus => ({
  id: 0,
  busCode: "",
  plateNumber: "",
  capacity: 1,
  busType: "STANDARD",
  status: "AVAILABLE",
});

function statusBadgeClass(status: BusStatus) {
  if (status === "AVAILABLE") return "bg-[#e6f2e5] text-[#286439]";
  if (status === "MAINTENANCE" || status === "OUT_OF_SERVICE") return "bg-red-50 text-red-700";
  return "bg-amber-50 text-amber-700"; // BOOKED / ON_TRIP
}

export default function ManageBuses() {
  const [buses, setBuses] = useState<Bus[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const [editing, setEditing] = useState<Bus | null>(null);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function fetchBuses() {
    try {
      setLoading(true);
      setLoadError("");
      const response = await api.get<Bus[]>("/buss");
      setBuses(response.data);
    } catch (err) {
      console.error("Failed to fetch buses:", err);
      setLoadError("Unable to load buses. Please check the API connection.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchBuses();
  }, []);

  const filtered = buses.filter((bus) =>
    `${bus.busCode} ${bus.plateNumber} ${bus.capacity} ${bus.busType} ${bus.status}`
      .toLowerCase()
      .includes(query.trim().toLowerCase())
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / 10));
  const currentPage = Math.min(page, totalPages);

  function openNew() {
    setMessage("");
    setEditing(emptyBus());
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;

    const busCode = editing.busCode.trim();
    const plateNumber = editing.plateNumber.trim();

    if (!busCode || !plateNumber || !Number.isInteger(editing.capacity) || editing.capacity < 1) {
      setMessage("Enter a bus code, plate number, and valid capacity.");
      return;
    }

    setSaving(true);
    setMessage("");

    const payload = {
      busCode,
      plateNumber,
      capacity: editing.capacity,
      busType: editing.busType,
      status: editing.status,
    };

    try {
      if (editing.id) {
        await api.put(`/buss/${editing.id}`, payload);
      } else {
        await api.post("/buss", payload);
      }
      setEditing(null);
      await fetchBuses();
    } catch (err) {
      console.error("Failed to save bus:", err);
      setMessage("Unable to save bus. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(record: Bus) {
    if (!window.confirm(`Delete bus "${record.busCode}"?`)) return;

    try {
      await api.delete(`/buss/${record.id}`);
      await fetchBuses();
    } catch (err) {
      console.error("Failed to delete bus:", err);
      setMessage("This bus could not be deleted.");
    }
  }

  if (loading) {
    return (
      <p role="status" className="rounded-2xl border border-[#dbe6da] bg-white p-6 text-[#617367]">
        Loading buses...
      </p>
    );
  }

  return (
    <div className="space-y-5 text-[#172d21]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Buses</h1>
          <p className="mt-2 text-sm text-[#617367]">Manage fleet information and capacity.</p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="rounded-lg bg-[#348044] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#286439]"
        >
          + Add bus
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

      <section className="overflow-hidden rounded-2xl border border-[#dbe6da] bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e7eee6] p-4 sm:p-5">
          <label className="w-full sm:max-w-sm">
            <span className="sr-only">Search buses</span>
            <input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="Search buses..."
              className="w-full rounded-lg border border-[#dbe6da] px-3 py-2 text-sm outline-none focus:border-[#348044]"
            />
          </label>
          <span className="text-sm text-[#617367]">{filtered.length} records</span>
        </div>

        {filtered.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-[#f7faf7] text-xs font-bold uppercase tracking-wide text-[#617367]">
                <tr>
                  <th scope="col" className="px-5 py-3">Bus code</th>
                  <th scope="col" className="px-5 py-3">Plate number</th>
                  <th scope="col" className="px-5 py-3">Capacity</th>
                  <th scope="col" className="px-5 py-3">Type</th>
                  <th scope="col" className="px-5 py-3">Status</th>
                  <th scope="col" className="px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf1ec]">
                {filtered.slice((currentPage - 1) * 10, currentPage * 10).map((bus) => (
                  <tr key={bus.id}>
                    <td className="px-5 py-4 font-semibold">{bus.busCode}</td>
                    <td className="px-5 py-4">{bus.plateNumber}</td>
                    <td className="px-5 py-4">{bus.capacity}</td>
                    <td className="px-5 py-4">{bus.busType.toLowerCase()}</td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusBadgeClass(bus.status)}`}>
                        {bus.status.toLowerCase().replaceAll("_", " ")}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4">
                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setMessage("");
                            setEditing({ ...bus });
                          }}
                          className="font-semibold text-[#348044] hover:underline"
                          aria-label={`Edit ${bus.busCode}`}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(bus)}
                          className="font-semibold text-red-600 hover:underline"
                          aria-label={`Delete ${bus.busCode}`}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="p-8 text-center text-sm text-[#617367]">
            No matching records. Add a new record or change the search.
          </p>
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
            aria-label={`${editing.id ? "Edit" : "Add"} bus`}
            className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl sm:p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">{editing.id ? "Edit" : "Add"} bus</h2>
              <button type="button" onClick={() => setEditing(null)} aria-label="Close" className="text-2xl text-[#617367]">
                ×
              </button>
            </div>

            <form onSubmit={save} className="mt-4 grid gap-4">
              <label className="text-sm font-semibold">
                Bus code
                <input
                  required
                  value={editing.busCode}
                  onChange={(event) => setEditing({ ...editing, busCode: event.target.value })}
                  className={inputClass}
                />
              </label>

              <label className="text-sm font-semibold">
                Plate number
                <input
                  required
                  value={editing.plateNumber}
                  onChange={(event) => setEditing({ ...editing, plateNumber: event.target.value })}
                  className={inputClass}
                />
              </label>

              <label className="text-sm font-semibold">
                Capacity
                <input
                  required
                  type="number"
                  min="1"
                  value={editing.capacity}
                  onChange={(event) => setEditing({ ...editing, capacity: Number(event.target.value) })}
                  className={inputClass}
                />
              </label>

              <label className="text-sm font-semibold">
                Bus type
                <select
                  value={editing.busType}
                  onChange={(event) => setEditing({ ...editing, busType: event.target.value as BusType })}
                  className={inputClass}
                >
                  {TYPE_OPTIONS.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </label>

              <label className="text-sm font-semibold">
                Status
                <select
                  value={editing.status}
                  onChange={(event) => setEditing({ ...editing, status: event.target.value as BusStatus })}
                  className={inputClass}
                >
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>{status.replaceAll("_", " ")}</option>
                  ))}
                </select>
              </label>

              {message && <p role="alert" className="text-sm text-red-700">{message}</p>}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-lg border border-[#dbe6da] px-4 py-2 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#348044] px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save bus"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}