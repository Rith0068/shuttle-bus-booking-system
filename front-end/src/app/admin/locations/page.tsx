const locations = [
  { code: "PP", city: "Phnom Penh", province: "Phnom Penh", description: "Capital city hub" },
  { code: "SR", city: "Siem Reap", province: "Siem Reap", description: "Gateway to Angkor" },
  { code: "SV", city: "Sihanoukville", province: "Preah Sihanouk", description: "Coastal destination" },
  { code: "KP", city: "Kampot", province: "Kampot", description: "Southern riverside city" },
  { code: "BB", city: "Battambang", province: "Battambang", description: "Northwestern city" },
] as const;

export default function AdminLocationsPage() {
  return (
    <div className="space-y-7 text-[#172d21]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#348044]">Network</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">Locations</h1>
          <p className="mt-2 text-sm text-[#617367]">Cities served by the SwiftRide sample network.</p>
        </div>
        <span className="rounded-full border border-[#cce5cf] bg-[#e6f2e5] px-3 py-1.5 text-xs font-bold text-[#286439]">Sample data</span>
      </div>

      <section aria-label="Location summary" className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#dbe6da] bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold text-[#617367]">Total locations</p>
          <p className="mt-2 text-3xl font-extrabold">{locations.length}</p>
          <p className="mt-1 text-xs text-[#617367]">Cities listed below</p>
        </div>
        <div className="rounded-2xl border border-[#dbe6da] bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold text-[#617367]">Active locations</p>
          <p className="mt-2 text-3xl font-extrabold">{locations.length}</p>
          <p className="mt-1 text-xs text-[#617367]">Available in this preview</p>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#dbe6da] bg-white shadow-sm">
        <div className="border-b border-[#e7eee6] px-5 py-5 sm:px-6">
          <h2 className="text-lg font-bold">All locations</h2>
          <p className="mt-1 text-sm text-[#617367]">A static directory ready for your data integration</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[570px] text-left text-sm">
            <thead className="bg-[#f7faf7] text-xs font-bold uppercase tracking-wide text-[#617367]">
              <tr><th scope="col" className="px-5 py-3 sm:px-6">Location</th><th scope="col" className="px-4 py-3">Code</th><th scope="col" className="px-4 py-3">Province</th><th scope="col" className="px-5 py-3 sm:px-6">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-[#edf1ec]">
              {locations.map((location) => (
                <tr key={location.code}>
                  <td className="px-5 py-4 sm:px-6">
                    <div className="flex items-center gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#e6f2e5] text-[#348044]">
                        <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></svg>
                      </span>
                      <span><span className="block font-semibold">{location.city}</span><span className="mt-0.5 block text-xs text-[#617367]">{location.description}</span></span>
                    </div>
                  </td>
                  <td className="px-4 py-4"><span className="rounded-md bg-[#f0f5ef] px-2 py-1 font-mono text-xs font-bold text-[#286439]">{location.code}</span></td>
                  <td className="px-4 py-4 text-[#617367]">{location.province}</td>
                  <td className="px-5 py-4 sm:px-6"><span className="inline-flex items-center gap-1.5 rounded-full bg-[#e6f2e5] px-2.5 py-1 text-xs font-semibold text-[#286439]"><span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#348044]" />Active</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
