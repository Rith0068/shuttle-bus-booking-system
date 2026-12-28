import { Suspense } from "react";
import TicketConfirmation from "@/components/booking/ticket-confirmation";

type PageProps = {
  params: Promise<{ code: string }>;
};

export default function BookingTicketPage(props: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-[1080px] px-4 py-8 sm:px-6">
          <div className="h-[560px] animate-pulse rounded-xl bg-[#e6eee7]" aria-label="Loading ticket" />
        </div>
      }
    >
      <BookingTicket {...props} />
    </Suspense>
  );
}

async function BookingTicket({ params }: PageProps) {
  const { code } = await params;
  return <TicketConfirmation code={code} />;
}
