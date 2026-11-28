import { SectionLabel } from "@/components/ui/SectionLabel";
import { siteConfig } from "@/data/site";

/**
 * A quiet editorial interlude built entirely from the supplied brand language.
 * It breaks the section rhythm without inventing event or artist claims.
 */
export function Manifesto() {
  return (
    <section
      aria-labelledby="manifesto-title"
      className="relative border-t border-line bg-void"
    >
      <div className="shell section-pad">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SectionLabel index="—">Manifesto</SectionLabel>
          <span className="label text-ash">Find us outside the ordinary</span>
        </div>

        <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-12 lg:gap-8">
          <h2
            id="manifesto-title"
            data-reveal
            className="display text-section lg:col-span-8"
          >
            One room. <span className="text-ash">One night.</span>
            <br />
            Nothing ordinary<span className="text-violet">.</span>
          </h2>

          <div
            data-reveal
            data-reveal-delay="0.08"
            className="self-end lg:col-span-3 lg:col-start-10"
          >
            <p className="max-w-sm text-ash">{siteConfig.tagline}</p>
            <div className="mt-8 h-px w-full bg-line" />
            <p className="label mt-6 text-ash">The next transmission is being tuned.</p>
            <a
              href="#events"
              className="label mt-4 inline-flex min-h-11 items-center gap-2 text-bone transition-colors hover:text-violet-light"
            >
              Find the next room <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
