"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const links = [
  { href: "/", label: "Home" },
  { href: "/customer/trips", label: "Find buses" },
  { href: "/customer/bookings", label: "My bookings" },
];

function TicketIcon() {
  return (
    <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 5h16a1 1 0 0 1 1 1v3a3 3 0 0 0 0 6v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3a3 3 0 0 0 0-6V6a1 1 0 0 1 1-1Z" />
      <path d="M13 5v2m0 3v4m0 3v2" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
    </svg>
  );
}

export default function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  function isActive(href: string) {
    return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
  }

  return (
    <header className="relative z-20 border-b border-[#dbe6da] bg-white">
      <div className="mx-auto flex min-h-[70px] w-full max-w-[1200px] items-center justify-between gap-6 px-4 sm:px-6 min-[900px]:min-h-[83px] xl:px-0">
        <Link href="/" aria-label="SwiftRide home" onClick={() => setMenuOpen(false)} className="shrink-0">
          <Image
            src="/images/logo.png"
            alt="SwiftRide Bus Booking"
            width={850}
            height={283}
            priority
            className="h-auto w-[165px] min-[900px]:w-[180px] min-[1025px]:w-[210px]"
          />
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-4 text-[14px] font-semibold min-[900px]:flex min-[1025px]:gap-[27px]">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? "page" : undefined}
              className={`flex items-center gap-[7px] whitespace-nowrap transition-colors hover:text-[#348044] ${isActive(href) ? "text-[#348044]" : "text-[#172d21]"}`}
            >
              {href === "/customer/bookings" && <TicketIcon />}
              {label}
            </Link>
          ))}
          <Link href="/auth/login" className="flex items-center gap-[7px] whitespace-nowrap border-l border-[#dbe6da] pl-5 transition-colors hover:text-[#348044]">
            <UserIcon />Log in
          </Link>
          <Link href="/auth/register" className="whitespace-nowrap rounded-[10px] bg-[#348044] px-[14px] py-[9px] text-[13px] font-bold text-white transition-colors hover:bg-[#17492b]">
            Sign up
          </Link>
        </nav>

        <button
          type="button"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-controls="mobile-navigation"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
          className="grid h-10 w-10 place-items-center rounded-md text-[#17492b] hover:bg-[#e6f2e5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#348044] min-[900px]:hidden"
        >
          {menuOpen ? (
            <svg aria-hidden="true" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M5 5 19 19M19 5 5 19" /></svg>
          ) : (
            <svg aria-hidden="true" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
          )}
        </button>
      </div>

      <nav
        id="mobile-navigation"
        aria-label="Mobile navigation"
        className={`${menuOpen ? "flex" : "hidden"} absolute inset-x-0 top-full flex-col border-b border-[#dbe6da] bg-white p-4 text-[14px] font-semibold shadow-[0_8px_28px_#173b2410] min-[900px]:hidden`}
      >
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            onClick={() => setMenuOpen(false)}
            aria-current={isActive(href) ? "page" : undefined}
            className={`flex items-center gap-2 rounded-md px-3 py-3 hover:bg-[#e6f2e5] ${isActive(href) ? "text-[#348044]" : "text-[#172d21]"}`}
          >
            {href === "/customer/bookings" && <TicketIcon />}
            {label}
          </Link>
        ))}
        <Link href="/auth/login" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-md px-3 py-3 hover:bg-[#e6f2e5]"><UserIcon />Log in</Link>
        <Link href="/auth/register" onClick={() => setMenuOpen(false)} className="mt-2 rounded-[10px] bg-[#348044] px-3 py-3 text-center font-bold text-white hover:bg-[#17492b]">Sign up</Link>
      </nav>
    </header>
  );
}
