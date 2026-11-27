import Image from "next/image";
import { cn } from "@/lib/cn";

// `plate` supplies the technical grid texture for placeholder slots only;
// real photography keeps its own surface, with a restrained gradient for
// label legibility at the top and bottom edges.

type MediaPlateProps = {
  plate: string;
  caption: string;
  src?: string;
  alt?: string;
  aspectClassName?: string;
  className?: string;
  sizes?: string;
};

export function MediaPlate({
  plate,
  caption,
  src,
  alt,
  aspectClassName = "aspect-[4/5]",
  className,
  sizes = "(max-width: 1023px) 100vw, 50vw",
}: MediaPlateProps) {
  return (
    <figure className={cn("group", className)} data-reveal>
      <div
        className={cn(
          "relative w-full overflow-hidden bg-ink",
          !src && "plate",
          aspectClassName,
        )}
      >
        {src ? (
          <Image
            src={src}
            alt={alt ?? ""}
            fill
            sizes={sizes}
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.015]"
          />
        ) : (
          <>
            <div
              className="plate-bloom pointer-events-none absolute inset-0"
              aria-hidden="true"
            />
            <div
              className="violet-veil pointer-events-none absolute -bottom-1/4 left-0 h-[80%] w-[90%] opacity-50"
              aria-hidden="true"
            />
            <svg
              viewBox="0 0 600 600"
              fill="none"
              className="pointer-events-none absolute top-1/2 left-1/2 h-[105%] w-[105%] -translate-x-1/2 -translate-y-1/2 text-bone"
              aria-hidden="true"
            >
              <circle
                cx="300"
                cy="300"
                r="260"
                stroke="currentColor"
                strokeOpacity="0.1"
              />
              <ellipse
                cx="300"
                cy="300"
                rx="286"
                ry="102"
                transform="rotate(-24 300 300)"
                stroke="var(--color-violet)"
                strokeOpacity="0.22"
              />
              <path
                d="M300 40v26M300 534v26M40 300h26M534 300h26"
                stroke="currentColor"
                strokeOpacity="0.28"
              />
            </svg>
            <div className="absolute inset-0 z-[3] flex flex-col items-center justify-center gap-3">
              <span className="h-10 w-px bg-line-strong" aria-hidden="true" />
              <span className="label text-ash">Image pending</span>
              <span className="label text-ash">Archive / {plate}</span>
            </div>
          </>
        )}

        <div
          className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-void/70 via-transparent to-void/60"
          aria-hidden="true"
        />

        <span className="label absolute top-4 left-4 z-10 text-ash">Plate {plate}</span>
        <span className="label absolute right-4 bottom-4 z-10 text-ash">
          {src ? "Offgrid / Archive" : "Photo / Pending"}
        </span>

        <span
          className="absolute top-0 left-0 z-10 h-3 w-3 border-t border-l border-line-strong"
          aria-hidden="true"
        />
        <span
          className="absolute right-0 bottom-0 z-10 h-3 w-3 border-r border-b border-line-strong"
          aria-hidden="true"
        />
      </div>

      <figcaption className="mt-4 flex flex-wrap items-baseline justify-between gap-2 text-ash">
        <span className="label">
          {plate} — {caption}
        </span>
        {!src ? <span className="label text-ash">Placeholder</span> : null}
      </figcaption>
    </figure>
  );
}
