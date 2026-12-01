/**
 * Single source of truth for site-wide brand details.
 *
 * Social profiles and contact addresses are real values supplied by the
 * client. Nav, mobile menu, footer, Instagram section, Artists prompt,
 * NextEvent signal and Organization JSON-LD all read from this object.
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
    handle: "offgrid.nation",
    url: "https://www.instagram.com/offgrid.nation/",
  },
  x: {
    handle: "OffgridNation01",
    url: "https://x.com/OffgridNation01",
  },
  discord: {
    url: "https://discord.gg/kxRShvuSGR",
  },
  /** Primary address for structured data and fallback links. */
  contactEmail: "anubhav.bali@cinistine.com",
  /** Both supplied contact addresses are shown as mailto links in the footer. */
  contactEmails: ["anubhav.bali@cinistine.com", "raghav.sharma@cinistine.com"],
  navLinks: [
    { label: "Events", href: "#events" },
    { label: "About", href: "#about" },
    { label: "Artists", href: "#artists" },
  ],
  ticketHref: "/tickets",
  /** Shown in the mobile menu. */
  editionLabel: "EDITION 001 / AWAITING SIGNAL",
} as const;

export type NavLink = (typeof siteConfig.navLinks)[number];

export const socialLinks = [
  {
    key: "instagram",
    label: "Instagram",
    handle: `@${siteConfig.instagram.handle}`,
    href: siteConfig.instagram.url,
  },
  {
    key: "x",
    label: "X",
    handle: `@${siteConfig.x.handle}`,
    href: siteConfig.x.url,
  },
  {
    key: "discord",
    label: "Discord",
    handle: "Join the server",
    href: siteConfig.discord.url,
  },
] as const;

export type SocialKey = (typeof socialLinks)[number]["key"];

export const instagramHref = siteConfig.instagram.url || "#instagram";
export const hasInstagramProfile = Boolean(siteConfig.instagram.url);
