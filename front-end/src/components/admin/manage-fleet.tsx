"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";

type Status = "ACTIVE" | "INACTIVE" | "MAINTENANCE";
type Bus = { id: string; name: string; plate: string; capacity: number; status: Status };
type Route = { id: string; from: string; to: string; duration: number; distance: number; status: "ACTIVE" | "INACTIVE" };
type Fleet = { buses: Bus[]; routes: Route[] };
type Entity = "buses" | "routes";

const STORAGE_KEY = "swiftride-admin-fleet-v1";
const CHANGE_EVENT = "swiftride-admin-fleet-change";
let cachedRaw: string | null | undefined;
let cachedFleet: Fleet | null = null;
const locations = [
  { id: "pp", name: "Phnom Penh" },
  { id: "sr", name: "Siem Reap" },
  { id: "sh", name: "Sihanoukville" },
  { id: "kp", name: "Kampot" },
  { id: "bb", name: "Battambang" },
];

const initialRoutes: Route[] = [
  { id: "r1", from: "pp", to: "sr", duration: 330, distance: 314, status: "ACTIVE" },
  { id: "r2", from: "sr", to: "pp", duration: 330, distance: 314, status: "ACTIVE" },
  { id: "r3", from: "pp", to: "sh", duration: 180, distance: 230, status: "ACTIVE" },
  { id: "r4", from: "pp", to: "kp", duration: 180, distance: 150, status: "ACTIVE" },
  { id: "r5", from: "pp", to: "bb", duration: 300, distance: 291, status: "ACTIVE" },
  { id: "r6", from: "sh", to: "pp", duration: 180, distance: 230, status: "ACTIVE" },
  { id: "r7", from: "kp", to: "pp", duration: 180, distance: 150, status: "ACTIVE" },
  { id: "r8", from: "bb", to: "pp", duration: 300, distance: 291, status: "ACTIVE" },
];

function initialFleet(): Fleet {
  const services = [
    { name: "SwiftRide Express", capacity: 32 },
    { name: "SwiftRide Comfort", capacity: 24 },
    { name: "SwiftRide Premium", capacity: 28 },
  ];
  return {
    routes: initialRoutes,
    buses: initialRoutes.flatMap((_, routeIndex) =>
      services.map((service, serviceIndex) => {
        const number = routeIndex * 3 + serviceIndex + 1;
        return { id: `b${number}`, ...service, plate: `2A-${1000 + number - 1}`, status: "ACTIVE" as const };
      }),
    ),
  };
}

function readFleet(value: string | null): Fleet {
  try {
    if (value) {
      const parsed: unknown = JSON.parse(value);
      if (parsed && typeof parsed === "object" && "buses" in parsed && "routes" in parsed &&
        Array.isArray(parsed.buses) && Array.isArray(parsed.routes)) return parsed as Fleet;
    }
  } catch {
    // Invalid or unavailable browser storage falls back to the demo fleet.
  }
  return initialFleet();
}

function getFleetSnapshot(): Fleet {
  let value: string | null;
  try { value = window.localStorage.getItem(STORAGE_KEY); }
  catch { value = null; }
  if (value !== cachedRaw || !cachedFleet) {
    cachedRaw = value;
    cachedFleet = readFleet(value);
  }
  return cachedFleet;
}

function subscribeFleet(callback: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function writeFleet(next: Fleet): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    cachedRaw = undefined;
    window.dispatchEvent(new Event(CHANGE_EVENT));
    return true;
  } catch {
    return false;
  }
}

function locationName(id: string): string {
  return locations.find((location) => location.id === id)?.name ?? id;
}

const inputClass = "mt-1 w-full rounded-lg border border-[#dbe6da] bg-white px-3 py-2.5 text-sm text-[#172d21] outline-none focus:border-[#348044]";

