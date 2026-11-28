"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { BrandMark, BrandWordmark } from "@/components/brand/Logo";
import { InstagramGlyph } from "@/components/ui/InstagramGlyph";
import { hasInstagramProfile, instagramHref, siteConfig } from "@/data/site";

type MobileMenuProps = {
  open: boolean;
  onClose: () => void;
};

type MenuLink = {
  label: string;
  href: string;
  external?: boolean;
  ticket?: boolean;
  instagram?: boolean;
};

function getMenuLinks(pathname: string): MenuLink[] {
  const sectionHref = (href: string) => (pathname === "/" ? href : `/${href}`);

  return [
    ...siteConfig.navLinks.map((link) => ({
      ...link,
      href: sectionHref(link.href),
    })),
    {
      label: "Instagram",
      href: hasInstagramProfile ? instagramHref : sectionHref("#instagram"),
      external: hasInstagramProfile,
      instagram: true,
    },
    { label: "Tickets", href: siteConfig.ticketHref, ticket: true },
  ];
}

function focusDestination(href: string) {
  if (!href.startsWith("#")) return;

  window.setTimeout(() => {
    const target = document.getElementById(href.slice(1));
    if (!target) return;

    const focusTarget = target.querySelector<HTMLElement>("h1, h2, h3") ?? target;
    focusTarget.tabIndex = -1;
    focusTarget.focus({ preventScroll: true });
  }, 450);
}

export function MobileMenu({ open, onClose }: MobileMenuProps) {
  const pathname = usePathname();
  const menuLinks = getMenuLinks(pathname);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const panel = panelRef.current;
    if (!panel) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const getFocusable = () =>
      Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null);

    const focusTimer = window.setTimeout(() => getFocusable()[0]?.focus(), 0);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab") return;

      const focusable = getFocusable();
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      id="site-menu"
      className="fixed inset-0 z-[80] flex flex-col overflow-y-auto overscroll-contain bg-void"
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
    >
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute top-[18%] -right-[30%] h-[34rem] w-[34rem] rounded-full bg-violet/10 blur-[120px]" />
        <div className="absolute bottom-0 left-0 h-px w-full bg-line" />
      </div>

      <div
        ref={panelRef}
        data-menu-panel
        className="relative z-10 flex min-h-full flex-col"
      >
        <div className="flex h-[var(--nav-h)] shrink-0 items-center justify-between px-[var(--page-x)]">
          <span className="flex items-center gap-2.5">
            <BrandMark className="logo-stage__mark" sizes="120px" />
            <BrandWordmark className="logo-stage__word" sizes="120px" />
          </span>
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-11 items-center gap-2 font-mono text-label tracking-[0.18em] text-bone uppercase transition-colors hover:text-violet-light"
          >
            <span>Close</span>
            <X size={17} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <nav
          aria-label="Mobile"
          className="flex flex-1 flex-col justify-center px-[var(--page-x)] py-10"
        >
          <p className="label mb-6 text-ash">INDEX / 005</p>
          <ul>
            {menuLinks.map((link, index) => {
              const isTicket = Boolean(link.ticket);

              return (
                <li key={link.href} className="border-t border-line last:border-b">
                  <a
                    href={link.href}
                    {...(link.external
                      ? { target: "_blank", rel: "me noopener noreferrer" }
                      : {})}
                    onClick={() => {
                      onClose();
                      if (!link.external) focusDestination(link.href);
                    }}
                    className="group flex min-h-16 items-center justify-between gap-6 py-4"
                  >
                    <span className="display flex items-center gap-3 text-[clamp(2rem,8vw,3rem)] text-bone transition-colors group-hover:text-violet-light">
                      {link.instagram ? <InstagramGlyph size={22} /> : null}
                      {link.label}
                      {link.external ? (
                        <span className="sr-only"> (opens in a new tab)</span>
                      ) : null}
                    </span>
                    <span className="flex items-center gap-4">
                      {isTicket ? (
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-violet"
                          aria-hidden="true"
                        />
                      ) : null}
                      <span className="label text-ash">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="px-[var(--page-x)] pb-10">
          <div className="flex flex-col gap-4 border-t border-line pt-6 text-ash">
            <p className="label">{siteConfig.editionLabel}</p>
            <p className="label text-ash">FIND US OUTSIDE THE ORDINARY.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
