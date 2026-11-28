import { BrandMark } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { getEventStatusLabel, nextEvent } from "@/data/events";

export function FinalCta() {
  return (
    <section
      id="invitation"
      aria-labelledby="cta-title"
      className="relative overflow-hidden border-t border-line"
    >
      <div className="cta-glow pointer-events-none absolute inset-0" aria-hidden="true" />
      <div
        className="pointer-events-none absolute top-[38%] left-1/2 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-line/60"
        aria-hidden="true"
      />
      <div className="shell section-pad relative z-10 flex flex-col items-center text-center">
        <div data-reveal className="relative flex flex-col items-center">
          <p className="label flex items-center justify-center gap-2 text-ash">
            <span>06</span>
            <span className="section-label__slash" aria-hidden="true">
              /
            </span>
            <span>The invitation</span>
          </p>

          <div className="relative mt-10 flex h-32 w-32 items-center justify-center md:h-40 md:w-40">
            <div
              className="absolute inset-0 rounded-full border border-line"
              aria-hidden="true"
            />
            <div
              className="absolute inset-5 rounded-full border border-violet/25"
              aria-hidden="true"
            />
            <span
              className="absolute top-0 left-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet"
              aria-hidden="true"
            />
            <span
              data-signal-target
              className="relative z-10 inline-flex items-center justify-center"
            >
              <BrandMark
                className="h-16 w-auto md:h-20"
                sizes="(max-width: 767px) 140px, 180px"
              />
            </span>
          </div>
        </div>

        <h2
          id="cta-title"
          data-reveal
          className="display-tight text-glow mt-10 text-giant text-bone"
        >
          Go offgrid<span className="text-violet">.</span>
        </h2>

        <p data-reveal className="mt-6 text-ash">
          The next night is waiting.
        </p>

        <div data-reveal className="mt-10">
          <ButtonLink href="#events">Find your next night</ButtonLink>
        </div>

        <p data-reveal className="label mt-14 text-ash">
          Edition {nextEvent.edition} / {getEventStatusLabel(nextEvent)}
        </p>
      </div>
    </section>
  );
}
