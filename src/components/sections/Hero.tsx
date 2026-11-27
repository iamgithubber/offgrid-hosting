import { BrandMark } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { OrbitGlyph } from "@/components/ui/OrbitGlyph";

export function Hero() {
  return (
    <section aria-labelledby="hero-title" data-hero className="relative overflow-hidden">
      <div data-hero-inner className="relative flex min-h-svh flex-col overflow-hidden">
        <div
          className="hero-glow pointer-events-none absolute inset-0"
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-1 flex-col pt-[var(--nav-h)]">
          <div className="flex flex-1 items-center justify-center px-[var(--page-x)] pt-8 pb-4">
            <div className="hero-crest" data-crest-target>
              <div
                className="hero-orbit"
                data-hero-orbits
                style={{ opacity: 0.5 }}
                aria-hidden="true"
              >
                <OrbitGlyph animated className="h-full w-full text-bone" />
              </div>

              <div
                data-hero-glow
                className="violet-veil pointer-events-none absolute top-1/2 left-1/2 h-[135%] w-[135%] -translate-x-1/2 -translate-y-1/2"
                style={{ opacity: 0.35 }}
                aria-hidden="true"
              />

              <BrandMark
                className="reduce-motion-mark absolute inset-0 h-full w-full max-w-none object-contain"
                sizes="(max-width: 767px) 220px, 360px"
              />
            </div>
          </div>

          <div className="relative z-10 px-[var(--page-x)] pb-12 text-center md:pb-14">
            <p
              data-hero-intro="1"
              className="label flex items-center justify-center gap-3 text-ash"
            >
              <span className="h-px w-6 bg-line-strong" aria-hidden="true" />
              OFFGRID NATION
              <span className="h-px w-6 bg-line-strong" aria-hidden="true" />
            </p>

            <h1
              id="hero-title"
              data-hero-intro="2"
              className="display mx-auto mt-5 max-w-6xl text-hero md:mt-6"
            >
              <span className="block text-ash">Not here to fit in.</span>
              <span className="block text-bone">
                Here to feel something
                <span className="text-violet">.</span>
              </span>
            </h1>

            <p data-hero-intro="3" className="mx-auto mt-6 max-w-md text-body text-ash">
              Underground music. Unfiltered people.
              <br className="hidden sm:block" /> Nights outside the ordinary.
            </p>

            <div
              data-hero-intro="4"
              className="mt-8 flex flex-col items-center justify-center gap-5 sm:flex-row sm:gap-8"
            >
              <ButtonLink href="#events">Explore events</ButtonLink>
              <span className="label inline-flex items-center gap-3 text-ash">
                Scroll to enter
                <span
                  className="relative block h-px w-10 bg-line-strong"
                  aria-hidden="true"
                >
                  <span className="absolute -top-[2px] -right-0.5 h-[5px] w-[5px] rotate-45 border-t border-r border-ash" />
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
