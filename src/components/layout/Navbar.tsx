"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Menu } from "lucide-react";
import { BrandMark, BrandWordmark } from "@/components/brand/Logo";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { InstagramGlyph } from "@/components/ui/InstagramGlyph";
import { hasInstagramProfile, instagramHref, siteConfig } from "@/data/site";
import { cn } from "@/lib/cn";

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const sectionHref = (href: string) => (pathname === "/" ? href : `/${href}`);
  const instagramPath = hasInstagramProfile ? instagramHref : sectionHref("#instagram");

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        setScrolled(window.scrollY > 24);
      });
    };

    update();
    window.addEventListener("scroll", update, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
    };
  }, []);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => {
      if (desktop.matches) setMenuOpen(false);
    };

    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50">
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 border-b transition-[background-color,border-color,backdrop-filter] duration-300",
            scrolled || menuOpen
              ? "border-line bg-void/75 backdrop-blur-xl"
              : "border-transparent bg-transparent",
          )}
        />

        <div className="relative flex h-[var(--nav-h)] items-center justify-between px-[var(--page-x)]">
          <Link
            href="/"
            className="nav-brand relative z-10"
            aria-label={`${siteConfig.name} — home`}
          >
            <span className="sr-only">{siteConfig.name} home</span>
          </Link>

          <nav
            aria-label="Primary"
            className="relative z-10 hidden items-center gap-8 lg:flex"
          >
            {siteConfig.navLinks.map((link) => (
              <a
                key={link.href}
                href={sectionHref(link.href)}
                className="nav-link label relative inline-flex min-h-11 items-center text-ash transition-colors duration-300 after:absolute after:inset-x-0 after:bottom-2 after:h-px after:origin-left after:scale-x-0 after:bg-violet after:transition-transform after:duration-300 hover:text-bone hover:after:scale-x-100"
              >
                {link.label}
              </a>
            ))}

            <a
              href={instagramPath}
              {...(hasInstagramProfile
                ? { target: "_blank", rel: "me noopener noreferrer" }
                : {})}
              aria-label={
                hasInstagramProfile
                  ? "OFFGRID NATION on Instagram (opens in a new tab)"
                  : "Instagram — view the transmission section"
              }
              className="inline-flex min-h-11 min-w-11 items-center justify-center text-ash transition-colors duration-300 hover:text-violet-light"
            >
              <InstagramGlyph size={16} />
            </a>

            <a
              href={siteConfig.ticketHref}
              className="label group inline-flex min-h-11 items-center gap-2.5 text-bone transition-colors duration-300 hover:text-violet-light"
            >
              <span
                className="h-1 w-1 rounded-full bg-violet transition-transform duration-300 group-hover:scale-150"
                aria-hidden="true"
              />
              Tickets
            </a>
          </nav>

          <div className="relative z-10 flex items-center gap-2 lg:hidden">
            <button
              id="menu-trigger"
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              className="flex min-h-11 items-center gap-2 px-2 font-mono text-label tracking-[0.16em] text-ash uppercase transition-colors hover:text-bone"
            >
              <Menu size={17} strokeWidth={1.5} aria-hidden="true" />
              <span>Menu</span>
            </button>
            <a
              href={siteConfig.ticketHref}
              className="label inline-flex min-h-11 items-center gap-2 text-bone transition-colors hover:text-violet-light"
            >
              <span className="h-1 w-1 rounded-full bg-violet" aria-hidden="true" />
              Tickets
            </a>
          </div>
        </div>

        {/* The fixed nav lockup. The film hands off to a separate permanent
            full lockup at the centre of the hero. */}
        <div className="logo-stage" data-logo-stage aria-hidden="true">
          <BrandMark id="logo-mark" className="logo-stage__mark" priority sizes="48px" />
          <BrandWordmark id="logo-wordmark" className="logo-stage__word" sizes="160px" />
        </div>
      </header>

      <MobileMenu open={menuOpen} onClose={closeMenu} />
    </>
  );
}
