/**
 * Artist roster.
 *
 * Intentionally empty: no fictional artist names are presented as real.
 * Add confirmed artists like this and the artists section will switch from
 * its "roster forming" state to the full editorial layout:
 *
 * {
 *   name: "ARTIST NAME",
 *   genres: ["TECHNO"],
 *   origin: "MUMBAI",
 *   href: "https://instagram.com/…",
 *   image: { src: "/images/artists/artist-name.jpg", alt: "Artist Name behind the decks" },
 * }
 */
export type Artist = {
  name: string;
  genres: string[];
  origin?: string;
  href?: string;
  image?: { src: string; alt: string };
};

export const artists: Artist[] = [];
