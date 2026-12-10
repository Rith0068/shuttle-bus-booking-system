import Link from "next/link";

function MapPinIcon() {
  return (
    <svg aria-hidden="true" className="h-[15px] w-[15px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

export default function SiteFooter() {
  return (
    <footer className="bg-[#153b28] pb-4 pt-11 text-[#f0f7ed] max-[760px]:pt-[30px]">
      <div className="mx-auto grid w-full max-w-[1200px] grid-cols-1 gap-[30px] px-4 min-[361px]:grid-cols-2 sm:px-6 min-[761px]:grid-cols-[1.45fr_1fr_1fr_1fr] max-[760px]:gap-[18px] xl:px-0">
        <section className="min-[361px]:col-span-2 min-[761px]:col-span-1">
          <Link href="/" className="text-[28px] font-black italic tracking-[-1px] text-[#f0f7ed]">
            Swift<span className="text-[#91be76]">Ride</span>
          </Link>
          <p className="mt-2 max-w-[315px] text-[13px] leading-[1.65] text-[#b9d0bf]">Better journeys start here. Find a comfortable ride to destinations across Cambodia.</p>
          <span className="mt-2 flex items-center gap-1 text-[13px] text-[#b9d0bf]"><MapPinIcon />Cambodia</span>
        </section>

        <section className="flex flex-col items-start">
          <h2 className="mb-3 text-[16px] font-bold">Explore</h2>
          <Link href="/" className="mt-2 text-[13px] text-[#b9d0bf] hover:text-white">Home</Link>
          <Link href="/customer/trips" className="mt-2 text-[13px] text-[#b9d0bf] hover:text-white">Find a bus</Link>
          <Link href="/customer/bookings" className="mt-2 text-[13px] text-[#b9d0bf] hover:text-white">My bookings</Link>
        </section>

        <section className="flex flex-col items-start">
          <h2 className="mb-3 text-[16px] font-bold">Support</h2>
          <span className="mt-2 text-[13px] text-[#b9d0bf]">Frequently asked questions</span>
          <Link href="/customer/profile" className="mt-2 text-[13px] text-[#b9d0bf] hover:text-white">My account</Link>
          <span className="mt-2 flex items-center gap-1.5 text-[13px] text-[#b9d0bf]">
            <svg aria-hidden="true" className="h-[15px] w-[15px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 13v-2a9 9 0 0 1 18 0v2M3 13h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5ZM21 13h-3a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-5Z" /></svg>
            Customer care (demo)
          </span>
        </section>

        <section className="flex flex-col items-start">
          <h2 className="mb-3 text-[16px] font-bold">SwiftRide team</h2>
          <Link href="/admin" className="mt-2 inline-flex items-center gap-1 text-[13px] text-[#b9d0bf] hover:text-white">Admin demo <span aria-hidden="true">↗</span></Link>
          <p className="mt-2 text-[13px] text-[#b9d0bf]">School project · No real ticket sales.</p>
        </section>
      </div>

      <div className="mx-auto mt-[35px] flex w-full max-w-[1200px] flex-wrap justify-between gap-4 border-t border-white/10 px-4 pt-[17px] text-[12px] text-[#a8c2ae] sm:px-6 xl:px-0">
        <span>© 2026 SwiftRide. All rights reserved.</span>
        <span>English · USD</span>
      </div>
    </footer>
  );
}
