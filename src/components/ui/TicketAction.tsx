import { ButtonLink } from "@/components/ui/ButtonLink";

type TicketActionProps = {
  ticketUrl: string | null;
  price: string | null;
  isPlaceholder: boolean;
};

export function TicketAction({ ticketUrl, price, isPlaceholder }: TicketActionProps) {
  if (ticketUrl) {
    return (
      <div className="flex flex-col gap-4 border border-line bg-void/40 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="label text-ash">Tickets</p>
          <p className="mt-1 font-display text-xl font-bold text-bone">
            {price ?? "See ticket link"}
          </p>
        </div>
        <ButtonLink href={ticketUrl}>Get your ticket</ButtonLink>
      </div>
    );
  }

  return (
    <div className="border border-line bg-void/40 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="label text-ash">Tickets</p>
        <p className="label flex items-center gap-2 text-bone">
          <span className="h-1.5 w-1.5 rounded-full bg-violet" aria-hidden="true" />
          {isPlaceholder ? "Announced soon" : "Ticket link pending"}
        </p>
      </div>
      <p className="mt-3 max-w-sm text-sm leading-relaxed text-ash">
        {isPlaceholder
          ? "Ticket links open only when the edition is officially announced. No availability is shown before then."
          : "When sales open, the official ticket link will appear here."}
      </p>
    </div>
  );
}
