import Image from "next/image";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { artists, type Artist } from "@/data/artists";
import { siteConfig } from "@/data/site";

function ArtistRow({ artist, index }: { artist: Artist; index: number }) {
  const content = (
    <>
      <span className="label w-8 shrink-0 text-ash">
        {String(index + 1).padStart(2, "0")}
      </span>

      {artist.image ? (
        <span className="relative h-14 w-14 shrink-0 overflow-hidden bg-ink sm:h-16 sm:w-16">
          <Image
            src={artist.image.src}
            alt={artist.image.alt}
            fill
            sizes="64px"
            className="object-cover grayscale transition-[filter,transform] duration-500 group-hover:scale-[1.03] group-hover:grayscale-0"
          />
        </span>
      ) : null}

      <span className="display min-w-0 flex-1 text-feature break-words text-bone transition-colors duration-300 group-hover:text-violet-light">
        {artist.name}
      </span>
      <span className="label shrink-0 text-ash">{artist.genres.join(" / ")}</span>
      {artist.origin ? (
        <span className="label hidden w-28 text-right text-ash md:block">
          {artist.origin}
        </span>
      ) : null}
      {artist.href ? (
        <span
          aria-hidden="true"
          className="label text-ash transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        >
          ↗
        </span>
      ) : null}
    </>
  );

  if (artist.href) {
    return (
      <a
        href={artist.href}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex min-h-24 items-center gap-4 border-b border-line py-5 md:gap-8"
      >
        {content}
      </a>
    );
  }

  return (
    <div className="group flex min-h-24 items-center gap-4 border-b border-line py-5 md:gap-8">
      {content}
    </div>
  );
}

export function Artists() {
  const hasInstagram = Boolean(siteConfig.instagramUrl);

  return (
    <section
      id="artists"
      aria-labelledby="artists-title"
      className="relative border-t border-line bg-ink"
    >
      <div className="shell section-pad">
        <SectionLabel index="04">Artists</SectionLabel>

        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:gap-6">
          <h2
            id="artists-title"
            data-reveal
            className="display text-section lg:col-span-7"
          >
            The roster<span className="text-violet">.</span>
          </h2>
          <p
            data-reveal
            data-reveal-delay="0.08"
            className="max-w-sm self-end text-ash lg:col-span-4 lg:col-start-9"
          >
            Line-ups arrive with the night. Each edition brings its own constellation.
          </p>
        </div>

        {artists.length > 0 ? (
          <ul className="mt-16 border-t border-line" data-reveal>
            {artists.map((artist, index) => (
              <li key={`${artist.name}-${index}`}>
                <ArtistRow artist={artist} index={index} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-16 border-t border-line pt-10 lg:mt-20 lg:pt-14">
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-6">
              <div className="lg:col-span-7">
                <p className="label mb-6 text-ash">Roster / forming</p>
                <div className="roster-watermark" aria-hidden="true" />
                <p className="sr-only">Artist line-up to be announced.</p>
              </div>

              <div
                className="flex flex-col justify-end lg:col-span-4 lg:col-start-9"
                data-reveal
              >
                <p className="text-bone">No names to drop yet.</p>
                <p className="mt-3 max-w-sm text-ash">
                  The line-up is announced with each edition — never before, never all at
                  once.
                </p>

                <dl className="mt-8 border-t border-line">
                  <div className="flex items-center justify-between border-b border-line py-4">
                    <dt className="label text-ash">Confirmed</dt>
                    <dd className="label text-bone">00</dd>
                  </div>
                  <div className="flex items-center justify-between border-b border-line py-4">
                    <dt className="label text-ash">Next announcement</dt>
                    <dd className="label text-bone">Edition 001</dd>
                  </div>
                </dl>

                {hasInstagram ? (
                  <a
                    href={siteConfig.instagramUrl}
                    target="_blank"
                    rel="me noopener noreferrer"
                    className="label mt-6 inline-flex min-h-11 w-fit items-center gap-2 text-bone transition-colors hover:text-violet-light"
                  >
                    Follow line-up drops <span aria-hidden="true">↗</span>
                  </a>
                ) : (
                  <p className="label mt-6 text-ash">Roster opens with Edition 001.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
