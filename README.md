# OFFGRID NATION

A black-first, single-page website for an underground electronic music movement. The signature interaction is a single OFFGRID crest that leaves the navbar as you scroll, becomes the hero centrepiece, then returns to the navbar as the EVENTS section arrives. From there, a persistent living signal carries the same crest through Event, Sound, People / Archive, Artists and Instagram in the page gutter, before converging into the final emblem.

Built with Next.js App Router, TypeScript, Tailwind CSS v4, GSAP + ScrollTrigger and a small amount of Lucide iconography. The Instagram glyph is a local thin-line SVG because the installed Lucide major no longer ships brand marks. No stock photography, fake artists, invented event details or fake ticket availability.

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

- **Event** — `src/data/events.ts` is one central event object. Edition 001 is unannounced: the date reads `AWAITING SIGNAL`, the venue reads `LOCATION REVEAL PENDING`, the line-up reads `SIGNALS INCOMING` and entry reads `ENTRY OPENS SOON`. No date, room, artist, genre, price or availability is invented. Adding real values removes the corresponding state automatically.
- **Countdown** — renders only when `startsAt` contains a confirmed ISO date-time. It is never shown against an unconfirmed date.
- **Artists** — `src/data/artists.ts` is intentionally empty. The site shows a designed “roster forming” state instead of fictional names.
- **Photography** — the About image slots are art-directed “image pending” plates, not stock or AI photos pretending to be a real night.
- **Instagram** — the nav, mobile menu, footer, Artists prompt, JSON-LD and the new `#instagram` section all read from `siteConfig.instagram`. No handle was supplied, so the UI shows `PROFILE / AWAITING SIGNAL`; the nav icon points to the section rather than a dead profile. The six-cell preview is driven by `src/data/instagram.ts` and shows editable pending slots until real posts are added. No follower counts, engagement or invented posts are rendered.
- **Contact** — no email was supplied. The footer shows an honest `/ soon` state.
- **Ticket CTA** — becomes a working `GET YOUR TICKET →` only when `ticketStatus: "on-sale"` and a real `ticketUrl` are both configured. Every other status refuses to render a dead checkout link.
- **Domain** — falls back to the reserved `https://offgridnation.example`. Set `NEXT_PUBLIC_SITE_URL` before a production build.
- **Social image** — `public/brand/og.jpg` is a real capture of this hero, not a stock template.

## The supplied logo

The provided tribal-futuristic crest is the source of truth. The untouched master lives at `assets/brand/offgrid-logo-master.png`. The site never redraws, recolours or distorts it; it uses faithful crops with the black background lifted into alpha.

- The navbar uses the crest plus the original OFFGRID / NATION wordmark.
- The scroll journey moves the crest only. The wordmark fades out and returns with it.
- The living signal reuses the same crest asset. Only its orbit geometry is new SVG; no second logo, redraw or recolour has been introduced.
- The full lockup is retained for the Organization JSON-LD reference.
- See [`docs/brand-assets.md`](docs/brand-assets.md) for asset details and regeneration.

If the master artwork is ever replaced, update the crop script and rerun:

```bash
npm run brand:prepare
```

## Update the next event

Edit `src/data/events.ts`. Edition 001 begins with every unconfirmed field missing; fill only what is real and the page updates itself.

```ts
export const nextEvent: OffgridEvent = {
  id: "edition-001",
  edition: "001",
  title: "Edition 001",
  subtitle: "The next transmission is being tuned.",
  announcementStatus: "announced", // "pending" keeps the awaiting indicator

  // Full ISO 8601 date-time with an offset. Required for the countdown.
  startsAt: "2026-12-31T22:00:00+05:30",
  timeZone: "Asia/Kolkata",
  doors: "21:00",

  venue: "Venue name",
  city: "Mumbai",
  country: "India",
  address: "Street address",

  artists: [{ name: "Confirmed artist", role: "Live" }],
  genres: ["TECHNO", "PSY"],
  price: "₹1,000",

  ticketStatus: "on-sale", // on-sale | sold-out | closed | unannounced
  ticketUrl: "https://your-real-ticket-link",

  instagramUrl: "https://www.instagram.com/p/…", // optional edition-specific link
  poster: { src: "/images/poster.jpg", alt: "Poster description" },
  // …
};
```

