import Link from "next/link";
import BookingSteps from "@/components/booking/booking-steps";
import { Ticket } from "@/components/booking/ticket-view";
import { sampleBooking } from "@/lib/sample";

export default function TicketPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
        <h1 className="mb-6 text-3xl font-extrabold tracking-tight text-green-950 sm:text-4xl">Your ticket</h1>
        <BookingSteps current={3} steps={["Trip details", "Payment", "Your ticket"]} />

        <p role="status" className="mb-5 rounded-xl bg-green-50 px-4 py-3 font-semibold text-green-800">
          Ticket preview. This booking has not been confirmed by the service.
        </p>

        <Ticket booking={sampleBooking} />

        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/customer/bookings" className="rounded-lg bg-green-700 px-5 py-2.5 font-semibold text-white hover:bg-green-800">
            My bookings
          </Link>
          <Link href="/customer/trips" className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 font-semibold text-green-950 hover:bg-gray-50">
            Find another bus
          </Link>
        </div>
      </div>
    </div>
  );
}
