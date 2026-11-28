# Event photography

> These notes live in `/docs` rather than `/public` so they are not served as a page on the site.

This folder is the home for real OFFGRID NATION event photographs. The current site deliberately shows art-directed “image pending” plates instead of stock, AI or borrowed nightlife imagery.

## Guidelines

- Only your own event photography, with permission from the people in frame.
- Dark, high-contrast images lit by the room work best. Violet/black grading is welcome.
- Export at least 2000 px on the long edge as JPEG or WebP. Keep files reasonably compressed.
- Add real, descriptive alt text — who/what/where, not keyword stuffing.

## Wire a photograph into the site

### About plates

1. Add the file here, e.g. `public/images/offgrid-edition-001-room.jpg`.
2. Edit `src/data/media.ts` and add `src` + `alt` to a plate. The About layout supports two plates; keep the pair intentional.

```ts
{
  plate: "01",
  caption: "Edition 001 / the room before the first kick.",
  src: "/images/offgrid-edition-001-room.jpg",
  alt: "Crowd silhouetted in violet light on an Offgrid dancefloor",
}
```

The plate will render the photo, keep the caption and accessibility labels, and drop the pending watermark.

### Event poster

Add the poster to `public/images` and set it in `src/data/events.ts`:

```ts
poster: {
  src: "/images/edition-001-poster.jpg",
  alt: "Offgrid Nation Edition 001 event poster",
},
```

### Artist portraits

Use the optional `image` on an entry in `src/data/artists.ts`:

```ts
image: { src: "/images/artists/name.jpg", alt: "Artist Name behind the decks" },
```

### Instagram preview posts

Selected real posts live in `src/data/instagram.ts`. Add the image under `public/images/instagram/`, set its required `alt`, and link to the real post URL. See [`instagram.md`](instagram.md).

Never replace the placeholders with invented photography or fake event documentation.
