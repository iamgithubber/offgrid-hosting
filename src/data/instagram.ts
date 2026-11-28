/**
 * Curated Instagram preview.
 *
 * Add only real, manually selected posts here. No metrics, follower counts
 * or invented engagement are displayed. When this array is empty, the
 * section renders clearly labelled "awaiting signal" slots.
 *
 * Each post:
 * {
 *   image: { src: "/images/instagram/post-01.jpg", alt: "Crowd in violet light" },
 *   href: "https://www.instagram.com/p/…",
 *   caption: "Optional short caption",
 * }
 *
 * A future API integration can map its response into this same shape without
 * changing the section layout.
 */
export type InstagramPost = {
  image: { src: string; alt: string };
  href: string;
  caption?: string;
};

export const instagramPosts: InstagramPost[] = [];

/** The curated grid remains a six-cell preview. */
export const instagramPreviewSlots = 6;
