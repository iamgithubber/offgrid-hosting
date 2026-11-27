/**
 * Event content lives here so a new edition can be published without
 * touching the layout.
 *
 * Every value below is an explicitly labelled placeholder: no date, venue,
 * line-up, price or ticket availability has been invented. Replace the
 * values and set `status: "announced"` (and a real `ticketUrl`) once the
 * information is confirmed.
 */
export type EventArtist = {
  name: string;
  role?: string;
  href?: string;
};

export type OffgridEvent = {
  id: string;
  /** "placeholder" renders TBA labels and disables ticket sales. */
  status: "announced" | "placeholder";
  edition: string;
  title: string;
  subtitle: string;
  dateISO: string | null;
  dateLabel: string;
  doors: string | null;
  startTime: string | null;
  venue: string | null;
  city: string | null;
  address: string | null;
  artists: EventArtist[];
  genres: string[];
  price: string | null;
  ageLimit: string | null;
  ticketUrl: string | null;
  poster: { src: string; alt: string } | null;
};

export const nextEvent: OffgridEvent = {
  id: "edition-001",
  status: "placeholder",
  edition: "001",
  title: "Edition 001",
  subtitle: "The next transmission is being tuned.",
  dateISO: null,
  dateLabel: "TBA",
  doors: null,
  startTime: null,
  venue: null,
  city: null,
  address: null,
  artists: [],
  genres: [],
  price: null,
  ageLimit: null,
  ticketUrl: null,
  poster: null,
};

/** Format a confirmed date, or return the labelled placeholder. */
export function getEventDate(event: OffgridEvent): string {
  if (!event.dateISO) return event.dateLabel;

  const date = new Date(`${event.dateISO}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return event.dateLabel;

  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  })
    .format(date)
    .toUpperCase();
}

export function isPlaceholderEvent(event: OffgridEvent): boolean {
  return event.status === "placeholder";
}