| Missing value                      | State rendered                                                          |
| ---------------------------------- | ----------------------------------------------------------------------- |
| `startsAt`                         | `AWAITING SIGNAL` for date and time                                     |
| `venue` / city / country / address | `LOCATION REVEAL PENDING`                                               |
| empty `artists`                    | `SIGNALS INCOMING`                                                      |
| empty `genres`                     | `FREQUENCY TBA`                                                         |
| no actionable ticket URL           | `ENTRY OPENS SOON` (or `SOLD OUT` / `ENTRY CLOSED` from `ticketStatus`) |

- The countdown only mounts when `startsAt` is valid. The date and time are displayed in `timeZone`.
- The date row receives its own reveal animation when a confirmed date is configured.
- A ticket link is rendered only when `ticketStatus` is `"on-sale"` **and** `ticketUrl` is a real URL. The other statuses show an announcement state, never a dead checkout link.
- The poster replaces the designed placeholder when `poster` is set.
- The edition Instagram link falls back to the central `siteConfig.instagram.url` when the event-specific URL is absent.
- `announcementStatus` drives the animated transmission indicator and the confirmation language.

The same helpers power the Next Frequency block, the poster and the ticket panel, so the page cannot show a confirmed value in one place and an unannounced state in another.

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

## Instagram

The official account is configured in exactly one place, `src/data/site.ts`:

```ts
instagram: {
  handle: "your-handle",
  url: "https://www.instagram.com/your-handle",
},
```

That single object feeds:

- the quiet icon in the desktop nav and the Instagram entry in the mobile menu
- the footer social link
- the Artists “Follow line-up drops” prompt
- the Organization JSON-LD `sameAs`
- the dedicated `#instagram` section and its CTA

Until both values are supplied, the site does not invent an account. The nav icon anchors to `#instagram`, the footer shows `/ soon`, and the section displays `PROFILE / AWAITING SIGNAL` plus a clearly labelled `PROFILE LINK PENDING` CTA state. When the URL is supplied, all of those become real external links that open in a new tab.

The section itself keeps the exact requested copy:

> THE TRANSMISSION CONTINUES.
>
> The nights don't end here. Follow the signal beyond the room.
>
> FOLLOW THE FREQUENCY ↗

### Add real posts

The curated six-cell preview reads from `src/data/instagram.ts`:

```ts
export const instagramPosts: InstagramPost[] = [
  {
    image: {
      src: "/images/instagram/post-01.jpg",
      alt: "Crowd silhouetted in violet light",
    },
    href: "https://www.instagram.com/p/…",
    caption: "Optional short caption",
  },
];
```

- Only manually selected, real posts should be added.
- No engagement metrics, follower counts or invented captions are rendered.
- An empty array renders six clearly labelled pending slots rather than fake content.
- A future API integration can map its response into this same shape without touching the section layout.
- See [`docs/instagram.md`](docs/instagram.md) for the handoff details.

## Site details, socials and contact

Edit `src/data/site.ts`:

```ts
instagram: {
  handle: "your-handle",
  url: "https://www.instagram.com/your-handle",
},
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

- The hero chapter uses a single crest element in the fixed navbar stage. There is no second hero logo hidden and swapped in.
- GSAP ScrollTrigger pins a 100svh hero for roughly 0.9 viewport heights on desktop and 0.62 on mobile. The crest travels from the navbar slot to the measured hero crest target, holds while the orbital chart resolves, then contracts back into the navbar. The wordmark fades out on departure and back in on return.
- Pin positions are measured from untransformed layout boxes, re-evaluated on refresh, and the timeline is rebuilt through `gsap.matchMedia`. Cleanup reverts the pin, triggers and context.
- With `prefers-reduced-motion: reduce`, the journey, pin, living signal and section reveals are skipped. A static crest appears in the hero, the nav logo stays put, and all content is visible immediately.
- Scroll is never locked or hijacked. The pinned hero is the only scroll-driven composition.

### The persistent living signal

After the hero, the same crest continues as a small, persistent beacon in the right page gutter.

- `src/components/motion/LivingSignal.tsx` renders one crest + SVG orbit system. It is `aria-hidden`, `pointer-events: none`, and sits inside the gutter at every breakpoint, so it cannot cover copy, controls or CTAs.
- An `IntersectionObserver` tracks the active section. Events, Sound, People / Archive, Artists and Instagram each own a waypoint on the fixed trajectory. On transition, GSAP moves the beacon along the line with a small x-offset weave and a restrained rotation.
- The scroll progress line is updated directly with GSAP/ScrollTrigger. No React state is updated on scroll.
- A slow orbit rotation and violet pulse supply continuous life without bouncing or rapid spinning. The crest artwork itself is never distorted.
- At the Final Invitation, a ScrollTrigger plays the convergence: the beacon moves through the gutter, crosses at the emblem's y-position and fades exactly into the main crest (`data-signal-target`). The static emblem remains.
- The target's reveal translation is measured and compensated so the convergence lands on the emblem's settled centre, not on an in-flight offset.
- On mobile the beacon shrinks to 18px, the trajectory shortens, and the label is removed. With reduced motion the entire living signal is hidden and the static page remains intact.
- The nav logo remains the brand anchor; the gutter beacon is the navigation signal, not a second wordmark.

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
  motion/                     LogoJourney, LivingSignal, SectionReveals
  sections/                   Hero, NextEvent, Sound, About, Artists, Instagram, FinalCta
  ui/                         ButtonLink, SectionLabel, OrbitGlyph, MediaPlate,
                              TicketAction, EventCountdown, TransmissionIndicator,
                              InstagramGlyph
src/data/                     site, events, artists, sound, media, instagram
src/lib/                      small utilities
scripts/                      brand prep, OG capture, and QA scripts
```

