import Image from "next/image";
import { BrandMark } from "@/components/brand/Logo";
import type { OffgridEvent } from "@/data/events";
import { getEventDate, isPlaceholderEvent } from "@/data/events";

export function EventPoster({ event }: { event: OffgridEvent }) {
  const isPlaceholder = isPlaceholderEvent(event);
  const posterDate = getEventDate(event);
  const posterLocation = [event.venue, event.city].filter(Boolean).join(", ") || "TBA";

  return (
    <figure data-reveal className="mx-auto w-full max-w-[30rem] lg:mx-0 lg:max-w-none">
      <div className="relative aspect-[2/3] w-full overflow-hidden border border-line bg-ink">
        {event.poster ? (
          <Image
            src={event.poster.src}
            alt={event.poster.alt}
            fill
            sizes="(max-width: 1023px) 90vw, 40vw"
            className="object-cover"
            priority={false}
          />
        ) : (
          <>
            <div
              className="poster-bloom pointer-events-none absolute inset-0"
              aria-hidden="true"
            />
            <div
              className="violet-veil pointer-events-none absolute top-[52%] left-1/2 h-[80%] w-[130%] -translate-x-1/2 -translate-y-1/2 opacity-60"
              aria-hidden="true"
            />
            <svg
              viewBox="0 0 600 600"
              fill="none"
              className="pointer-events-none absolute top-[48%] left-1/2 h-[112%] w-[112%] -translate-x-1/2 -translate-y-1/2 text-bone"
              aria-hidden="true"
            >
              <circle
                cx="300"
                cy="300"
                r="264"
                stroke="currentColor"
                strokeOpacity="0.12"
              />
              <circle
                cx="300"
                cy="300"
                r="238"
                stroke="currentColor"
                strokeOpacity="0.16"
                strokeDasharray="2 12"
              />
              <ellipse
                cx="300"
                cy="300"
                rx="296"
                ry="98"
                transform="rotate(-26 300 300)"
                stroke="var(--color-violet)"
                strokeOpacity="0.35"
              />
              <path
                d="M300 24v22M300 554v22M24 300h22M554 300h22"
                stroke="currentColor"
                strokeOpacity="0.4"
              />
            </svg>
          </>
        )}

        <span
          className="absolute top-0 left-0 z-10 h-3 w-3 border-t border-l border-line-strong"
          aria-hidden="true"
        />
        <span
          className="absolute top-0 right-0 z-10 h-3 w-3 border-t border-r border-line-strong"
          aria-hidden="true"
        />
        <span
          className="absolute bottom-0 left-0 z-10 h-3 w-3 border-b border-l border-line-strong"
          aria-hidden="true"
        />
        <span
          className="absolute right-0 bottom-0 z-10 h-3 w-3 border-r border-b border-line-strong"
          aria-hidden="true"
        />

        <div
          className="absolute inset-0 z-[1] bg-gradient-to-b from-void/70 via-transparent to-void/80"
          aria-hidden="true"
        />

        <div className="relative z-10 flex h-full flex-col p-4 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <span className="label text-ash">OFFGRID NATION</span>
            <span className="label text-ash">[{event.edition}]</span>
          </div>

          <div className="flex flex-1 flex-col items-center justify-center py-4 sm:py-6">
            <BrandMark
              className="h-auto w-[42%] max-w-[9.5rem] sm:w-[46%]"
              sizes="(max-width: 767px) 170px, 220px"
            />
            <div className="mt-4 h-px w-10 bg-line-strong sm:mt-6" aria-hidden="true" />
            <p className="label mt-4 text-ash sm:mt-6">Edition</p>
            <p className="display-tight mt-1 text-[clamp(3.5rem,10vw,7.5rem)] text-bone">
              {event.edition}
            </p>
            <p className="label mt-2 text-ash">
              {isPlaceholder ? "Transmission TBA" : event.title}
            </p>
          </div>

          <div>
            <div className="mb-3 h-px w-full bg-line sm:mb-4" aria-hidden="true" />
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <span className="label text-ash">Date / {posterDate}</span>
              <span className="label text-ash">Location / {posterLocation}</span>
            </div>
            <div className="mt-4 flex items-end justify-between gap-4 sm:mt-5">
              <div className="poster-barcode h-7 w-2/3 opacity-40" aria-hidden="true" />
              <span className="label text-right text-ash">
                {event.poster ? "Offgrid" : "Placeholder"}
              </span>
            </div>
          </div>
        </div>
      </div>

      <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-2 text-ash">
        <span className="label">Poster / Edition {event.edition}</span>
        <span className="label">
          {event.poster ? "Official artwork" : "Placeholder artwork"}
        </span>
      </figcaption>
    </figure>
  );
}
