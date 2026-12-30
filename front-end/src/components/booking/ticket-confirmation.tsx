import type { ReactNode } from "react";
import BookingSteps from "./booking-steps";
import TicketView from "./ticket-view";

function SuccessIcon() {
  return (
    <div className="flex h-[86px] w-[86px] items-center justify-center rounded-full bg-[#e1f1de]">
      <svg
        aria-hidden="true"
        className="h-10 w-10 text-[#2f7d46]"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="m8.5 12.5 2.5 2.5 4.5-5" />
      </svg>
    </div>
  );
}

export function ConfirmationShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f6f9f5]">
      <div className="mx-auto w-full max-w-[1080px] px-4 py-8 sm:px-6 sm:py-10">
        <BookingSteps current={5} />

        <div className="mt-4 flex flex-col items-center text-center">
          <SuccessIcon />
          <h1 className="mt-7 text-[32px] font-bold leading-tight tracking-[-0.02em] text-[#102f1f] sm:text-[46px]">
            Your booking is confirmed!
          </h1>
          <p className="mt-3 text-[16px] text-[#617367] sm:text-[17px]">
            You&apos;re ready to go. Keep your e-ticket handy for your trip.
          </p>
        </div>

        <div className="mx-auto mt-10 w-full max-w-[852px]">{children}</div>
      </div>
    </div>
  );
}

export default function TicketConfirmation({ code }: { code: string }) {
  return (
    <ConfirmationShell>
      <TicketView code={code} />
    </ConfirmationShell>
  );
}