export default function ManageFleet({ entity }: { entity: Entity }) {
  const fleet = useSyncExternalStore(subscribeFleet, getFleetSnapshot, () => null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Bus | Route | null>(null);
  const [message, setMessage] = useState("");

  function update(next: Fleet): boolean {
    if (writeFleet(next)) return true;
    setMessage("Changes could not be saved in this browser.");
    return false;
  }

  const isBus = entity === "buses";
  const title = isBus ? "Buses" : "Routes";
  const singular = isBus ? "bus" : "route";
  const records = fleet ? (isBus ? fleet.buses : fleet.routes) : [];
  const filtered = records.filter((record) => {
    const label = "plate" in record
      ? `${record.name} ${record.plate} ${record.capacity} ${record.status}`
      : `${locationName(record.from)} ${locationName(record.to)} ${record.duration} ${record.distance} ${record.status}`;
    return label.toLowerCase().includes(query.trim().toLowerCase());
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / 10));
  const currentPage = Math.min(page, totalPages);

  function openNew() {
    setMessage("");
    setEditing(isBus
      ? { id: "", name: "", plate: "", capacity: 1, status: "ACTIVE" }
      : { id: "", from: "pp", to: "sr", duration: 1, distance: 1, status: "ACTIVE" });
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!fleet || !editing) return;
    if ("plate" in editing) {
      const bus = { ...editing, name: editing.name.trim(), plate: editing.plate.trim() };
      if (!bus.name || !bus.plate || !Number.isInteger(bus.capacity) || bus.capacity < 1) {
        setMessage("Enter a bus name, plate number, and valid capacity."); return;
      }
      if (fleet.buses.some((item) => item.id !== bus.id && item.plate.toLowerCase() === bus.plate.toLowerCase())) {
        setMessage("Plate number already exists."); return;
      }
      const saved = { ...bus, id: bus.id || crypto.randomUUID() };
      if (!update({ ...fleet, buses: bus.id ? fleet.buses.map((item) => item.id === bus.id ? saved : item) : [saved, ...fleet.buses] })) return;
    } else {
      if (editing.from === editing.to) { setMessage("Departure and destination must be different."); return; }
      if (!Number.isFinite(editing.duration) || editing.duration < 1 || !Number.isFinite(editing.distance) || editing.distance < 1) {
        setMessage("Enter a valid duration and distance."); return;
      }
      const saved = { ...editing, id: editing.id || crypto.randomUUID() };
      if (!update({ ...fleet, routes: editing.id ? fleet.routes.map((item) => item.id === editing.id ? saved : item) : [saved, ...fleet.routes] })) return;
    }
    setEditing(null);
    setMessage("");
  }

  function remove(record: Bus | Route) {
    if (!fleet || !window.confirm(`Delete this ${singular}?`)) return;
    const saved = update(isBus
      ? { ...fleet, buses: fleet.buses.filter((item) => item.id !== record.id) }
      : { ...fleet, routes: fleet.routes.filter((item) => item.id !== record.id) });
    if (saved) setMessage("");
  }

  if (!fleet) return <p role="status" className="rounded-2xl border border-[#dbe6da] bg-white p-6 text-[#617367]">Loading {title.toLowerCase()}...</p>;

  return (
    <div className="space-y-5 text-[#172d21]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
          <p className="mt-2 text-sm text-[#617367]">{isBus ? "Manage fleet information and capacity." : "Manage routes between stations."}</p>
        </div>
        <button type="button" onClick={openNew} className="rounded-lg bg-[#348044] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#286439]">+ Add {singular}</button>
      </div>

      {message && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{message}</p>}

      <section className="overflow-hidden rounded-2xl border border-[#dbe6da] bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e7eee6] p-4 sm:p-5">
          <label className="w-full sm:max-w-sm">
            <span className="sr-only">Search {title.toLowerCase()}</span>
            <input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder={`Search ${title.toLowerCase()}...`} className="w-full rounded-lg border border-[#dbe6da] px-3 py-2 text-sm outline-none focus:border-[#348044]" />
          </label>
          <span className="text-sm text-[#617367]">{filtered.length} records</span>
        </div>
        {filtered.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[690px] text-left text-sm">
              <thead className="bg-[#f7faf7] text-xs font-bold uppercase tracking-wide text-[#617367]">
                <tr>{(isBus ? ["Bus name", "Plate number", "Capacity", "Status", "Actions"] : ["Departure", "Destination", "Duration (minutes)", "Distance (km)", "Status", "Actions"]).map((heading) => <th key={heading} scope="col" className="px-5 py-3">{heading}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-[#edf1ec]">
                {filtered.slice((currentPage - 1) * 10, currentPage * 10).map((record) => (
                  <tr key={record.id}>
                    {"plate" in record ? <><td className="px-5 py-4 font-semibold">{record.name}</td><td className="px-5 py-4">{record.plate}</td><td className="px-5 py-4">{record.capacity}</td></> : <><td className="px-5 py-4 font-semibold">{locationName(record.from)}</td><td className="px-5 py-4">{locationName(record.to)}</td><td className="px-5 py-4">{record.duration}</td><td className="px-5 py-4">{record.distance}</td></>}
                    <td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${record.status === "ACTIVE" ? "bg-[#e6f2e5] text-[#286439]" : "bg-red-50 text-red-700"}`}>{record.status.toLowerCase().replaceAll("_", " ")}</span></td>
                    <td className="whitespace-nowrap px-5 py-4"><div className="flex gap-3"><button type="button" onClick={() => { setMessage(""); setEditing({ ...record }); }} className="font-semibold text-[#348044] hover:underline" aria-label={`Edit ${"plate" in record ? record.plate : `${locationName(record.from)} to ${locationName(record.to)}`}`}>Edit</button><button type="button" onClick={() => remove(record)} className="font-semibold text-red-600 hover:underline" aria-label={`Delete ${"plate" in record ? record.plate : `${locationName(record.from)} to ${locationName(record.to)}`}`}>Delete</button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="p-8 text-center text-sm text-[#617367]">No matching records. Add a new record or change the search.</p>}
        <div className="flex items-center justify-end gap-3 border-t border-[#e7eee6] p-4 text-sm"><span>Page {currentPage} of {totalPages}</span><button type="button" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)} className="rounded border border-[#dbe6da] px-3 py-1 disabled:opacity-40" aria-label="Previous page">←</button><button type="button" disabled={currentPage >= totalPages} onClick={() => setPage(currentPage + 1)} className="rounded border border-[#dbe6da] px-3 py-1 disabled:opacity-40" aria-label="Next page">→</button></div>
      </section>

      {editing && <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#102f1f]/50 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditing(null); }}>
        <div role="dialog" aria-modal="true" aria-label={`${editing.id ? "Edit" : "Add"} ${singular}`} className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl sm:p-6">
          <div className="flex items-center justify-between"><h2 className="text-xl font-bold">{editing.id ? "Edit" : "Add"} {singular}</h2><button type="button" onClick={() => setEditing(null)} aria-label="Close" className="text-2xl text-[#617367]">×</button></div>
          <form onSubmit={save} className="mt-4 grid gap-4">
            {"plate" in editing ? <>
              <label className="text-sm font-semibold">Bus name<input required value={editing.name} onChange={(event) => setEditing({ ...editing, name: event.target.value })} className={inputClass} /></label>
              <label className="text-sm font-semibold">Plate number<input required value={editing.plate} onChange={(event) => setEditing({ ...editing, plate: event.target.value })} className={inputClass} /></label>
              <label className="text-sm font-semibold">Capacity<input required type="number" min="1" value={editing.capacity} onChange={(event) => setEditing({ ...editing, capacity: Number(event.target.value) })} className={inputClass} /></label>
              <label className="text-sm font-semibold">Status<select value={editing.status} onChange={(event) => setEditing({ ...editing, status: event.target.value as Bus["status"] })} className={inputClass}><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option><option value="MAINTENANCE">Maintenance</option></select></label>
            </> : <>
              <label className="text-sm font-semibold">Departure<select value={editing.from} onChange={(event) => setEditing({ ...editing, from: event.target.value })} className={inputClass}>{locations.map((location) => <option key={location.id} value={location.id}>{location.name}</option>)}</select></label>
              <label className="text-sm font-semibold">Destination<select value={editing.to} onChange={(event) => setEditing({ ...editing, to: event.target.value })} className={inputClass}>{locations.map((location) => <option key={location.id} value={location.id}>{location.name}</option>)}</select></label>
              <label className="text-sm font-semibold">Duration (minutes)<input required type="number" min="1" value={editing.duration} onChange={(event) => setEditing({ ...editing, duration: Number(event.target.value) })} className={inputClass} /></label>
              <label className="text-sm font-semibold">Distance (km)<input required type="number" min="1" value={editing.distance} onChange={(event) => setEditing({ ...editing, distance: Number(event.target.value) })} className={inputClass} /></label>
              <label className="text-sm font-semibold">Status<select value={editing.status} onChange={(event) => setEditing({ ...editing, status: event.target.value as Route["status"] })} className={inputClass}><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></select></label>
            </>}
            {message && <p role="alert" className="text-sm text-red-700">{message}</p>}
            <div className="flex justify-end gap-3 pt-2"><button type="button" onClick={() => setEditing(null)} className="rounded-lg border border-[#dbe6da] px-4 py-2 text-sm font-semibold">Cancel</button><button type="submit" className="rounded-lg bg-[#348044] px-4 py-2 text-sm font-bold text-white">Save {singular}</button></div>
          </form>
        </div>
      </div>}
    </div>
  );
}
