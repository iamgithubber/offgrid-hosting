import Image from "next/image";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { InstagramGlyph } from "@/components/ui/InstagramGlyph";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { instagramPosts, instagramPreviewSlots } from "@/data/instagram";
import { hasInstagramProfile, instagramHref, siteConfig } from "@/data/site";

function InstagramGrid() {
  const slots = Array.from({ length: instagramPreviewSlots }, (_, index) => {
    return instagramPosts[index] ?? null;
  });

  return (
    <div
      className="mt-14 grid grid-cols-2 gap-px border border-line bg-line md:grid-cols-3"
      data-reveal
    >
      {slots.map((post, index) =>
        post ? (
          <a
            key={`${post.href}-${index}`}
            href={post.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative aspect-square overflow-hidden bg-ink"
          >
            <Image
              src={post.image.src}
              alt={post.image.alt}
              fill
              sizes="(max-width: 767px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
            <span
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-void/90 via-void/10 to-transparent"
              aria-hidden="true"
            />
            <span className="absolute top-4 right-4 z-10 flex h-8 w-8 items-center justify-center border border-bone/20 bg-void/60 text-bone transition-colors group-hover:border-violet group-hover:text-violet-light">
              <InstagramGlyph size={14} />
            </span>
            <span className="absolute right-4 bottom-4 left-4 z-10 flex items-end justify-between gap-3">
              <span className="label max-w-[75%] text-bone">
                {post.caption ?? "Open post"}
              </span>
              <span
                className="label shrink-0 text-ash transition-colors group-hover:text-violet-light"
                aria-hidden="true"
              >
                ↗
              </span>
            </span>
          </a>
        ) : (
          <div
            key={`slot-${index}`}
            aria-hidden="true"
            className="plate relative aspect-square overflow-hidden bg-ink"
          >
            <div className="plate-bloom pointer-events-none absolute inset-0" />
            <div className="violet-veil pointer-events-none absolute -right-1/4 -bottom-1/4 h-[90%] w-[90%] opacity-60" />
            <svg
              viewBox="0 0 400 400"
              fill="none"
              className="pointer-events-none absolute top-1/2 left-1/2 h-[92%] w-[92%] -translate-x-1/2 -translate-y-1/2 text-bone"
            >
              <circle
                cx="200"
                cy="200"
                r="176"
                stroke="currentColor"
                strokeOpacity="0.1"
              />
              <ellipse
                cx="200"
                cy="200"
                rx="192"
                ry="68"
                transform="rotate(-26 200 200)"
                stroke="var(--color-violet)"
                strokeOpacity="0.2"
              />
              <path
                d="M200 24v18M200 358v18M24 200h18M358 200h18"
                stroke="currentColor"
                strokeOpacity="0.3"
              />
            </svg>
            <span className="label absolute top-4 left-4 z-10 text-ash">
              POST / {String(index + 1).padStart(2, "0")}
            </span>
            <div className="absolute inset-0 z-[3] flex flex-col items-center justify-center gap-2">
              <span className="label text-ash">AWAITING SIGNAL</span>
              <span className="label text-ash">SELECTED POST</span>
            </div>
            <span
              className="absolute right-4 bottom-4 z-10 h-3 w-3 border-r border-b border-line-strong"
              aria-hidden="true"
            />
          </div>
        ),
      )}
    </div>
  );
}

export function InstagramSection() {
  const handle = siteConfig.instagram.handle;

  return (
    <section
      id="instagram"
      aria-labelledby="instagram-title"
      className="relative border-t border-line"
    >
      <div className="shell section-pad">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SectionLabel index="05">After dark</SectionLabel>
          <span className="flex items-center gap-2 text-ash">
            <InstagramGlyph size={13} />
            <span className="font-mono text-xs tracking-[0.06em] normal-case">
              {handle ? `@${handle}` : "PROFILE / AWAITING SIGNAL"}
            </span>
          </span>
        </div>

        <h2 id="instagram-title" data-reveal className="display instagram-title mt-10">
          <span className="block text-bone">The transmission</span>
          <span className="block text-ash">
            continues<span className="text-violet">.</span>
          </span>
        </h2>

        <div className="mt-10 grid gap-8 border-t border-line pt-8 lg:grid-cols-12 lg:gap-6">
          <p
            data-reveal
            data-reveal-delay="0.08"
            className="max-w-sm self-end text-ash lg:col-span-4"
          >
            The nights don&apos;t end here.
            <br />
            Follow the signal beyond the room.
          </p>

          <div className="lg:col-span-4 lg:col-start-9 lg:justify-self-end">
            {hasInstagramProfile ? (
              <ButtonLink
                href={instagramHref}
                trailing="↗"
                ariaLabel="Follow the frequency on Instagram (opens in a new tab)"
              >
                Follow the frequency
              </ButtonLink>
            ) : (
              <div className="inline-flex flex-col gap-2 border border-line px-5 py-4">
                <span className="label flex items-center gap-2 text-ash">
                  Follow the frequency <span aria-hidden="true">↗</span>
                </span>
                <span className="label text-ash">Profile link pending</span>
              </div>
            )}
          </div>
        </div>

        <InstagramGrid />

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="label text-ash">Curated / manual selection</p>
          <p className="label text-ash">No metrics. No noise.</p>
        </div>

        <p className="sr-only">
          Real Instagram posts appear in this six-cell preview once selected in the
          central Instagram configuration.
        </p>
      </div>
    </section>
  );
}
