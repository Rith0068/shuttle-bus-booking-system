"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  createSeat,
  deleteSeat,
  getBuses,
  getSeats,
  updateSeat,
  type Bus,
  type Seat,
  type SeatStatus,
  type SeatType,
} from "@/lib/seats-admin-api";

interface SeatFormState {
  id: number;
  busId: string;
  seatNumber: string;
  seatRow: string;
  seatColumn: string;
  seatType: SeatType;
  status: SeatStatus;
}

const inputClass =
  "mt-1 w-full rounded-lg border border-[#dbe6da] bg-white px-3 py-2.5 text-sm text-[#172d21] outline-none focus:border-[#348044]";

const STATUS_OPTIONS: SeatStatus[] = ["AVAILABLE", "UNAVAILABLE", "MAINTENANCE", "IN_SERVICE"];
const TYPE_OPTIONS: SeatType[] = ["STANDARD", "VIP", "BUSINESS", "SLEEPER"];

function busLabel(bus: Bus | null) {
  if (!bus) return "Unknown bus";
  return `${bus.busCode} · ${bus.plateNumber}`;
}

function statusBadgeClass(status: SeatStatus) {
  if (status === "AVAILABLE") return "bg-[#e6f2e5] text-[#286439]";
  if (status === "MAINTENANCE" || status === "UNAVAILABLE") return "bg-red-50 text-red-700";
  return "bg-amber-50 text-amber-700"; // IN_SERVICE
}

function emptyForm(buses: Bus[]): SeatFormState {
  return {
    id: 0,
    busId: buses[0] ? String(buses[0].id) : "",
    seatNumber: "",
    seatRow: "1",
    seatColumn: "1",
    seatType: "STANDARD",
    status: "AVAILABLE",
  };
}

