# OFFGRID NATION

A black-first, single-page website for an underground electronic music movement. The signature interaction is a single OFFGRID crest that leaves the navbar as you scroll, becomes the hero centrepiece, then returns to the navbar as the EVENTS section arrives.

Built with Next.js App Router, TypeScript, Tailwind CSS v4, GSAP + ScrollTrigger and a small amount of Lucide iconography. No stock photography, fake artists, invented event details or fake ticket availability.

## Run it

Requires Node 20+.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run build
npm run start
```

## What is real and what is a placeholder

The site is honest about the information that was not supplied:

- **Event** — `src/data/events.ts` is a clearly labelled placeholder edition. Date, time, venue, line-up, genres, price and ticket URL are all absent and render as `TBA`, `PLACEHOLDER EDITION` or `ANNOUNCED SOON`. No availability is implied.
- **Artists** — `src/data/artists.ts` is intentionally empty. The site shows a designed “roster forming” state instead of fictional names.
- **Photography** — the About image slots are art-directed “image pending” plates, not stock or AI photos pretending to be a real night.
- **Instagram / Contact** — no handles or email were supplied. The footer shows honest “/ soon” states. Add the real values in `src/data/site.ts` to activate the links.
- **Ticket CTA** — becomes a working `GET YOUR TICKET →` only when `ticketUrl` is configured. Until then the section refuses to fake a button.
- **Domain** — falls back to the reserved `https://offgridnation.example`. Set `NEXT_PUBLIC_SITE_URL` before a production build.
- **Social image** — `public/brand/og.jpg` is a real capture of this hero, not a stock template.

## The supplied logo

The provided tribal-futuristic crest is the source of truth. The untouched master lives at `assets/brand/offgrid-logo-master.png`. The site never redraws, recolours or distorts it; it uses faithful crops with the black background lifted into alpha.

- The navbar uses the crest plus the original OFFGRID / NATION wordmark.
- The scroll journey moves the crest only. The wordmark fades out and returns with it.
- The full lockup is retained for the Organization JSON-LD reference.
- See [`docs/brand-assets.md`](docs/brand-assets.md) for asset details and regeneration.

If the master artwork is ever replaced, update the crop script and rerun:

```bash
npm run brand:prepare
```

## Update the next event

Edit `src/data/events.ts`:

```ts
export const nextEvent: OffgridEvent = {
  status: "announced",
  title: "Your event title",
  dateISO: "2026-12-31",
  doors: "21:00",
  startTime: "22:00",
  venue: "Venue name",
  city: "City",
  artists: [{ name: "Artist name", role: "Live" }],
  genres: ["TECHNO", "PSY"],
  price: "₹1,000",
  ticketUrl: "https://your-ticket-link",
  poster: { src: "/images/poster.jpg", alt: "Poster description" },
  // …
};
```

Everything in that file is rendered by the homepage. The ticket block automatically becomes a real link when `ticketUrl` is set. The poster automatically replaces the designed placeholder when `poster` is set. The `TBA` labels are driven by the values, and `status: "placeholder"` controls the “pending” disclosure.

## Add artists

Add confirmed names to `src/data/artists.ts`. When the array is non-empty, the designed empty state is replaced by the editorial roster rows:

```ts
{
  name: "Artist name",
  genres: ["TECHNO"],
  origin: "Mumbai",
  href: "https://instagram.com/…",
  image: { src: "/images/artists/artist.jpg", alt: "Artist behind the decks" },
}
```

No fictional names are included by default.

## Add event photography

Put real, permission-cleared images in `public/images` and follow [`docs/event-photography.md`](docs/event-photography.md). The About layout supports two plates via `src/data/media.ts`; `alt` is required whenever `src` is present. Event posters and artist portraits are wired through their data files.

## Site details, socials and contact

Edit `src/data/site.ts`:

```ts
instagramUrl: "https://instagram.com/your-handle",
contactEmail: "hello@your-domain.com",
```

Empty values are not links. The footer shows “/ soon” rather than a broken link.

Set the production domain in `.env.local` (and in Vercel):

```bash
NEXT_PUBLIC_SITE_URL=https://www.your-domain.com
```

This drives canonical URLs, Open Graph, Twitter cards, JSON-LD, robots and the sitemap. See `.env.example`.

## Social image

With the site running locally:

```bash
npm run og
```

This navigates the real hero to the point where the crest lands and crops a 1200 × 630 JPEG into `public/brand/og.jpg`. Regenerate it after changing the hero. Set `BASE_URL` if the site is not on port 3000.

## The logo journey

