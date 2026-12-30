"use client";

import { useState, type FormEvent } from "react";
import { availableSeats, routeName, saveAdminData, useAdminData, type Seat, type Trip } from "@/lib/admin-store";

type Entity = "trips" | "seats";  

const inputClass = "mt-1 w-full rounded-lg border border-[#dbe6da] bg-white px-3 py-2.5 text-sm text-[#172d21] outline-none focus:border-[#348044]";

function statusClass(status: string): string {
  return ["ACTIVE", "SCHEDULED", "COMPLETED"].includes(status)
    ? "bg-[#e6f2e5] text-[#286439]"
    : "bg-red-50 text-red-700";
}

export default function ManageOperations({ entity }: { entity: Entity }) {
  const data = useAdminData();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Trip | Seat | null>(null);
  const [message, setMessage] = useState("");
  const isTrip = entity === "trips";
  const title = isTrip ? "Schedules & trips" : "Seats";
  const singular = isTrip ? "trip" : "seat";
  const records = data ? (isTrip ? data.trips : data.seats) : [];
  const filtered = records.filter((record) => {
    if (!data) return false;
    const label = "routeId" in record
      ? `${routeName(data, record.routeId)} ${data.buses.find((bus) => bus.id === record.busId)?.name ?? ""} ${record.date} ${record.departure} ${record.arrival} ${record.price} ${record.status}`
      : `${data.buses.find((bus) => bus.id === record.busId)?.name ?? ""} ${record.number} ${record.status}`;
    return label.toLowerCase().includes(query.trim().toLowerCase());
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / 10));
  const currentPage = Math.min(page, totalPages);

  function persist(next: NonNullable<typeof data>): boolean {
    if (saveAdminData(next)) return true;
    setMessage("Changes could not be saved in this browser.");
    return false;
  }

  function openNew() {
    if (!data) return;
    setMessage("");
    setEditing(isTrip
      ? { id: "", routeId: data.routes[0]?.id ?? "", busId: data.buses[0]?.id ?? "", date: new Date().toISOString().slice(0, 10), departure: "07:00", arrival: "12:00", price: 12, status: "SCHEDULED" }
      : { id: "", busId: data.buses[0]?.id ?? "", number: "", status: "ACTIVE" });
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!data || !editing) return;
    if ("routeId" in editing) {
      if (!data.routes.some((route) => route.id === editing.routeId) || !data.buses.some((bus) => bus.id === editing.busId)) {
        setMessage("Choose a valid route and bus."); return;
      }
      if (editing.arrival <= editing.departure) { setMessage("Arrival must be after departure for this same-day trip."); return; }
      if (!Number.isFinite(editing.price) || editing.price < 0) { setMessage("Enter a valid price."); return; }
      if (editing.id && data.bookings.some((booking) => booking.tripId === editing.id && booking.status !== "CANCELLED")) {
        setMessage("This trip has active bookings and cannot be edited."); return;
      }
      const saved = { ...editing, id: editing.id || crypto.randomUUID() };
      if (!persist({ ...data, trips: editing.id ? data.trips.map((trip) => trip.id === editing.id ? saved : trip) : [saved, ...data.trips] })) return;
    } else {
      const number = editing.number.trim().toUpperCase();
      if (!number || !data.buses.some((bus) => bus.id === editing.busId)) { setMessage("Choose a bus and enter a seat number."); return; }
      if (data.seats.some((seat) => seat.id !== editing.id && seat.busId === editing.busId && seat.number.toUpperCase() === number)) {
        setMessage("Seat number already exists for this bus."); return;
      }
      const original = data.seats.find((seat) => seat.id === editing.id);
      if (original && data.bookings.some((booking) => booking.status !== "CANCELLED" &&
        data.trips.some((trip) => trip.id === booking.tripId && trip.busId === original.busId) &&
        booking.passengers.some((passenger) => passenger.seat === original.number))) {
        setMessage("This seat is reserved and cannot be edited."); return;
      }
      const saved = { ...editing, number, id: editing.id || crypto.randomUUID() };
      if (!persist({ ...data, seats: editing.id ? data.seats.map((seat) => seat.id === editing.id ? saved : seat) : [saved, ...data.seats] })) return;
    }
    setEditing(null);
    setMessage("");
  }

  function remove(record: Trip | Seat) {
    if (!data) return;
    const inUse = "routeId" in record
      ? data.bookings.some((booking) => booking.tripId === record.id)
      : data.bookings.some((booking) => booking.status !== "CANCELLED" &&
          data.trips.some((trip) => trip.id === booking.tripId && trip.busId === record.busId) &&
          booking.passengers.some((passenger) => passenger.seat === record.number));
    if (inUse) { setMessage("This record is used by a booking and cannot be deleted."); return; }
    if (!window.confirm(`Delete this ${singular}?`)) return;
    const saved = persist("routeId" in record
      ? { ...data, trips: data.trips.filter((trip) => trip.id !== record.id) }
      : { ...data, seats: data.seats.filter((seat) => seat.id !== record.id) });
    if (saved) setMessage("");
  }

  if (!data) return <p role="status" className="rounded-2xl border border-[#dbe6da] bg-white p-6 text-[#617367]">Loading {title.toLowerCase()}...</p>;

  return <div className="space-y-5 text-[#172d21]">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div><h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1><p className="mt-2 text-sm text-[#617367]">{isTrip ? "Set departure times, arrival times and fares." : "Manage seat numbers and availability by bus."}</p></div>
      <button type="button" onClick={openNew} disabled={isTrip ? !data.routes.length || !data.buses.length : !data.buses.length} className="rounded-lg bg-[#348044] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#286439] disabled:opacity-50">+ Add {singular}</button>
    </div>
    {message && !editing && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{message}</p>}
    <section className="overflow-hidden rounded-2xl border border-[#dbe6da] bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e7eee6] p-4 sm:p-5"><label className="w-full sm:max-w-sm"><span className="sr-only">Search {title.toLowerCase()}</span><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder={`Search ${title.toLowerCase()}...`} className="w-full rounded-lg border border-[#dbe6da] px-3 py-2 text-sm outline-none focus:border-[#348044]" /></label><span className="text-sm text-[#617367]">{filtered.length} records</span></div>
      {filtered.length ? <div className="overflow-x-auto"><table className="w-full min-w-[800px] text-left text-sm"><thead className="bg-[#f7faf7] text-xs font-bold uppercase tracking-wide text-[#617367]"><tr>{(isTrip ? ["Route", "Bus", "Travel date", "Departure", "Arrival", "Price", "Status", "Available", "Actions"] : ["Bus", "Seat number", "Status", "Actions"]).map((heading) => <th key={heading} scope="col" className="px-4 py-3">{heading}</th>)}</tr></thead><tbody className="divide-y divide-[#edf1ec]">{filtered.slice((currentPage - 1) * 10, currentPage * 10).map((record) => <tr key={record.id}>{"routeId" in record ? <><td className="px-4 py-4 font-semibold">{routeName(data, record.routeId)}</td><td className="px-4 py-4">{data.buses.find((bus) => bus.id === record.busId)?.name ?? "Unknown bus"}</td><td className="px-4 py-4">{record.date}</td><td className="px-4 py-4">{record.departure}</td><td className="px-4 py-4">{record.arrival}</td><td className="px-4 py-4">${record.price.toFixed(2)}</td></> : <><td className="px-4 py-4 font-semibold">{data.buses.find((bus) => bus.id === record.busId)?.name ?? "Unknown bus"}</td><td className="px-4 py-4">{record.number}</td></>}<td className="px-4 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass(record.status)}`}>{record.status.toLowerCase()}</span></td>{"routeId" in record && <td className="px-4 py-4">{availableSeats(data, record)}</td>}<td className="whitespace-nowrap px-4 py-4"><button type="button" onClick={() => { setMessage(""); setEditing({ ...record }); }} className="mr-3 font-semibold text-[#348044] hover:underline" aria-label={`Edit ${singular}`}>Edit</button><button type="button" onClick={() => remove(record)} className="font-semibold text-red-600 hover:underline" aria-label={`Delete ${singular}`}>Delete</button></td></tr>)}</tbody></table></div> : <p className="p-8 text-center text-sm text-[#617367]">No matching records. Add a new record or change the search.</p>}
      <div className="flex items-center justify-end gap-3 border-t border-[#e7eee6] p-4 text-sm"><span>Page {currentPage} of {totalPages}</span><button type="button" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)} className="rounded border border-[#dbe6da] px-3 py-1 disabled:opacity-40" aria-label="Previous page">←</button><button type="button" disabled={currentPage >= totalPages} onClick={() => setPage(currentPage + 1)} className="rounded border border-[#dbe6da] px-3 py-1 disabled:opacity-40" aria-label="Next page">→</button></div>
    </section>
    {editing && <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#102f1f]/50 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditing(null); }}><div role="dialog" aria-modal="true" aria-label={`${editing.id ? "Edit" : "Add"} ${singular}`} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:p-6"><div className="flex items-center justify-between"><h2 className="text-xl font-bold">{editing.id ? "Edit" : "Add"} {singular}</h2><button type="button" onClick={() => setEditing(null)} aria-label="Close" className="text-2xl text-[#617367]">×</button></div><form onSubmit={save} className="mt-4 grid gap-4">{"routeId" in editing ? <>
      <label className="text-sm font-semibold">Route<select required value={editing.routeId} onChange={(event) => setEditing({ ...editing, routeId: event.target.value })} className={inputClass}>{data.routes.map((route) => <option key={route.id} value={route.id}>{routeName(data, route.id)}</option>)}</select></label>
      <label className="text-sm font-semibold">Bus<select required value={editing.busId} onChange={(event) => setEditing({ ...editing, busId: event.target.value })} className={inputClass}>{data.buses.map((bus) => <option key={bus.id} value={bus.id}>{bus.name} · {bus.plate}</option>)}</select></label>
      <label className="text-sm font-semibold">Travel date<input required type="date" value={editing.date} onChange={(event) => setEditing({ ...editing, date: event.target.value })} className={inputClass} /></label>
      <label className="text-sm font-semibold">Departure time<input required type="time" value={editing.departure} onChange={(event) => setEditing({ ...editing, departure: event.target.value })} className={inputClass} /></label>
      <label className="text-sm font-semibold">Arrival time<input required type="time" value={editing.arrival} onChange={(event) => setEditing({ ...editing, arrival: event.target.value })} className={inputClass} /></label>
      <label className="text-sm font-semibold">Price (USD)<input required type="number" min="0" step="0.01" value={editing.price} onChange={(event) => setEditing({ ...editing, price: Number(event.target.value) })} className={inputClass} /></label>
      <label className="text-sm font-semibold">Status<select value={editing.status} onChange={(event) => setEditing({ ...editing, status: event.target.value as Trip["status"] })} className={inputClass}>{["SCHEDULED", "DEPARTED", "COMPLETED", "CANCELLED"].map((status) => <option key={status} value={status}>{status.toLowerCase()}</option>)}</select></label>
    </> : <>
      <label className="text-sm font-semibold">Bus<select required value={editing.busId} onChange={(event) => setEditing({ ...editing, busId: event.target.value })} className={inputClass}>{data.buses.map((bus) => <option key={bus.id} value={bus.id}>{bus.name} · {bus.plate}</option>)}</select></label>
      <label className="text-sm font-semibold">Seat number<input required value={editing.number} onChange={(event) => setEditing({ ...editing, number: event.target.value })} className={inputClass} /></label>
      <label className="text-sm font-semibold">Status<select value={editing.status} onChange={(event) => setEditing({ ...editing, status: event.target.value as Seat["status"] })} className={inputClass}><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></select></label>
    </>}{message && <p role="alert" className="text-sm text-red-700">{message}</p>}<div className="flex justify-end gap-3 pt-2"><button type="button" onClick={() => setEditing(null)} className="rounded-lg border border-[#dbe6da] px-4 py-2 text-sm font-semibold">Cancel</button><button type="submit" className="rounded-lg bg-[#348044] px-4 py-2 text-sm font-bold text-white">Save {singular}</button></div></form></div></div>}
  </div>;
}
