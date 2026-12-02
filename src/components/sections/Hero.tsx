import { BrandFullLogo } from "@/components/brand/Logo";
import { OrbitGlyph } from "@/components/ui/OrbitGlyph";
import { getEventDate, isEventAnnounced, nextEvent } from "@/data/events";

/**
 * The hero is mounted underneath the cinematic film.
 *
 * The real full lockup lives here from first paint. The intro measures its
 * final centre, places it exactly over the film's last-frame lockup, then
 * lets it settle back into this centre as the hero copy reveals.
 */
export function Hero() {
  const announced = isEventAnnounced(nextEvent);
  const status = announced ? "SIGNAL LIVE" : "AWAITING SIGNAL";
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

  return (
    <section
      aria-labelledby="hero-title"
      data-hero
      className="hero-section relative overflow-hidden"
    >
      <div
        data-hero-atmosphere
        className="pointer-events-none absolute inset-0 z-0"
        aria-hidden="true"
      >
        <div className="hero-glow absolute inset-0" />

        <div className="hero-logo-orbit" data-hero-orbits>
          <OrbitGlyph animated className="h-full w-full text-bone" />
        </div>

        <div className="hero-logo-veil violet-veil absolute top-[50svh] left-1/2 h-[42rem] w-[42rem] -translate-x-1/2 -translate-y-1/2" />

        <div className="hero-horizon absolute inset-x-0 bottom-0 h-48" />
      </div>

      <span className="hero-watermark display" aria-hidden="true">
        {nextEvent.edition}
      </span>

      <div className="hero-top-rail" aria-hidden="true">
        <span className="label flex items-center gap-3">
          <span className="hero-status-dot" />
          Underground frequency
        </span>
        <span className="label">
          Edition {nextEvent.edition} <span className="text-bone/80">/ {status}</span>
        </span>
      </div>

      <div className="hero-side hero-side--left" aria-hidden="true">
        <span className="label">Next transmission</span>
        <span className="hero-side__value display">{nextEvent.edition}</span>
        <span className="hero-side__value hero-side__value--small">
          {getEventDate(nextEvent)}
        </span>
        <span className="label">{status}</span>
      </div>

      <div className="hero-side hero-side--right" aria-hidden="true">
        <span className="label">Location</span>
        <span className="hero-side__value hero-side__value--small">{location}</span>
        <span className="label">Entry</span>
        <span className="hero-side__value hero-side__value--small">{entry}</span>
      </div>

      <div className="hero-logo-frame">
        <div data-hero-logo className="hero-logo">
          <div className="hero-logo__float">
            <BrandFullLogo className="hero-logo__image" priority />
          </div>
        </div>
      </div>

      <div className="shell hero-content relative z-10 flex flex-col items-center text-center">
        <h1 id="hero-title" data-hero-intro="2" className="display max-w-6xl text-hero">
          <span className="block text-ash">Not here to fit in.</span>
          <span className="block text-bone">
            Here to feel something
            <span className="text-violet">.</span>
          </span>
        </h1>

        <p data-hero-intro="3" className="mt-4 max-w-md text-body text-ash">
          Underground music. Unfiltered people.
          <br className="hidden sm:block" /> Nights outside the ordinary.
        </p>

        <div
          data-hero-intro="4"
          className="mt-6 flex flex-col items-center justify-center gap-5 sm:flex-row sm:gap-8"
        >
          <a href="#events" className="hero-cta label group">
            <span>Explore events</span>
            <span className="hero-cta__arrow" aria-hidden="true">
              ↗
            </span>
          </a>
          <span className="label inline-flex items-center gap-3 text-ash">
            Scroll to explore
            <span className="relative block h-px w-10 bg-line-strong" aria-hidden="true">
              <span className="absolute -top-[2px] -right-0.5 h-[5px] w-[5px] rotate-45 border-t border-r border-ash" />
            </span>
          </span>
        </div>
      </div>
    </section>
  );
}
