import Link from "next/link";

const stats = [
  { label: "Total bookings", value: "128", note: "Across sample trips" },
  { label: "Scheduled trips", value: "24", note: "Upcoming departures" },
  { label: "Active buses", value: "8", note: "Ready for service" },
  { label: "Locations", value: "5", note: "Cities in the network" },
] as const;

const departures = [
  { route: "Phnom Penh → Siem Reap", service: "SwiftRide Express", time: "07:00 AM", seats: "12 / 32", status: "On schedule" },
  { route: "Phnom Penh → Sihanoukville", service: "SwiftRide Comfort", time: "09:00 AM", seats: "8 / 24", status: "On schedule" },
  { route: "Battambang → Siem Reap", service: "SwiftRide Economy", time: "01:00 PM", seats: "6 / 18", status: "Boarding soon" },
] as const;

export default function AdminPage() {
  return (
    <div className="space-y-7 text-[#172d21]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#348044]">Overview</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">Dashboard</h1>
          <p className="mt-2 text-sm text-[#617367]">A quick look at your shuttle operations.</p>
        </div>
        <span className="rounded-full border border-[#cce5cf] bg-[#e6f2e5] px-3 py-1.5 text-xs font-bold text-[#286439]">Sample data</span>
      </div>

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
            <p className="mt-1 text-sm text-[#617367]">Example services for this dashboard preview</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead className="bg-[#f7faf7] text-xs font-bold uppercase tracking-wide text-[#617367]">
                <tr><th scope="col" className="px-5 py-3 sm:px-6">Route</th><th scope="col" className="px-4 py-3">Departure</th><th scope="col" className="px-4 py-3">Seats booked</th><th scope="col" className="px-5 py-3 sm:px-6">Status</th></tr>
              </thead>
              <tbody className="divide-y divide-[#edf1ec]">
                {departures.map((departure) => (
                  <tr key={departure.route}>
                    <td className="px-5 py-4 sm:px-6"><span className="block font-semibold">{departure.route}</span><span className="mt-0.5 block text-xs text-[#617367]">{departure.service}</span></td>
                    <td className="whitespace-nowrap px-4 py-4 font-medium">{departure.time}</td>
                    <td className="whitespace-nowrap px-4 py-4 text-[#617367]">{departure.seats}</td>
                    <td className="whitespace-nowrap px-5 py-4 sm:px-6"><span className="rounded-full bg-[#e6f2e5] px-2.5 py-1 text-xs font-semibold text-[#286439]">{departure.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="h-fit rounded-2xl border border-[#dbe6da] bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold">Manage locations</h2>
          <p className="mt-2 text-sm leading-6 text-[#617367]">View the cities currently shown in the admin directory.</p>
          <div className="mt-5 rounded-xl bg-[#f0f7ef] p-4">
            <p className="text-2xl font-extrabold text-[#286439]">5 cities</p>
            <p className="mt-1 text-xs text-[#617367]">Sample network across Cambodia</p>
          </div>
          <Link href="/admin/locations" className="mt-5 inline-flex w-full items-center justify-center rounded-lg bg-[#348044] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#286439]">
            View locations <span aria-hidden="true" className="ml-2">→</span>
          </Link>
        </section>
      </div>
    </div>
  );
}
