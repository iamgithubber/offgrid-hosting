/**
 * Single source of truth for site-wide brand details.
 *
 * Instagram handle and URL are deliberately empty because the official
 * account details were not supplied. Set them here once and every nav/footer/
 * section entry becomes a live link; until then the UI shows an honest
 * "profile pending" state instead of inventing an account or a dead link.
 */
export const siteConfig = {
  name: "OFFGRID NATION",
  shortName: "OFFGRID",
  tagline: "Underground music. Unfiltered people. Nights outside the ordinary.",
  description:
    "OFFGRID NATION is an underground electronic music movement. Techno, psy, house and experimental sound for nights outside the ordinary.",
  /** Replace with the live domain before launch. `.example` is a reserved placeholder. */
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://offgridnation.example",
  instagram: {
    /** e.g. "offgridnation" — displayed as @offgridnation. */
    handle: "",
    /** e.g. "https://www.instagram.com/offgridnation" */
    url: "",
  },
  contactEmail: "",
  navLinks: [
    { label: "Events", href: "#events" },
    { label: "About", href: "#about" },
    { label: "Artists", href: "#artists" },
  ],
  ticketHref: "#tickets",
  /** Shown in the mobile menu. */
  editionLabel: "EDITION 001 / AWAITING SIGNAL",
} as const;

export type NavLink = (typeof siteConfig.navLinks)[number];

export const instagramHref = siteConfig.instagram.url || "#instagram";
export const hasInstagramProfile = Boolean(siteConfig.instagram.url);
