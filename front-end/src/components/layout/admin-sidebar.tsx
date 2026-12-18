import Image from "next/image";
import Link from "next/link";

type AdminIconName = "dashboard" | "location" | "bus" | "route" | "calendar" | "seat" | "ticket";

const links: { href: string; label: string; icon: AdminIconName }[] = [
  { href: "/admin", label: "Dashboard", icon: "dashboard" },
  { href: "/admin/locations", label: "Locations", icon: "location" },
  { href: "/admin/buses", label: "Buses", icon: "bus" },
  { href: "/admin/routes", label: "Routes", icon: "route" },
  { href: "/admin/schedules", label: "Schedules & trips", icon: "calendar" },
  { href: "/admin/seats", label: "Seats", icon: "seat" },
  { href: "/admin/bookings", label: "Bookings", icon: "ticket" },
];

function AdminIcon({ name }: { name: AdminIconName }) {
  return (
    <svg aria-hidden="true" className="h-[18px] w-[18px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {name === "dashboard" && <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>}
      {name === "location" && <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>}
      {name === "bus" && <><rect x="4" y="4" width="16" height="15" rx="3" /><path d="M4 11h16M8 19v2m8-2v2M8 7h3m4 0h1M8 15h.01M16 15h.01" /></>}
      {name === "route" && <><circle cx="6" cy="6" r="2" /><circle cx="18" cy="18" r="2" /><path d="M8 6h8a3 3 0 0 1 0 6H8a3 3 0 0 0 0 6h8" /></>}
      {name === "calendar" && <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v4m10-4v4M3 10h18M7 14h.01M12 14h.01M17 14h.01M7 18h.01M12 18h.01" /></>}
      {name === "seat" && <><path d="M5 11V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4M3 12a2 2 0 0 1 2 2v4h14v-4a2 2 0 0 1 2-2M5 18v2m14-2v2M5 14h14" /></>}
      {name === "ticket" && <><path d="M4 5h16a1 1 0 0 1 1 1v3a3 3 0 0 0 0 6v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3a3 3 0 0 0 0-6V6a1 1 0 0 1 1-1Z" /><path d="M13 5v2m0 3v4m0 3v2" /></>}
    </svg>
  );
}

type AdminSidebarProps = {
  pathname: string;
  open: boolean;
  onClose: () => void;
};

export default function AdminSidebar({ pathname, open, onClose }: AdminSidebarProps) {
  return (
    <aside
      id="admin-sidebar"
      className={`fixed inset-y-0 left-0 z-30 flex h-screen w-[248px] flex-col overflow-y-auto border-r border-[#dbe6da] bg-white p-[14px] transition-transform duration-200 min-[761px]:sticky min-[761px]:top-0 min-[761px]:w-auto min-[761px]:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
    >
      <div className="mb-7 flex items-center justify-between">
        <Link href="/" aria-label="SwiftRide home" onClick={onClose} className="shrink-0">
          <Image src="/images/logo.png" alt="SwiftRide Bus Booking" width={850} height={283} className="h-auto w-[186px]" />
        </Link>
        <button type="button" aria-label="Close sidebar" onClick={onClose} className="grid h-8 w-8 place-items-center rounded-md text-[#17492b] hover:bg-[#e6f2e5] min-[761px]:hidden">
          <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M5 5 19 19M19 5 5 19" /></svg>
        </button>
      </div>

      <p className="mb-[10px] px-[14px] text-[10px] font-extrabold uppercase tracking-[1px] text-[#617367]">Workspace</p>
      <nav aria-label="Admin navigation" className="grid gap-[5px]">
        {links.map(({ href, label, icon }) => {
          const active = pathname === href || (href !== "/admin" && pathname.startsWith(`${href}/`));
          return (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-[9px] px-[13px] py-[13px] text-[14px] font-semibold transition-colors hover:bg-[#f0f5ef] ${active ? "bg-[#e6f2e5] text-[#348044]" : "text-[#526658]"}`}
            >
              <AdminIcon name={icon} />{label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto grid gap-3 border-t border-[#dbe6da] p-3">
        <span className="flex items-center gap-1 rounded-full bg-[#e1f2e1] px-2 py-1 text-[11px] font-semibold text-[#286439]">
          <svg aria-hidden="true" className="h-[14px] w-[14px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" /><path d="m9 12 2 2 4-4" /></svg>
          Administrator
        </span>
        <Link href="/" onClick={onClose} className="text-[13px] font-bold text-[#348044] hover:text-[#17492b]">Customer website <span aria-hidden="true">↗</span></Link>
      </div>
    </aside>
  );
}
