import { ButtonLink } from "@/components/ui/ButtonLink";
import { getEventEntry, isTicketActionable, type OffgridEvent } from "@/data/events";

/**
 * The only place ticket links are rendered. A link is impossible unless the
 * event is explicitly on-sale and a real ticketUrl exists in the config.
 */
export function TicketAction({ event }: { event: OffgridEvent }) {
  if (isTicketActionable(event)) {
    return (
      <div className="flex flex-col gap-4 border border-line bg-void/40 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="label text-ash">Tickets</p>
          <p className="mt-1 font-display text-xl font-bold text-bone">
            {event.price ?? "Official ticket link"}
          </p>
        </div>
        <ButtonLink href={event.ticketUrl as string}>Get your ticket</ButtonLink>
      </div>
    );
  }

  const entry = getEventEntry(event);
  const isClosed = event.ticketStatus === "sold-out" || event.ticketStatus === "closed";

  return (
    <div className="border border-line bg-void/40 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="label text-ash">Tickets</p>
        <p className="label flex items-center gap-2 text-bone">
          <span className="h-1.5 w-1.5 rounded-full bg-violet" aria-hidden="true" />
          {entry}
        </p>
      </div>
      <p className="mt-3 max-w-sm text-sm leading-relaxed text-ash">
        {isClosed
          ? "Entry for this edition is closed. No ticket link is active."
          : "Entry opens only once the edition is confirmed and the official ticket link is supplied. No availability is shown before then."}
      </p>
    </div>
  );
}
