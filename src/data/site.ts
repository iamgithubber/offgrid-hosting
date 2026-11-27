/**
 * Single source of truth for site-wide brand details.
 *
 * The Instagram URL and contact email were not supplied, so they are left
 * empty. They render as quiet "soon" states until filled in. Add the real
 * values below and they become live links automatically.
 */
export const siteConfig = {
  name: "OFFGRID NATION",
  shortName: "OFFGRID",
  tagline: "Underground music. Unfiltered people. Nights outside the ordinary.",
  description:
    "OFFGRID NATION is an underground electronic music movement. Techno, psy, house and experimental sound for nights outside the ordinary.",
  /** Replace with the live domain before launch. `.example` is a reserved placeholder. */
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://offgridnation.example",
  instagramUrl: "" as string,
  contactEmail: "" as string,
  navLinks: [
    { label: "Events", href: "#events" },
    { label: "About", href: "#about" },
    { label: "Artists", href: "#artists" },
  ],
  ticketHref: "#tickets",
  /** Shown in the mobile menu. */
  editionLabel: "EDITION 001 / PLACEHOLDER",
} as const;

export type NavLink = (typeof siteConfig.navLinks)[number];
