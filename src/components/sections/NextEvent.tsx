import Link from "next/link";
import { EventPoster } from "@/components/sections/EventPoster";
import { EventCountdown } from "@/components/ui/EventCountdown";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { TicketAction } from "@/components/ui/TicketAction";
import { TransmissionIndicator } from "@/components/ui/TransmissionIndicator";
import { siteConfig } from "@/data/site";
import {
  EVENT_STATES,
  getEventArtists,
  getEventDate,
  getEventEntry,
  getEventGenres,
  getEventTime,
  getEventVenue,
  hasConfirmedEventDate,
  isEventAnnounced,
  nextEvent,
} from "@/data/events";

export function NextEvent() {
  const event = nextEvent;
  const announced = isEventAnnounced(event);
  const hasDate = hasConfirmedEventDate(event);

  const date = getEventDate(event);
  const time = getEventTime(event);
  const venue = getEventVenue(event);
  const lineup = getEventArtists(event);
  const sound = getEventGenres(event);
  const entry = getEventEntry(event);
  const eventInstagramUrl = event.instagramUrl ?? siteConfig.instagram.url;

  const details = [
    { label: "Date", value: date, pending: !hasDate, reveal: hasDate },
    { label: "Time", value: time, pending: !event.startsAt },
    { label: "Venue", value: venue, pending: venue === EVENT_STATES.venue },
    { label: "Line-up", value: lineup, pending: event.artists.length === 0 },
    { label: "Sound", value: sound, pending: event.genres.length === 0 },
    { label: "Entry", value: entry, pending: entry === EVENT_STATES.tickets },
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
          <div className="flex flex-wrap items-center gap-5">
            <TransmissionIndicator live={announced} />
            <p className="label text-ash">EDITION {event.edition}</p>
          </div>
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
                {announced
                  ? "Confirmed edition / Signal live"
                  : hasDate
                    ? "Date confirmed / More details pending"
                    : "Placeholder edition / Details unconfirmed"}
              </p>
            </div>

            <h3 className="display mt-6 text-feature text-bone" data-reveal>
              {event.title}
            </h3>
            <p className="mt-4 max-w-md text-ash" data-reveal>
              {event.subtitle}
              {announced
                ? " Details below update directly from the event configuration."
                : hasDate
                  ? " The date is confirmed. Time, venue, line-up and entry remain labelled until real information is configured."
                  : " Date, venue, line-up and entry remain labelled until real information is configured."}
            </p>

            {event.startsAt ? <EventCountdown startsAt={event.startsAt} /> : null}

            <dl className="mt-10 border-t border-line" data-reveal>
              {details.map((row) => (
                <div
                  key={row.label}
                  data-reveal={row.reveal ? "" : undefined}
                  data-reveal-delay={row.reveal ? "0.08" : undefined}
                  className="grid grid-cols-[6.5rem_1fr] items-baseline gap-4 border-b border-line py-4 md:grid-cols-[9rem_1fr]"
                >
                  <dt className="label text-ash">{row.label}</dt>
                  <dd className={row.pending ? "text-sm text-ash" : "text-bone"}>
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div
              id="tickets"
              role="group"
              aria-label="Tickets"
              className="mt-8 scroll-mt-32"
              data-reveal
            >
              <TicketAction event={event} />
              <Link
                href="/tickets"
                className="label mt-3 inline-flex min-h-11 items-center gap-2 text-ash transition-colors hover:text-violet-light"
              >
                Open ticket page <span aria-hidden="true">↗</span>
              </Link>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p className="label text-ash">
                {announced
                  ? `Edition ${event.edition} / Offgrid Nation`
                  : "All unconfirmed details are labelled. Nothing is implied."}
              </p>

              {eventInstagramUrl ? (
                <a
                  href={eventInstagramUrl}
                  target="_blank"
                  rel="me noopener noreferrer"
                  className="label inline-flex min-h-11 items-center gap-2 text-ash transition-colors hover:text-violet-light"
                >
                  Edition signal <span aria-hidden="true">↗</span>
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