export default function ManageSeats() {
  const [seats, setSeats] = useState<Seat[]>([]);
  const [buses, setBuses] = useState<Bus[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const [editing, setEditing] = useState<SeatFormState | null>(null);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function fetchAll() {
    try {
      setLoading(true);
      setLoadError("");

      const [seatsData, busesData] = await Promise.all([getSeats(), getBuses()]);

      setSeats(seatsData);
      setBuses(busesData);
    } catch (err) {
      console.error("Failed to fetch seats:", err);
      setLoadError("Unable to load seats. Please check the API connection.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAll();
  }, []);

  const filtered = seats.filter((seat) =>
    `${busLabel(seat.bus)} ${seat.seatNumber} ${seat.seatType} ${seat.status}`
      .toLowerCase()
      .includes(query.trim().toLowerCase())
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / 10));
  const currentPage = Math.min(page, totalPages);

  function openNew() {
    setMessage("");
    setEditing(emptyForm(buses));
  }

  function openEdit(seat: Seat) {
    setMessage("");
    setEditing({
      id: seat.id,
      busId: seat.bus ? String(seat.bus.id) : "",
      seatNumber: seat.seatNumber,
      seatRow: String(seat.seatRow),
      seatColumn: String(seat.seatColumn),
      seatType: seat.seatType,
      status: seat.status,
    });
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;

    const seatNumber = editing.seatNumber.trim();
    const row = Number(editing.seatRow);
    const column = Number(editing.seatColumn);

    if (!editing.busId) {
      setMessage("Choose a bus.");
      return;
    }
    if (!seatNumber) {
      setMessage("Enter a seat number.");
      return;
    }
    if (!Number.isInteger(row) || row < 1 || !Number.isInteger(column) || column < 1) {
      setMessage("Enter a valid row and column.");
      return;
    }

    setSaving(true);
    setMessage("");

    const payload = {
      bus: { id: Number(editing.busId) },
      seatNumber,
      seatRow: row,
      seatColumn: column,
      seatType: editing.seatType,
      status: editing.status,
    };

    try {
      if (editing.id) {
        await updateSeat(editing.id, payload);
      } else {
        await createSeat(payload);
      }
      setEditing(null);
      await fetchAll();
    } catch (err) {
      console.error("Failed to save seat:", err);
      setMessage("Unable to save seat. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(seat: Seat) {
    if (!window.confirm(`Delete seat "${seat.seatNumber}"?`)) return;

    try {
      await deleteSeat(seat.id);
      await fetchAll();
    } catch (err) {
      console.error("Failed to delete seat:", err);
      setMessage("This seat could not be deleted.");
    }
  }

  if (loading) {
    return (
      <p role="status" className="rounded-2xl border border-[#dbe6da] bg-white p-6 text-[#617367]">
        Loading seats...
      </p>
    );
  }

  const canAdd = buses.length > 0;

  return (
    <div className="space-y-5 text-[#172d21]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Seats</h1>
          <p className="mt-2 text-sm text-[#617367]">Manage seat numbers and availability by bus.</p>
        </div>
        <button
          type="button"
          onClick={openNew}
          disabled={!canAdd}
          className="flex items-center gap-2 rounded-lg bg-[#348044] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#286439] disabled:opacity-50"
        >
          <span aria-hidden="true">+</span> Add seat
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
          You need at least one bus before you can create a seat.
        </p>
      )}

      <section className="overflow-hidden rounded-2xl border border-[#dbe6da] bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e7eee6] p-4 sm:p-5">
          <label className="relative w-full sm:max-w-sm">
            <span className="sr-only">Search seats</span>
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
              placeholder="Search seats..."
              className="w-full rounded-lg border border-[#dbe6da] py-2 pl-9 pr-3 text-sm outline-none focus:border-[#348044]"
            />
          </label>
          <span className="text-sm text-[#617367]">{filtered.length} records</span>
        </div>

        {filtered.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-[#f7faf7] text-xs font-bold uppercase tracking-wide text-[#617367]">
                <tr>
                  <th scope="col" className="px-5 py-3">Bus</th>
                  <th scope="col" className="px-5 py-3">Seat number</th>
                  <th scope="col" className="px-5 py-3">Position</th>
                  <th scope="col" className="px-5 py-3">Type</th>
                  <th scope="col" className="px-5 py-3">Status</th>
                  <th scope="col" className="px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf1ec]">
                {filtered.slice((currentPage - 1) * 10, currentPage * 10).map((seat) => (
                  <tr key={seat.id}>
                    <td className="px-5 py-4 font-semibold">{busLabel(seat.bus)}</td>
                    <td className="px-5 py-4">{seat.seatNumber}</td>
                    <td className="px-5 py-4">R{seat.seatRow} · C{seat.seatColumn}</td>
                    <td className="px-5 py-4">{seat.seatType.toLowerCase()}</td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusBadgeClass(seat.status)}`}>
                        {seat.status.toLowerCase().replaceAll("_", " ")}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(seat)}
                          aria-label={`Edit seat ${seat.seatNumber}`}
                          className="grid h-8 w-8 place-items-center rounded-lg border border-[#dbe6da] text-[#348044] hover:bg-[#f7faf7]"
                        >
                          <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 20h9" />
                            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(seat)}
                          aria-label={`Delete seat ${seat.seatNumber}`}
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
            aria-label={`${editing.id ? "Edit" : "Add"} seat`}
            className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl sm:p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">{editing.id ? "Edit" : "Add"} seat</h2>
              <button type="button" onClick={() => setEditing(null)} aria-label="Close" className="text-2xl text-[#617367]">
                ×
              </button>
            </div>

            <form onSubmit={save} className="mt-4 grid gap-4">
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
                Seat number
                <input
                  required
                  value={editing.seatNumber}
                  onChange={(event) => setEditing({ ...editing, seatNumber: event.target.value })}
                  placeholder="e.g. A1"
                  className={inputClass}
                />
              </label>

              <div className="grid grid-cols-2 gap-4">
                <label className="text-sm font-semibold">
                  Row
                  <input
                    required
                    type="number"
                    min="1"
                    value={editing.seatRow}
                    onChange={(event) => setEditing({ ...editing, seatRow: event.target.value })}
                    className={inputClass}
                  />
                </label>

                <label className="text-sm font-semibold">
                  Column
                  <input
                    required
                    type="number"
                    min="1"
                    value={editing.seatColumn}
                    onChange={(event) => setEditing({ ...editing, seatColumn: event.target.value })}
                    className={inputClass}
                  />
                </label>
              </div>

              <label className="text-sm font-semibold">
                Seat type
                <select
                  value={editing.seatType}
                  onChange={(event) => setEditing({ ...editing, seatType: event.target.value as SeatType })}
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
                  onChange={(event) => setEditing({ ...editing, status: event.target.value as SeatStatus })}
                  className={inputClass}
                >
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>{status.replaceAll("_", " ")}</option>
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
                  {saving ? "Saving..." : "Save seat"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}