- A single crest element in the fixed navbar stage is the only logo in the motion experience. There is no second hero logo hidden and swapped in.
- GSAP ScrollTrigger pins a 100svh hero for roughly 0.9 viewport heights on desktop and 0.62 on mobile. The crest travels from the navbar slot to the measured hero crest target, holds while the orbital chart resolves, then contracts back into the navbar. The wordmark fades out on departure and back in on return.
- Pin positions are measured from untransformed layout boxes, re-evaluated on refresh, and the timeline is rebuilt through `gsap.matchMedia`. Cleanup reverts the pin, triggers and context.
- With `prefers-reduced-motion: reduce`, the journey, pin and section reveals are skipped. A static crest appears in the hero, the nav logo stays put, and all content is visible immediately.
- Scroll is never locked or hijacked. The pinned hero is the only scroll-based composition.

## Design system

- Tokens live at the top of `src/app/globals.css`: void/ink/bone/ash, violet and violet-light, hairline colours, fluid type scale, nav and logo metrics.
- Display: Syne 700. Body: Archivo 400. Labels and data: Space Mono 400. Fonts are self-hosted with `next/font`, with only the weights actually used downloaded.
- 8px-based rhythm, generous negative space, thin violet lines, edition labels and an editorial type scale.
- Violet is reserved for the crest, orbital accents, focus/hover states and the moments that convert. Everything else is bone, ash and black.
- Motion durations stay in the 200–500ms range for UI transitions; the logo choreography is scroll-driven. Reduced motion is respected at every layer.
- A generated WebP grain texture supplies the film grain without a runtime SVG filter.

## Structure

```text
assets/brand/                 untouched master logo (not served)
public/brand/                 derived brand crops, OG image, grain
public/images/                real event photography goes here
src/app/                      App Router layout, metadata, page, 404, robots, sitemap
src/components/
  brand/                      logo images and lockup
  layout/                     navbar, mobile menu, footer
  motion/                     LogoJourney, SectionReveals
  sections/                   Hero, NextEvent, Sound, About, Artists, FinalCta
  ui/                         ButtonLink, SectionLabel, OrbitGlyph, MediaPlate, TicketAction
src/data/                     site, events, artists, sound, media
src/lib/                      small utilities
scripts/                      brand prep, OG capture, and QA scripts
```

## Quality checks

Run these before shipping:

```bash
npm run typecheck
npm run lint
npm run build
npm run format:check
```

Browser QA needs Chromium once:

```bash
npx playwright install chromium
```

With a dev or production server running:

```bash
npm run qa:a11y           # axe-core, WCAG A/AA/2.2 AA desktop, tablet, mobile, open menu
npm run qa:interactions   # menu focus trap, Escape, anchor navigation, end of logo journey, reduced motion
npm run qa:shots          # screenshots to /qa (gitignored)
```

The delivered build was checked at 1440, 1280, 1024, 980, 768, 390, 375 and 320 px wide. The final local Lighthouse run against the production build reported:

- Performance **97** (an earlier run on a quieter machine scored 99)
- Accessibility **100**
- Best practices **100**
- SEO **100**
- LCP 2.4s, CLS 0, TBT 80ms

Axe reported no WCAG A/AA violations at desktop, tablet, mobile, or with the mobile menu open.

## Deployment

The project is set up for Vercel or any Node host:

1. Set `NEXT_PUBLIC_SITE_URL` to the production URL in the host environment before building.
2. Run `npm run build` and launch with `npm run start` (or let Vercel build/deploy).
3. Preview deployments inherit the environment; set the production URL only for the production environment so previews do not canonicalise to production.
4. Security headers (CSP, HSTS, referrer policy, frame protection, permissions policy) are configured in `next.config.ts`.
5. The social image is a static file. After changing the hero, regenerate `public/brand/og.jpg` and commit it.

## Notes and intentional decisions

- The nav is edge-aligned rather than a contained pill, keeping the brand mark and the page gutters aligned.
- The Tickets nav item is a compact outlined control with a violet status dot; all other nav items are quiet text.
- The event poster is a real designed object in the page, not a generic card grid. With no poster asset it renders as a clearly marked placeholder composition; adding `poster` swaps in the official artwork.
- The mobile menu is a full-screen dialog with a focus trap, Escape handling, body scroll lock and focus restoration. Menu links move focus to the destination heading.
- The About image plates are intentionally empty until real event photography exists. This is not an unfinished state; it is labelled and designed to be filled.
- The roster's oversized “TBA” is decorative and hidden from assistive technology; the meaning is stated in adjacent copy and in a screen-reader-only line.
- There is no fake audio player or fake playback UI in the Sound section. Genres are a typographic index with a restrained hover light.

## License / ownership

The OFFGRID NATION name, crest and supplied artwork belong to the client. The site code is part of this project. No third-party stock imagery is included.
