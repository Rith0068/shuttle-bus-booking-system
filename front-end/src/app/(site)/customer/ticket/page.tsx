import { ConfirmationShell } from "@/components/booking/ticket-confirmation";
import { Ticket, TicketActions } from "@/components/booking/ticket-view";
import { sampleBooking } from "@/lib/sample";

export default function TicketPage() {
  return (
    <ConfirmationShell>
      <Ticket booking={sampleBooking} />
      <TicketActions />
    </ConfirmationShell>
  );
}
