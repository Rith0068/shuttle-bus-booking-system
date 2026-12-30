"use client";

import { useState, type FormEvent } from "react";
import { availableSeats, routeName, saveAdminData, tripName, useAdminData, type AdminBooking } from "@/lib/admin-store";

const inputClass = "mt-1 w-full rounded-lg border border-[#dbe6da] bg-white px-3 py-2.5 text-sm text-[#172d21] outline-none focus:border-[#348044]";

export default function ManageBookings() {
  const data = useAdminData();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [tripId, setTripId] = useState("");
  const [seatNumber, setSeatNumber] = useState("");
  const [passengerName, setPassengerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [message, setMessage] = useState("");
  const bookableTrips = data?.trips.filter((trip) => trip.status === "SCHEDULED" && availableSeats(data, trip) > 0) ?? [];

  const filtered = (data?.bookings ?? []).filter((booking) =>
    (status === "ALL" || booking.status === status) &&
    [booking.id, booking.customerEmail, tripName(data!, booking.tripId), ...booking.passengers.map((passenger) => passenger.name)]
      .join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  );
  const selected = data?.bookings.find((booking) => booking.id === selectedId);
  const chosenTrip = data?.trips.find((trip) => trip.id === tripId);
  const reserved = new Set(data?.bookings.filter((booking) => booking.tripId === tripId && booking.status !== "CANCELLED")
    .flatMap((booking) => booking.passengers.map((passenger) => passenger.seat)) ?? []);
  const available = data?.seats.filter((seat) => seat.busId === chosenTrip?.busId && seat.status === "ACTIVE" && !reserved.has(seat.number)) ?? [];

  function persist(bookings: AdminBooking[]): boolean {
    if (!data) return false;
    if (saveAdminData({ ...data, bookings })) return true;
    setMessage("Changes could not be saved in this browser.");
    return false;
  }

  function openNew() {
    if (!data) return;
    const first = bookableTrips[0];
    setTripId(first?.id ?? "");
    setSeatNumber("");
    setPassengerName("");
    setCustomerEmail("");
    setMessage("");
    setAdding(true);
  }

  function addBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!data || !chosenTrip) return;
    if (!available.some((seat) => seat.number === seatNumber)) { setMessage("Choose an available seat."); return; }
    if (!passengerName.trim() || !customerEmail.trim()) { setMessage("Enter a passenger name and customer email."); return; }
    const booking: AdminBooking = {
      id: `BK-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      tripId: chosenTrip.id,
      customerEmail: customerEmail.trim(),
      passengers: [{ name: passengerName.trim(), seat: seatNumber }],
      total: chosenTrip.price,
      status: "CONFIRMED",
      paymentStatus: "PENDING",
    };
    if (!persist([booking, ...data.bookings])) return;
    setAdding(false);
    setMessage("");
  }

  function updateBooking(booking: AdminBooking, next: Partial<AdminBooking>) {
    if (!data) return;
    if (persist(data.bookings.map((item) => item.id === booking.id ? { ...item, ...next } : item))) setMessage("");
  }

  if (!data) return <p role="status" className="rounded-2xl border border-[#dbe6da] bg-white p-6 text-[#617367]">Loading bookings...</p>;

  return <div className="space-y-5 text-[#172d21]">
    <div className="flex flex-wrap items-start justify-between gap-4"><div><h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Bookings</h1><p className="mt-2 text-sm text-[#617367]">Review customer reservations and their payment status.</p></div><button type="button" onClick={openNew} disabled={!bookableTrips.length} className="rounded-lg bg-[#348044] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#286439] disabled:opacity-50">+ Add booking</button></div>
    {message && !adding && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{message}</p>}
    <section className="overflow-hidden rounded-2xl border border-[#dbe6da] bg-white shadow-sm">
      <div className="flex flex-wrap items-center gap-3 border-b border-[#e7eee6] p-4 sm:p-5"><label className="w-full sm:max-w-sm"><span className="sr-only">Search bookings</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search reference or customer..." className="w-full rounded-lg border border-[#dbe6da] px-3 py-2 text-sm outline-none focus:border-[#348044]" /></label><label><span className="sr-only">Booking status</span><select value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-lg border border-[#dbe6da] px-3 py-2 text-sm"><option value="ALL">All statuses</option><option value="CONFIRMED">Confirmed</option><option value="PENDING">Pending</option><option value="CANCELLED">Cancelled</option></select></label></div>
      {filtered.length ? <div className="overflow-x-auto"><table className="w-full min-w-[820px] text-left text-sm"><thead className="bg-[#f7faf7] text-xs font-bold uppercase tracking-wide text-[#617367]"><tr>{["Reference", "Customer", "Journey", "Seats", "Total", "Status", "Action"].map((heading) => <th key={heading} scope="col" className="px-4 py-3">{heading}</th>)}</tr></thead><tbody className="divide-y divide-[#edf1ec]">{filtered.map((booking) => <tr key={booking.id}><td className="px-4 py-4 font-bold">{booking.id}</td><td className="px-4 py-4">{booking.customerEmail}</td><td className="px-4 py-4">{tripName(data, booking.tripId)}</td><td className="px-4 py-4">{booking.passengers.map((passenger) => passenger.seat).join(", ")}</td><td className="px-4 py-4">${booking.total.toFixed(2)}</td><td className="px-4 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${booking.status === "CONFIRMED" ? "bg-[#e6f2e5] text-[#286439]" : booking.status === "PENDING" ? "bg-amber-50 text-amber-800" : "bg-red-50 text-red-700"}`}>{booking.status.toLowerCase()}</span></td><td className="px-4 py-4"><button type="button" onClick={() => setSelectedId(booking.id)} className="font-semibold text-[#348044] hover:underline">Details</button></td></tr>)}</tbody></table></div> : <p className="p-8 text-center text-sm text-[#617367]">No matching bookings. Add a booking or change the search.</p>}
      <div className="border-t border-[#e7eee6] p-4 text-right text-sm text-[#617367]">{filtered.length} bookings</div>
    </section>

    {selected && <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#102f1f]/50 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedId(null); }}><div role="dialog" aria-modal="true" aria-label={`Booking ${selected.id}`} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:p-6"><div className="flex items-center justify-between"><h2 className="text-xl font-bold">{selected.id}</h2><button type="button" onClick={() => setSelectedId(null)} aria-label="Close" className="text-2xl text-[#617367]">×</button></div><dl className="mt-5 grid gap-3 text-sm"><div><dt className="text-[#617367]">Journey</dt><dd className="font-semibold">{tripName(data, selected.tripId)}</dd></div><div><dt className="text-[#617367]">Customer</dt><dd className="font-semibold">{selected.customerEmail}</dd></div><div><dt className="text-[#617367]">Passengers</dt><dd className="font-semibold">{selected.passengers.map((passenger) => `${passenger.name} · ${passenger.seat}`).join(", ")}</dd></div><div><dt className="text-[#617367]">Total</dt><dd className="font-semibold">${selected.total.toFixed(2)}</dd></div><div><dt className="text-[#617367]">Payment</dt><dd className="font-semibold">{selected.paymentStatus.toLowerCase()}</dd></div><div><dt className="text-[#617367]">Status</dt><dd className="font-semibold">{selected.status.toLowerCase()}</dd></div></dl><div className="mt-6 flex flex-wrap gap-3 border-t border-[#e7eee6] pt-4">{selected.status !== "CANCELLED" && <><button type="button" onClick={() => updateBooking(selected, { paymentStatus: selected.paymentStatus === "PAID" ? "PENDING" : "PAID" })} className="rounded-lg border border-[#dbe6da] px-4 py-2 text-sm font-semibold">{selected.paymentStatus === "PAID" ? "Mark unpaid" : "Mark paid"}</button><button type="button" onClick={() => { if (window.confirm(`Cancel booking ${selected.id}?`)) updateBooking(selected, { status: "CANCELLED", paymentStatus: selected.paymentStatus === "PAID" ? "REFUNDED" : "PENDING" }); }} className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600">Cancel booking</button></>}<button type="button" onClick={() => setSelectedId(null)} className="rounded-lg bg-[#348044] px-4 py-2 text-sm font-bold text-white">Close</button></div></div></div>}

    {adding && <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#102f1f]/50 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setAdding(false); }}><div role="dialog" aria-modal="true" aria-label="Add booking" className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:p-6"><div className="flex items-center justify-between"><h2 className="text-xl font-bold">Add booking</h2><button type="button" onClick={() => setAdding(false)} aria-label="Close" className="text-2xl text-[#617367]">×</button></div><form onSubmit={addBooking} className="mt-4 grid gap-4"><label className="text-sm font-semibold">Trip<select required value={tripId} onChange={(event) => { setTripId(event.target.value); setSeatNumber(""); }} className={inputClass}>{bookableTrips.map((trip) => <option key={trip.id} value={trip.id}>{routeName(data, trip.routeId)} · {trip.date} {trip.departure}</option>)}</select></label><label className="text-sm font-semibold">Available seat<select required value={seatNumber} onChange={(event) => setSeatNumber(event.target.value)} className={inputClass}><option value="">Choose a seat</option>{available.map((seat) => <option key={seat.id} value={seat.number}>{seat.number}</option>)}</select></label><label className="text-sm font-semibold">Passenger name<input required value={passengerName} onChange={(event) => setPassengerName(event.target.value)} className={inputClass} /></label><label className="text-sm font-semibold">Customer email<input required type="email" value={customerEmail} onChange={(event) => setCustomerEmail(event.target.value)} className={inputClass} /></label><p className="text-sm text-[#617367]">Fare: ${chosenTrip?.price.toFixed(2) ?? "0.00"}</p>{message && <p role="alert" className="text-sm text-red-700">{message}</p>}<div className="flex justify-end gap-3 pt-2"><button type="button" onClick={() => setAdding(false)} className="rounded-lg border border-[#dbe6da] px-4 py-2 text-sm font-semibold">Cancel</button><button type="submit" className="rounded-lg bg-[#348044] px-4 py-2 text-sm font-bold text-white">Save booking</button></div></form></div></div>}
  </div>;
}
