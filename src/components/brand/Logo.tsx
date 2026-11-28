import Image from "next/image";

type BrandImageProps = {
  className?: string;
  id?: string;
  priority?: boolean;
  sizes?: string;
};

/**
 * Faithful crop of the supplied OFFGRID NATION crest. The master artwork is
 * never redrawn or distorted; only its black background is lifted into alpha
 * so the mark can travel over gradients and imagery without a black box.
 */
export function BrandMark({
  className,
  id,
  priority = false,
  sizes = "(max-width: 767px) 220px, 360px",
}: BrandImageProps) {
  return (
    <Image
      id={id}
      src="/brand/offgrid-mark.png"
      alt=""
      aria-hidden="true"
      width={688}
      height={577}
      priority={priority}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding={priority ? "sync" : "async"}
      sizes={sizes}
      draggable={false}
      className={className}
    />
  );
}

/** The wordmark portion of the supplied lockup, cropped without retouching. */
export function BrandWordmark({
  className,
  id,
  priority = false,
  sizes = "140px",
}: BrandImageProps) {
  return (
    <Image
      id={id}
      src="/brand/offgrid-wordmark.png"
      alt=""
      aria-hidden="true"
      width={1101}
      height={395}
      priority={priority}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding={priority ? "sync" : "async"}
      sizes={sizes}
      draggable={false}
      className={className}
    />
  );
}

/** Full transparent lockup used by the cinematic handoff and hero focal point. */
export function BrandFullLogo({ className, id, priority = false }: BrandImageProps) {
  return (
    <>
      {priority ? (
        <>
          <link
            rel="preload"
            as="image"
            href="/brand/offgrid-logo-hero-384.webp"
            media="(max-width: 767px)"
            type="image/webp"
            fetchPriority="high"
          />
          <link
            rel="preload"
            as="image"
            href="/brand/offgrid-logo-hero-768.webp"
            media="(min-width: 768px)"
            type="image/webp"
            fetchPriority="high"
          />
        </>
      ) : null}
      <picture>
        <source
          media="(max-width: 767px)"
          srcSet="/brand/offgrid-logo-hero-384.webp"
          type="image/webp"
        />
        <img
          id={id}
          src="/brand/offgrid-logo-hero-768.webp"
          alt=""
          aria-hidden="true"
          width={1109}
          height={950}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding={priority ? "sync" : "async"}
          draggable={false}
          className={className}
        />
      </picture>
    </>
  );
}

/** Compact lockup used in the menu and footer. */
export function BrandLockup({
  className,
  markClassName,
  wordClassName,
}: {
  className?: string;
  markClassName?: string;
  wordClassName?: string;
}) {
  return (
    <span className={className} aria-hidden="true">
      <BrandMark className={markClassName ?? "logo-stage__mark"} sizes="160px" />
      <BrandWordmark className={wordClassName ?? "logo-stage__word"} sizes="140px" />
    </span>
  );
}
