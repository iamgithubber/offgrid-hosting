import Link from "next/link";
import { BrandMark, BrandWordmark } from "@/components/brand/Logo";
import { hasInstagramProfile, instagramHref, siteConfig } from "@/data/site";

export function Footer() {
  const hasContact = Boolean(siteConfig.contactEmail);

  return (
    <footer className="relative border-t border-line">
      <div className="shell py-12 md:py-16">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="sr-only">{siteConfig.name}</span>
              <BrandMark className="h-6 w-auto" sizes="80px" />
              <BrandWordmark className="h-7 w-auto md:h-8" sizes="120px" />
            </div>
            <p className="label mt-5 text-ash">FIND US OUTSIDE THE ORDINARY.</p>
          </div>

          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center gap-x-8 gap-y-1"
          >
            <Link
              href="/#events"
              className="label inline-flex min-h-11 items-center text-ash transition-colors hover:text-bone"
            >
              Events
            </Link>
            <Link
              href="/?intro=1"
              className="label inline-flex min-h-11 items-center text-ash transition-colors hover:text-bone"
            >
              Watch the film
            </Link>

            {hasInstagramProfile ? (
              <a
                href={instagramHref}
                target="_blank"
                rel="me noopener noreferrer"
                className="label inline-flex min-h-11 items-center text-ash transition-colors hover:text-bone"
              >
                Instagram ↗
              </a>
            ) : (
              <span className="label inline-flex min-h-11 items-center text-ash">
                Instagram <span className="ml-2 text-ash">/ soon</span>
              </span>
            )}

            {hasContact ? (
              <a
                href={`mailto:${siteConfig.contactEmail}`}
                className="label inline-flex min-h-11 items-center text-ash transition-colors hover:text-bone"
              >
                Contact
              </a>
            ) : (
              <span className="label inline-flex min-h-11 items-center text-ash">
                Contact <span className="ml-2 text-ash">/ soon</span>
              </span>
            )}
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 md:flex-row md:items-center md:justify-between">
          <p className="label text-ash">© OFFGRID NATION</p>
          <p className="label flex items-center gap-2 text-ash">
            <span className="h-1 w-1 rounded-full bg-violet" aria-hidden="true" />
            UNDERGROUND FREQUENCY / 001
          </p>
        </div>
      </div>
    </footer>
  );
}
