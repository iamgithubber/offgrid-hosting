# Instagram handoff

> This note lives in `/docs` so it is not served as a page. Only real, manually selected posts belong on the site.

## One central account

The handle and profile URL live in one place:

`src/data/site.ts`

```ts
instagram: {
  handle: "your-handle",
  url: "https://www.instagram.com/your-handle",
},
```

That object is consumed by the desktop nav icon, the mobile menu entry, the footer, the Artists prompt, the Organization JSON-LD `sameAs`, and the `#instagram` section.

### When the profile is not configured

- The desktop icon anchors to `#instagram` rather than opening a dead profile.
- The footer shows `Instagram / soon`.
- The section shows `PROFILE / AWAITING SIGNAL`.
- The CTA is rendered as a labelled `PROFILE LINK PENDING` state, not a button and not a broken link.

### When the profile is configured

- The nav icon, mobile menu entry, footer and Artists prompt open the real profile in a new tab.
- The section shows `@handle`.
- The CTA becomes a real external link with the requested `FOLLOW THE FREQUENCY ↗` label.
- JSON-LD gains the `sameAs` entry.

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
