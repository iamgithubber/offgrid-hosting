# Social profiles and contact

> This note lives in `/docs` so it is not served as a page. Only real, manually selected Instagram posts belong on the site.

## Official profiles

All profiles and contact addresses are configured in one place:

`src/data/site.ts`

```ts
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
contactEmails: [
  "anubhav.bali@cinistine.com",
  "raghav.sharma@cinistine.com",
],
```

`socialLinks` is derived from those profile values and consumed by the desktop nav icons, the mobile menu entries, the footer Follow block, the Organization JSON-LD `sameAs`, and — for Instagram — the Artists prompt, event edition signal and `#instagram` section.

## Contact

Both `contactEmails` values render as `mailto:` links in the footer on every page. The primary `contactEmail` is included in Organization JSON-LD, and each address is exposed as a `ContactPoint`.

## Instagram maintenance states

The live profile is currently configured:

- The nav, mobile menu, footer and Artists prompt open `https://www.instagram.com/offgrid.nation/` in a new tab.
- The section shows `@offgrid.nation`.
- The CTA is a real external link with the `FOLLOW THE FREQUENCY ↗` label.
- JSON-LD gains the Instagram `sameAs` entry.

If the profile URL is ever cleared:

- The section shows `PROFILE / AWAITING SIGNAL`.
- The CTA becomes a labelled `PROFILE LINK PENDING` state instead of a broken link.

## The six-cell preview

Posts are selected manually in `src/data/instagram.ts`:

```ts
export type InstagramPost = {
  image: { src: string; alt: string };
  href: string;
  caption?: string;
};

export const instagramPosts: InstagramPost[] = [];
```

- The grid always reserves six cells.
- With an empty array, six clearly labelled `AWAITING SIGNAL / SELECTED POST` plates render. These are not images, posts, metrics or invented content.
- With real entries, each cell is an external post link with the selected image and a required alt description.
- No follower counts, likes, comments, engagement labels or fake captions are displayed.
- The caption is optional and should only be copied from the real post.

## Image guidelines

- Use only permission-cleared, real OFFGRID NATION posts.
- Square or portrait crops work best; the grid uses a square crop.
- Export at 1080 px or larger on the long edge as JPEG or WebP.
- Put files under `public/images/instagram/`.
- Write specific alt text for the image itself, not keyword stuffing.
- Never substitute stock nightlife images, AI documentation or borrowed posts.

## Future API integration

The section only depends on the `InstagramPost[]` shape. A future feed can map its API response into that shape and pass it to the same grid; no layout change is needed.

```ts
function mapApiPost(raw: ApiPost): InstagramPost {
  return {
    image: { src: raw.media_url, alt: raw.alt_text },
    href: raw.permalink,
    caption: raw.caption?.slice(0, 120),
  };
}
```

If a live integration is added, keep the current rules: no invented metrics, no inferred captions, and a usable pending state when the API is unavailable.
