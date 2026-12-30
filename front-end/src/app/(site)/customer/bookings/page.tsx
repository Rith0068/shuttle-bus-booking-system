import Link from "next/link";
import BookingsList from "@/components/booking/bookings-list";
import { ArrowIcon } from "@/components/trips/icons";

export default function BookingsPage() {
  return (
    <div className="min-h-screen bg-[#f6f9f5]">
      <div className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6 sm:py-12 xl:px-0">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-[36px] font-bold leading-tight tracking-[-0.02em] text-[#102f1f] sm:text-[48px]">
              My bookings
            </h1>
            <p className="mt-2 text-[16px] text-[#617367]">View your tickets and manage upcoming journeys.</p>
          </div>
          <Link
            href="/customer/trips"
            className="inline-flex items-center gap-2 rounded-[10px] bg-[#2f7d46] px-5 py-3 text-[15px] font-bold text-white transition-colors hover:bg-[#24663a]"
          >
            Book a trip <ArrowIcon size={18} />
          </Link>
        </div>

        <BookingsList />
      </div>
    </div>
  );
}
