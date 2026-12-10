"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import AdminHeader from "./admin-header";
import AdminSidebar from "./admin-sidebar";

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!sidebarOpen) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setSidebarOpen(false);
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [sidebarOpen]);

  return (
    <div className="min-h-screen min-[761px]:grid min-[761px]:grid-cols-[210px_minmax(0,1fr)] min-[1025px]:grid-cols-[242px_minmax(0,1fr)]">
      <AdminSidebar pathname={pathname} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-20 bg-[#102f1f]/50 min-[761px]:hidden"
        />
      )}

      <div className="min-w-0">
        <AdminHeader onOpen={() => setSidebarOpen(true)} sidebarOpen={sidebarOpen} />
        <main className="mx-auto max-w-[1550px] px-[15px] py-[18px] min-[761px]:px-[22px] min-[761px]:py-[22px] min-[1025px]:px-[30px] min-[1025px]:py-[30px]">
          {children}
        </main>
      </div>
    </div>
  );
}