The page order is Hero → Next Frequency → Sound → People → Archive plates → Artists → Instagram → Final Invitation. The persistent signal follows that path and retires at the invitation.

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
npm run qa:interactions   # menu focus trap, Escape, anchor navigation, Instagram entry, reduced motion
npm run qa:responsive     # 320 / 375 / 768 / 980 / 1024 / 1280 / 1440 overflow, gutter and nav breakpoint
npm run qa:signal         # living signal: hero hidden, gutter safety, section travel, convergence, mobile, reduced motion
npm run qa:shots          # screenshots to /qa (gitignored)
```

The delivered build was checked at 1440, 1280, 1024, 980, 768, 390, 375 and 320 px wide. The `qa:responsive` suite passed all seven widths with no page overflow, the signal inside the gutter, and the nav breakpoint correct. The `qa:signal` suite (19 checks) reported:

- signal hidden during the hero, then visible at each of the five section waypoints
- every beacon position outside the content gutter on desktop and mobile
- five distinct trajectory positions, with no React errors
- convergence landing on the final emblem with a `{ x: 0, y: 0 }` offset
- mobile menu containing five entries including `#instagram`
- zero horizontal overflow at 390, zero page errors
- reduced motion hiding the living signal while keeping the hero and content intact

Axe reported no WCAG A/AA violations at desktop, tablet, mobile, or with the mobile menu open.

The final local Lighthouse runs against the production build reported:

- **Desktop** — Performance **100**, Accessibility **100**, Best practices **100**, SEO **100**, LCP 0.5s, CLS 0, TBT 0ms
- **Mobile** — Performance **96** on the clean final run; this heavily loaded review host fluctuated **93–96** across reruns (LCP 2.8–3.1s, CLS 0, TBT 50–90ms). The score variance tracks host CPU/network load; the functional suites are deterministic and green.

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
- The mobile menu is a full-screen dialog with a focus trap, Escape handling, body scroll lock and focus restoration. Its index is now `005`, with Instagram between Artists and Tickets.
- The Instagram entry uses a local thin-line glyph, not a Lucide brand icon. When the profile URL is empty it is still a useful anchor to `#instagram`; once configured it becomes an external new-tab link.
- The About image plates are intentionally empty until real event photography exists. This is not an unfinished state; it is labelled and designed to be filled.
- The Instagram preview deliberately exposes its pending state. An empty curated array is better than inventing a feed, engagement metrics or fake posts.
- The roster's oversized “TBA” is decorative and hidden from assistive technology; the meaning is stated in adjacent copy and in a screen-reader-only line.
- There is no fake audio player or fake playback UI in the Sound section. Genres are a typographic index with a restrained hover light.
- The final CTA is numbered `06`; the new Instagram chapter is `05 / AFTER DARK`. All existing section IDs remain intact.
- The living signal is a navigation beacon, not a new logo. It uses the supplied crest, stays in the gutter, and hands the eye to the static final emblem.

## License / ownership

The OFFGRID NATION name, crest and supplied artwork belong to the client. The site code is part of this project. No third-party stock imagery is included.
