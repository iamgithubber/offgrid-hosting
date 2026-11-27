import { SectionLabel } from "@/components/ui/SectionLabel";
import { MediaPlate } from "@/components/ui/MediaPlate";
import { aboutPlates } from "@/data/media";

export function About() {
  const [first, second] = aboutPlates;

  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="relative border-t border-line"
    >
      <div className="shell section-pad">
        <SectionLabel index="03">The people</SectionLabel>

        <h2 id="about-title" data-reveal className="display mt-10 text-section">
          <span className="block text-bone">This is not a crowd.</span>
          <span className="block text-ash">
            This is a frequency<span className="text-violet">.</span>
          </span>
        </h2>

        <div className="mt-10 border-t border-line pt-8">
          <div data-reveal data-reveal-delay="0.08" className="max-w-[26rem] lg:ml-auto">
            <p className="display text-feature text-bone">
              Different people. Different worlds. One dancefloor.
            </p>
            <p className="mt-6 text-ash">
              Offgrid exists for the moments that don&apos;t fit inside ordinary nights.
              No spectacle. Just the room, the sound and the people who found it.
            </p>
          </div>
        </div>

        <div className="mt-16 grid gap-10 lg:mt-20 lg:grid-cols-12 lg:items-end lg:gap-8">
          <MediaPlate
            plate={first.plate}
            caption={first.caption}
            src={first.src}
            alt={first.alt}
            aspectClassName="aspect-[4/5]"
            sizes="(max-width: 1023px) 100vw, 58vw"
            className="lg:col-span-7"
          />
          <MediaPlate
            plate={second.plate}
            caption={second.caption}
            src={second.src}
            alt={second.alt}
            aspectClassName="aspect-[3/4]"
            sizes="(max-width: 1023px) 100vw, 33vw"
            className="lg:col-span-4 lg:col-start-9"
          />
        </div>

        <div className="mt-12 flex flex-wrap items-baseline justify-between gap-4 border-t border-line pt-5">
          <p className="label text-ash">
            {aboutPlates.length.toString().padStart(2, "0")} plates / Archive open
          </p>
          <p className="label text-ash">
            Real event photography slots — no stock, no stand-ins.
          </p>
        </div>
      </div>
    </section>
  );
}
