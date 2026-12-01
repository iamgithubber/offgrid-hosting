import Link from "next/link";
import { BrandMark, BrandWordmark } from "@/components/brand/Logo";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { siteConfig } from "@/data/site";

export function Footer() {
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
              href="/tickets"
              className="label inline-flex min-h-11 items-center text-ash transition-colors hover:text-bone"
            >
              Tickets
            </Link>
            <Link
              href="/?intro=1"
              className="label inline-flex min-h-11 items-center text-ash transition-colors hover:text-bone"
            >
              Watch the film
            </Link>
          </nav>
        </div>

        <div className="mt-10 grid gap-10 border-t border-line pt-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="label text-ash">Follow</p>
            <SocialLinks stacked showHandles className="mt-3" itemClassName="gap-3" />
          </div>

          <div className="md:col-span-4">
            <p className="label text-ash">Contact</p>
            <ul className="mt-3 space-y-0.5">
              {siteConfig.contactEmails.map((email) => (
                <li key={email}>
                  <a
                    href={`mailto:${email}`}
                    aria-label={`Email ${email}`}
                    className="inline-flex min-h-11 items-center font-mono text-xs tracking-[0.02em] break-all text-ash transition-colors hover:text-bone"
                  >
                    {email}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="label text-ash">Transmission</p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-ash">
              {siteConfig.editionLabel}
            </p>
            <Link
              href="/tickets"
              className="label mt-2 inline-flex min-h-11 items-center gap-2 text-bone transition-colors hover:text-violet-light"
            >
              Ticket page <span aria-hidden="true">↗</span>
            </Link>
          </div>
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
