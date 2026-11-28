/**
 * Central event configuration.
 *
 * This is Edition 001 in its unannounced state. Nothing below invents a
 * date, venue, line-up, genre, price or ticket availability. Every missing
 * field has a deliberate, human-readable state, and every field can be
 * confirmed independently without changing the layout.
 */

export type EventArtist = {
  name: string;
  role?: string;
  href?: string;
};

export type AnnouncementStatus = "pending" | "announced";

export type TicketStatus = "unannounced" | "on-sale" | "sold-out" | "closed";

export type OffgridEvent = {
  id: string;
  edition: string;
  title: string;
  subtitle: string;
  announcementStatus: AnnouncementStatus;
  /**
   * A complete ISO 8601 date-time with an offset, e.g.
   * "2026-12-31T22:00:00+05:30". Null means the date is unannounced.
   */
  startsAt: string | null;
  /** IANA timezone used for display, e.g. "Asia/Kolkata". */
  timeZone: string | null;
  doors: string | null;
  venue: string | null;
  city: string | null;
  country: string | null;
  address: string | null;
  artists: EventArtist[];
  genres: string[];
  price: string | null;
  ageLimit: string | null;
  ticketStatus: TicketStatus;
  /** Never expose a checkout link unless the ticket status is on-sale. */
  ticketUrl: string | null;
  instagramUrl: string | null;
  poster: { src: string; alt: string } | null;
};

/** The exact unannounced states used across the event experience. */
export const EVENT_STATES = {
  date: "AWAITING SIGNAL",
  venue: "LOCATION REVEAL PENDING",
  artists: "SIGNALS INCOMING",
  tickets: "ENTRY OPENS SOON",
  time: "AWAITING SIGNAL",
  sound: "FREQUENCY TBA",
} as const;

export const EVENT_STATUS_LABELS = {
  pending: "AWAITING SIGNAL",
  announced: "SIGNAL LIVE",
} as const;

export const nextEvent: OffgridEvent = {
  id: "edition-001",
  edition: "001",
  title: "Edition 001",
  subtitle: "The next transmission is being tuned.",
  announcementStatus: "pending",
  startsAt: null,
  timeZone: null,
  doors: null,
  venue: null,
  city: null,
  country: null,
  address: null,
  artists: [],
  genres: [],
  price: null,
  ageLimit: null,
  ticketStatus: "unannounced",
  ticketUrl: null,
  instagramUrl: null,
  poster: null,
};

function parseEventDate(event: OffgridEvent): Date | null {
  if (!event.startsAt) return null;
  const parsed = new Date(event.startsAt);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatEventDate(date: Date, event: OffgridEvent): string {
  const options: Intl.DateTimeFormatOptions = {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  };

  const timeZone = event.timeZone || "UTC";

  try {
    return new Intl.DateTimeFormat("en-GB", { ...options, timeZone })
      .format(date)
      .toUpperCase();
  } catch {
    return new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" })
      .format(date)
      .toUpperCase();
  }
}

function formatEventTime(date: Date, event: OffgridEvent): string {
  const options: Intl.DateTimeFormatOptions = {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  };

  const timeZone = event.timeZone || "UTC";

  try {
    return new Intl.DateTimeFormat("en-GB", { ...options, timeZone }).format(date);
  } catch {
    return new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" }).format(date);
  }
}

/** Confirmed date in the event's configured timezone, or AWAITING SIGNAL. */
export function getEventDate(event: OffgridEvent): string {
  const date = parseEventDate(event);
  return date ? formatEventDate(date, event) : EVENT_STATES.date;
}

/** Confirmed time, or the unannounced signal state. */
export function getEventTime(event: OffgridEvent): string {
  const date = parseEventDate(event);
  if (!date) return EVENT_STATES.time;

  const time = formatEventTime(date, event);
  return event.doors ? `Doors ${event.doors} / ${time}` : time;
}

/** Venue plus any confirmed location details, or LOCATION REVEAL PENDING. */
export function getEventVenue(event: OffgridEvent): string {
  const parts = [event.venue, event.city, event.country, event.address]
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part));

  return parts.length ? parts.join(", ") : EVENT_STATES.venue;
}

export function getEventArtists(event: OffgridEvent): string {
  if (event.artists.length === 0) return EVENT_STATES.artists;
  return event.artists.map((artist) => artist.name).join(" / ");
}

export function getEventGenres(event: OffgridEvent): string {
  return event.genres.length ? event.genres.join(" / ") : EVENT_STATES.sound;
}

/** Never offers a ticket CTA without an on-sale status and a real URL. */
export function isTicketActionable(event: OffgridEvent): boolean {
  return event.ticketStatus === "on-sale" && Boolean(event.ticketUrl);
}

export function getEventEntry(event: OffgridEvent): string {
  if (isTicketActionable(event)) return event.price ?? "ENTRY LIVE";
  if (event.ticketStatus === "sold-out") return "SOLD OUT";
  if (event.ticketStatus === "closed") return "ENTRY CLOSED";
  return EVENT_STATES.tickets;
}

export function hasConfirmedEventDate(event: OffgridEvent): boolean {
  return Boolean(parseEventDate(event));
}

export function isEventAnnounced(event: OffgridEvent): boolean {
  return event.announcementStatus === "announced";
}

export function getEventStatusLabel(event: OffgridEvent): string {
  return isEventAnnounced(event)
    ? EVENT_STATUS_LABELS.announced
    : EVENT_STATUS_LABELS.pending;
}
