import Link from "next/link";
import { BrandMark, BrandWordmark } from "@/components/brand/Logo";
import { SocialLinks } from "@/components/ui/SocialLinks";
import {
  getEventArtists,
  getEventDate,
  getEventStatusLabel,
  getEventVenue,
  hasConfirmedEventDate,
  nextEvent,
} from "@/data/events";
import { siteConfig } from "@/data/site";

const exploreLinks = [
  { label: "Events", href: "/#events" },
  { label: "About", href: "/#about" },
  { label: "Artists", href: "/#artists" },
  { label: "Tickets", href: "/tickets" },
] as const;

function getTicketState() {
  switch (nextEvent.ticketStatus) {
    case "on-sale":
      return "ON SALE";
    case "sold-out":
      return "SOLD OUT";
    case "closed":
      return "ENTRY CLOSED";
    default:
      return "RELEASE PENDING";
  }
}

export function Footer() {
  const hasLocation = Boolean(
    nextEvent.venue || nextEvent.city || nextEvent.country || nextEvent.address,
  );
  const date = hasConfirmedEventDate(nextEvent)
    ? getEventDate(nextEvent)
    : "AWAITING ANNOUNCEMENT";
  const location = hasLocation ? getEventVenue(nextEvent) : "AWAITING ANNOUNCEMENT";
  const artists =
    nextEvent.artists.length > 0 ? getEventArtists(nextEvent) : "SIGNALS INCOMING";

  const statusRows = [
    { label: "Date", value: date },
    { label: "Location", value: location },
    { label: "Artists", value: artists },
    { label: "Tickets", value: getTicketState() },
  ];

  return (
    <footer className="relative border-t border-line">
      <div className="shell py-16 md:py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div data-reveal className="lg:col-span-5">
            <div className="flex items-center gap-2.5">
              <span className="sr-only">{siteConfig.name}</span>
              <BrandMark className="h-8 w-auto md:h-10" sizes="120px" />
              <BrandWordmark className="h-9 w-auto md:h-11" sizes="180px" />
            </div>
            <p className="label mt-6 max-w-sm text-ash">{siteConfig.tagline}</p>
            <p className="label mt-8 text-ash">THE LAST TRANSMISSION</p>
          </div>

          <div className="grid gap-10 sm:grid-cols-3 lg:col-span-7">
            <div data-reveal data-reveal-delay="0.06">
              <p className="label text-ash">Explore</p>
              <ul className="mt-3 flex flex-col items-start">
                {exploreLinks.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="footer-link label">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div data-reveal data-reveal-delay="0.12">
              <p className="label text-ash">Follow</p>
              <SocialLinks stacked showHandles className="mt-3" itemClassName="gap-3" />
            </div>

            <div data-reveal data-reveal-delay="0.18">
              <p className="label text-ash">Contact</p>
              <ul className="mt-3 flex flex-col items-start">
                {siteConfig.contactEmails.map((email) => (
                  <li key={email}>
                    <a
                      href={`mailto:${email}`}
                      aria-label={`Email ${email}`}
                      className="footer-email"
                    >
                      {email}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div
          data-reveal
          data-reveal-delay="0.08"
          className="footer-status mt-14 py-7 md:mt-20"
        >
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-3">
              <p className="label text-ash">Transmission status</p>
              <p className="display mt-3 text-2xl text-bone">
                Edition {nextEvent.edition}
              </p>
              <p className="label mt-2 flex items-center gap-2 text-ash">
                <span className="h-1 w-1 rounded-full bg-violet" aria-hidden="true" />
                {getEventStatusLabel(nextEvent)}
              </p>
            </div>

            <dl className="grid gap-6 sm:grid-cols-2 lg:col-span-9 lg:grid-cols-4 lg:gap-8">
              {statusRows.map((row) => (
                <div className="footer-status__row" key={row.label}>
                  <dt className="label text-ash">{row.label}</dt>
                  <dd className="mt-2 text-sm leading-snug text-bone">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-4 border-t border-line pt-6 md:flex-row md:flex-wrap md:items-center md:justify-between">
          <p className="label text-ash">© OFFGRID NATION</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
            <p className="label text-ash">FIND US OUTSIDE THE ORDINARY.</p>
            <Link href="/?intro=1" className="footer-link label">
              Opening film <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <p className="label flex items-center gap-2 text-ash">
            <span className="h-1 w-1 rounded-full bg-violet" aria-hidden="true" />
            UNDERGROUND FREQUENCY / {nextEvent.edition}
          </p>
        </div>
      </div>
    </footer>
  );
}
