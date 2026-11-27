import { EventPoster } from "@/components/sections/EventPoster";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { TicketAction } from "@/components/ui/TicketAction";
import { getEventDate, isPlaceholderEvent, nextEvent } from "@/data/events";

const TBA = "To be announced";

export function NextEvent() {
  const event = nextEvent;
  const isPlaceholder = isPlaceholderEvent(event);

  const date = getEventDate(event);
  const time =
    [event.doors ? `Doors ${event.doors}` : null, event.startTime]
      .filter(Boolean)
      .join(" / ") || TBA;
  const location = [event.venue, event.city].filter(Boolean).join(", ") || TBA;
  const lineup = event.artists.length
    ? event.artists.map((artist) => artist.name).join(" / ")
    : TBA;
  const sound = event.genres.length ? event.genres.join(" / ") : TBA;
  const entry = event.price ?? TBA;

  const details = [
    { label: "Date", value: date },
    { label: "Time", value: time },
    { label: "Location", value: location },
    { label: "Line-up", value: lineup },
    { label: "Sound", value: sound },
    { label: "Entry", value: entry },
  ];

  return (
    <section
      id="events"
      aria-labelledby="events-title"
      className="relative border-t border-line bg-ink"
    >
      <div className="shell section-pad">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SectionLabel index="01">Transmission</SectionLabel>
          <p className="label text-ash">
            Edition {event.edition} /{" "}
            {isPlaceholder ? "Announcement pending" : "Confirmed"}
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:gap-6">
          <h2
            id="events-title"
            data-reveal
            className="display text-section lg:col-span-7"
          >
            <span className="block text-ash">Next</span>
            <span className="block text-bone">
              Frequency<span className="text-violet">.</span>
            </span>
          </h2>
          <p
            data-reveal
            data-reveal-delay="0.08"
            className="max-w-sm self-end text-ash lg:col-span-4 lg:col-start-9"
          >
            One room. One night. Nothing ordinary. The next transmission is being tuned.
          </p>
        </div>

        <div className="mt-14 grid gap-10 border-t border-line pt-10 lg:mt-20 lg:grid-cols-12 lg:gap-12 lg:pt-12">
          <div className="lg:col-span-5">
            <EventPoster event={event} />
          </div>

          <div className="flex flex-col lg:col-span-6 lg:col-start-7">
            <div className="flex items-center gap-3" data-reveal>
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-violet"
                aria-hidden="true"
              />
              <p className="label text-ash">
                {isPlaceholder
                  ? "Placeholder edition / Details pending"
                  : "Confirmed edition"}
              </p>
            </div>

            <h3 className="display mt-6 text-feature text-bone" data-reveal>
              {event.title}
            </h3>
            <p className="mt-4 max-w-md text-ash" data-reveal>
              {event.subtitle}
              {isPlaceholder
                ? " Date, venue and line-up will appear here when confirmed."
                : null}
            </p>

            <dl className="mt-10 border-t border-line" data-reveal>
              {details.map((row) => {
                const pending = row.value === TBA;

                return (
                  <div
                    key={row.label}
                    className="grid grid-cols-[6.5rem_1fr] items-baseline gap-4 border-b border-line py-4 md:grid-cols-[9rem_1fr]"
                  >
                    <dt className="label text-ash">{row.label}</dt>
                    <dd className={pending ? "text-sm text-ash" : "text-bone"}>
                      {row.value}
                    </dd>
                  </div>
                );
              })}
            </dl>

            <div
              id="tickets"
              role="group"
              aria-label="Tickets"
              className="mt-8 scroll-mt-32"
              data-reveal
            >
              <TicketAction
                ticketUrl={event.ticketUrl}
                price={event.price}
                isPlaceholder={isPlaceholder}
              />
            </div>

            <p className="label mt-5 text-ash">
              {isPlaceholder
                ? "All details shown are labelled placeholders until confirmed."
                : `Edition ${event.edition} / Offgrid Nation`}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
