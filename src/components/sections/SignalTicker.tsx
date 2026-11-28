import { isEventAnnounced, nextEvent } from "@/data/events";

/**
 * A restrained editorial ticker between the opening chapter and the event.
 * Every value is the same honest, unannounced event state used on the page.
 */
export function SignalTicker() {
  const announced = isEventAnnounced(nextEvent);
  const lineUp = nextEvent.artists.length > 0 ? "LINE-UP CONFIRMED" : "LINE-UP INCOMING";
  const location = nextEvent.city
    ? `${nextEvent.city} / ${nextEvent.country}`
    : "LOCATION TBC";
  const entry =
    nextEvent.ticketStatus === "on-sale"
      ? "ENTRY OPEN"
      : nextEvent.ticketStatus === "sold-out"
        ? "SOLD OUT"
        : nextEvent.ticketStatus === "closed"
          ? "ENTRY CLOSED"
          : "ENTRY OPENS SOON";

  const sequence = [
    "OFFGRID NATION",
    "UNDERGROUND FREQUENCY",
    `EDITION ${nextEvent.edition}`,
    announced ? "SIGNAL LIVE" : "AWAITING SIGNAL",
    location,
    lineUp,
    entry,
    "OUTSIDE THE ORDINARY",
  ];

  return (
    <div className="signal-ticker" aria-hidden="true">
      <div className="signal-ticker__track">
        {[0, 1].map((group) => (
          <div className="signal-ticker__group" key={group}>
            {sequence.map((item, index) => (
              <span className="signal-ticker__item" key={`${group}-${item}-${index}`}>
                <span className="signal-ticker__dot" />
                {item}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
