import { InvitationSymbol } from "@/components/sections/InvitationSymbol";
import { getEventStatusLabel, nextEvent } from "@/data/events";
import { instagramHref } from "@/data/site";

export function FinalCta() {
  return (
    <section
      id="invitation"
      aria-labelledby="cta-title"
      className="invitation-section relative overflow-hidden border-t border-line"
    >
      <div
        className="invitation-glow pointer-events-none absolute inset-0"
        aria-hidden="true"
      />
      <div
        className="invitation-horizon pointer-events-none absolute inset-x-0 top-0 h-px"
        aria-hidden="true"
      />

      <div className="shell invitation-shell relative z-10 flex flex-col items-center text-center">
        <p data-reveal className="label flex items-center justify-center gap-2 text-ash">
          <span>05</span>
          <span className="section-label__slash" aria-hidden="true">
            /
          </span>
          <span>The invitation</span>
        </p>

        <div data-reveal data-reveal-delay="0.08" className="mt-8 md:mt-10">
          <InvitationSymbol />
        </div>

        <h2
          id="cta-title"
          data-reveal
          data-reveal-delay="0.16"
          aria-label="The night doesn't end here. Go offgrid."
          className="display-tight invitation-title mt-10 text-bone"
        >
          <span className="block">The night doesn&apos;t</span>
          <span className="block">end here.</span>
          <span className="block">
            Go offgrid<span className="text-violet">.</span>
          </span>
        </h2>

        <p
          data-reveal
          data-reveal-delay="0.24"
          className="mt-8 max-w-sm text-balance text-ash"
        >
          Stay connected to the frequency.
          <br />
          The next transmission is waiting.
        </p>

        <a
          data-reveal
          data-reveal-delay="0.32"
          href={instagramHref}
          target="_blank"
          rel="me noopener noreferrer"
          className="invitation-cta mt-10"
        >
          Follow the frequency
          <span aria-hidden="true">↗</span>
          <span className="sr-only"> on Instagram (opens in a new tab)</span>
        </a>

        <p data-reveal data-reveal-delay="0.4" className="label mt-12 text-ash">
          Edition {nextEvent.edition} / {getEventStatusLabel(nextEvent)}
        </p>
      </div>
    </section>
  );
}
