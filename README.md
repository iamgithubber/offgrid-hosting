# OFFGRID NATION

A black-first home experience for an underground electronic music movement, plus a dedicated `/tickets` route. It opens with a full-screen OFFGRID NATION logo film, then hands the exact final lockup into the centre of the hero. As the visitor scrolls, that centred lockup leaves its slot and becomes the live guide: it travels into the right gutter, hands over to the LivingSignal crest and moves like a wave through Event, Sound, People / Archive, Artists and Instagram before converging into the final emblem.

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

- **Event** — `src/data/events.ts` is one central event object. Edition 001 now has a confirmed calendar date: **Saturday, 06 February 2027**. The exact start time, venue, line-up and entry remain explicitly unannounced (`AWAITING SIGNAL`, `LOCATION REVEAL PENDING`, `SIGNALS INCOMING`, `ENTRY OPENS SOON`). No time, room, artist, genre, price or availability is invented. Adding real values removes the corresponding state automatically.
- **Countdown** — renders only when `startsAt` contains a confirmed ISO date-time. The date-only announcement shows the date without inventing a start time or countdown.
- **Artists** — `src/data/artists.ts` is intentionally empty. The site shows a designed “roster forming” state instead of fictional names.
- **Photography** — the About image slots are art-directed “image pending” plates, not stock or AI photos pretending to be a real night.
- **Instagram** — the official profile is live at `@offgrid.nation`. The nav, mobile menu, footer, Artists prompt, event signal, JSON-LD and the `#instagram` section all read from `siteConfig.instagram`. The six-cell preview is still intentionally empty in `src/data/instagram.ts`: it shows editable pending slots until real posts are selected. No follower counts, engagement or invented posts are rendered.
- **X and Discord** — live official profiles: `@OffgridNation01` and the OFFGRID Nation Discord invite. They are rendered from the central `socialLinks` array in the desktop nav, mobile menu, footer and Organization JSON-LD.
- **Contact** — both supplied addresses are live mailto links in the footer and in the Organization JSON-LD `contactPoint`: `anubhav.bali@cinistine.com` and `raghav.sharma@cinistine.com`.
- **Tickets** — `/tickets` is now a dedicated route so checkout can grow independently of the one-page transmission. The page currently shows the honest unannounced state (`ENTRY OPENS SOON`), a disabled checkout control and the intended Razorpay → verified payment → unique emailed ticket flow. The full build plan lives in [`docs/tickets-checkout.md`](docs/tickets-checkout.md). No payment is collected until the integration and real event data exist.
- **Domain** — falls back to the reserved `https://offgridnation.example`. Set `NEXT_PUBLIC_SITE_URL` before a production build.
- **Social image** — `public/brand/og.jpg` is a real capture of this hero, not a stock template.

## The supplied logo

The provided tribal-futuristic crest is the source of truth. The untouched master lives at `assets/brand/offgrid-logo-master.png`. The site never redraws, recolours or distorts it; it uses faithful crops with the black background lifted into alpha.

- The navbar uses the crest plus the original OFFGRID / NATION wordmark.
- The opening film hands off to the full transparent lockup at the exact centre of the hero. That lockup is a separate real DOM image from first paint, not a video frame.
- The hero renders the full lockup from pre-sized 384/768px WebP derivatives with a media-matched preload; the full PNG remains the JSON-LD/source asset.
- On scroll, a fixed real-logo guide takes over the hero lockup's exact pixels, travels to the gutter, then hands the crest to the LivingSignal. The living signal reuses the crest asset; only its orbit geometry is new SVG.
- The full lockup is also the Organization JSON-LD reference.
- See [`docs/brand-assets.md`](docs/brand-assets.md) and [`docs/intro-film.md`](docs/intro-film.md) for asset and handoff details.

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

  // Confirmed calendar date, even before the start time is locked.
  date: "2027-02-06",

  // Full ISO 8601 date-time with an offset. Required for the countdown.
  // Leave null while the date or start time is still awaiting confirmation.
  startsAt: "2027-02-06T22:00:00+05:30",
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
| `date` only                        | Confirmed date shown; time stays `AWAITING SIGNAL`; no countdown        |
| no `date` / `startsAt`             | `AWAITING SIGNAL` for date and time                                     |
| `venue` / city / country / address | `LOCATION REVEAL PENDING`                                               |
| empty `artists`                    | `SIGNALS INCOMING`                                                      |
| empty `genres`                     | `FREQUENCY TBA`                                                         |
| no actionable ticket URL           | `ENTRY OPENS SOON` (or `SOLD OUT` / `ENTRY CLOSED` from `ticketStatus`) |

- The countdown only mounts when `startsAt` is valid. The date and time are displayed in `timeZone`.
- The date row receives its own reveal animation when a confirmed date is configured.
- The footer transmission panel reads the same helpers, so the confirmed date cannot appear in one place and `AWAITING SIGNAL` in another.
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

## Social profiles and contact

The official profiles are configured in exactly one place, `src/data/site.ts`:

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

`socialLinks` is derived from that object and feeds:

- all three icons in the desktop nav
- all three profile entries in the mobile menu (`INDEX / 007`)
- the Follow block in the footer, with handles
- the Artists “Follow line-up drops” prompt (Instagram)
- the event edition signal (Instagram)
- the Organization JSON-LD `sameAs`

Both contact emails are rendered as real `mailto:` links in the footer on every page. The organization JSON-LD also exposes the primary email and a `ContactPoint` for each address.

The Instagram section itself keeps the exact requested copy:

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
contactEmail: "anubhav.bali@cinistine.com",
contactEmails: [
  "anubhav.bali@cinistine.com",
  "raghav.sharma@cinistine.com",
],
```

All supplied values are live links. The nav, mobile menu, footer, Instagram section, Artists prompt and event signal update together.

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

This bypasses the opening film with `?intro=0`, captures the settled hero and crops a 1200 × 630 JPEG into `public/brand/og.jpg`. Regenerate it after changing the hero. Set `BASE_URL` if the site is not on port 3000.

## The cinematic opening

The first visit is a single continuous sequence: full-screen logo film → real lockup crossfade → lockup settles into the hero centre → navigation, atmosphere and hero copy reveal around it → on first scroll the lockup peels away into the guide and the site begins to move around it.

### The film

- The source asset supplied in `public` was an 8-second, 1280 × 720 H.264 MP4 with a stereo AAC track. There was no MP3 in the project.
- The delivered file is `public/intro/offgrid-intro.mp4`: **H.264, 1280 × 720, 7.917s, ~978 KB, audio-free, faststart**. The `<video>` is also `muted` as a second guarantee of no sound.
- The untouched source is kept out of `/public` at `assets/video/offgrid-intro-source.mp4`.
- The film is home-only. The video is mounted after hydration, plays automatically, muted and inline, and has no controls or loop.
- It uses a fresh session key (`offgrid-intro-seen-v2`) and is marked seen only after it actually ends or the visitor skips it. A failed autoplay does not consume the intro.
- On phones that block muted autoplay, the film shows its poster with a circular **Play the opening film** control instead of silently disappearing. The poster is `public/intro/offgrid-intro-poster.jpg`.
- A bare-text `SKIP INTRO ↗` control sits bottom-right and seeks to the last frame before performing the handoff. `Escape` also skips. An **Opening film** link in the footer utility bar re-opens `/?intro=1` on demand.
- A black mask is positioned over the actual video content box to remove the film's small bottom-right platform watermark in both cover and contain layouts.

### The handoff

- The real logo is the original transparent full lockup in the hero (`data-hero-logo`), measured at the final film frame as **277, 70, 727 × 569** inside the 1280 × 720 frame.
- The video uses `object-fit: cover` in landscape and `contain` in portrait. The handoff math accounts for both, so the film's final lockup and the real lockup share the same centre and visible width before the overlay fades.
- The film/black overlay fades over 0.7s while the real lockup is already at that footprint. The lockup then retreats to its final hero size over 1.35s. At 1440 × 900 the real lockup handoff is ~939px wide and settles at 384px; at 390 × 844 it is ~229px and settles at 200px.
- The final lockup centre is exactly `(720, 450)` at 1440 × 900 and `(195, 422)` at 390 × 844. Once settled it drifts up and down by up to 8px on a slow 7s loop; that float pauses during the film and is disabled under reduced motion.
- The navigation, atmospheric orbit/glow and the three hero copy groups reveal on a stagger while the lockup settles. The headline receives programmatic focus at the end so assistive technology lands on the page content.
- The film locks page scrolling and makes the header, main content and footer inert. The scrollbar gutter is reserved so the page does not jump when scroll is restored.

### Lifecycle and fallbacks

- The client component is state-driven: `intro → handoff → hero`, with a preflight inline script that prevents a flash of the site behind the film.
- The `ended` event drives the normal handoff. There is no timer-only completion path.
- If autoplay is rejected, the poster and Play control remain available; a media error or failed playback hands off gracefully to the centred hero. The hero and all content remain mounted and usable.
- `prefers-reduced-motion: reduce` skips the film on a normal visit, reveals the settled hero and does not mount the video. The footer **Opening film** link (`?intro=1`) is an explicit override for someone who wants to watch it.
- The film is marked seen only after completion/skip. To explicitly replay it: `?intro=1`. To bypass it for QA or screenshots: `?intro=0`.
- Listeners, timers, GSAP timelines and the intro lock/inert attrs are cleaned up. No intro state is written on scroll.

### The logo guide

- `src/components/motion/HeroLogoGuide.tsx` owns the visible handoff from the centre. Once the visitor scrolls past 160px, the real hero lockup fades and a fixed clone of the same full lockup takes over at the exact position on screen.
- The clone scrubs toward the LivingSignal's first gutter waypoint, shrinking from the hero size to the guide mark. At the Events handoff it fades into the LivingSignal, which continues the wave through every section.
- Scrolling back up reverses the handoff to the hero lockup. Reduced motion disables this guide entirely, along with the LivingSignal and the hero float.
- The guide is `aria-hidden` and pointer-transparent; it never blocks copy, controls or CTAs.

### The persistent living signal

After the scroll handoff from the hero lockup, the same crest continues as a small, persistent beacon in the right page gutter.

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
- UI transitions stay in the 200–500ms range. The cinematic opening is a deliberate 7.9s narrative with a 0.7s overlay handoff and a 1.35s lockup settle; the living signal uses a 0.9s section handoff. Reduced motion bypasses all three.
- A generated WebP grain texture supplies the film grain without a runtime SVG filter.

## Structure

```text
assets/brand/                 untouched master logo (not served)
assets/video/                 untouched intro source (with its original audio; not served)
public/brand/                 derived brand crops, OG image, grain
public/intro/                 audio-free, web-optimised opening film
public/images/                real event photography goes here
src/app/                      App Router layout, metadata, home, /tickets, 404, robots, sitemap
src/app/tickets/              Dedicated ticket route + checkout-ready state
src/components/
  brand/                      logo images and lockups
  layout/                     navbar, mobile menu, footer
  motion/                     CinematicIntro, HeroLogoGuide, LivingSignal, SectionReveals
  sections/                   Hero, SignalTicker, NextEvent, Sound, Manifesto, About,
                              Artists, Instagram, FinalCta, InvitationSymbol
  ui/                         ButtonLink, SectionLabel, OrbitGlyph, MediaPlate,
                              TicketAction, EventCountdown, TransmissionIndicator,
                              InstagramGlyph, XGlyph, DiscordGlyph, SocialIcon,
                              SocialLinks
src/data/                     site, events, artists, sound, media, instagram, intro
src/lib/                      small utilities
docs/                         brand, intro-film and tickets-checkout handoff notes
scripts/                      brand prep, OG capture, intro QA and site QA scripts
```

The home order is Hero → SignalTicker → Next Frequency → Sound → Manifesto → People → Archive plates → Artists → Instagram → Final Invitation (`05`) → Footer. The persistent guide follows that path and retires into the invitation's crest. `/tickets` is a separate route with the same shell, footer and no opening film.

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
npm run qa:a11y           # axe-core: home, tablet, mobile, menu, /tickets and the opening film
npm run qa:intro          # film autoplay, ended handoff, skip, fallback, session, mobile and reduced motion
npm run qa:interactions   # menu focus, Escape, anchors, social popup, ticket route, hero/guide, reduced motion
npm run qa:responsive     # 7 home widths + 4 /tickets widths: overflow, gutter, ticket pass
npm run qa:signal         # living signal: gutter safety, section travel, convergence, mobile, reduced motion
npm run qa:shots          # film, home, guide, section and ticket screenshots to /qa (gitignored)
```

The site-facing QA commands open the page with `?intro=0` so they test the settled experience rather than the opening film. `qa:intro` explicitly forces the film with `?intro=1`. To replay the film in a browser, append `?intro=1`; to bypass it, append `?intro=0`.

The delivered build was checked at 1440, 1280, 1024, 980, 768, 390, 375 and 320 px wide, and `/tickets` at 1440, 768, 390 and 320. The `qa:responsive` suite passed all home widths and all four ticket widths with no page overflow, the signal inside the gutter, and the ticket pass within the viewport. The `qa:signal` suite (22 checks) reported:

- signal hidden during the hero, then visible at each of the five section waypoints
- every beacon position outside the content gutter on desktop and mobile
- five distinct trajectory positions, with no React errors
- convergence landing on the final emblem with a `{ x: 0, y: 0 }` offset
- header carrying Instagram, X and Discord links
- mobile menu containing seven entries including all three social profiles
- confirmed `SAT, 06 FEB 2027` date mirrored in the footer; no countdown without a start time
- Instagram live handle + CTA and both footer contact emails
- zero horizontal overflow at 390, zero page errors
- reduced motion hiding the living signal while keeping the hero and content intact

The `qa:intro` lifecycle checks reported:

- automatic playback: `muted`, `playsInline`, no loop, full 7.917s media duration
- page scroll locked and header/main/footer/skip-link inert during the film
- real lockup handoff at the film's measured footprint on desktop and mobile
- desktop settle to `(720, 450)` at 384px; mobile settle to `(195, 422)` at 200px
- session still unset during playback, then set after completion/skip
- skip, autoplay/file failure fallback, mobile and reduced-motion bypass all reach the settled hero
- the hero guide takes over at scroll: guide opacity 1, hero logo 0, signal still 0 at 320px
- the ticket route loads without the film overlay, with the checkout state disabled
- zero page errors

Axe reported no WCAG A/AA violations at desktop, tablet, mobile, with the mobile menu open, on `/tickets`, or on the opening film dialog.

The final local Lighthouse runs against the production build reported:

- **Desktop home** (settled via `?intro=0`) — Performance **100**, Accessibility **100**, Best practices **100**, SEO **100**, LCP 0.8s, CLS 0, TBT 0ms
- **Mobile home** — Performance **93–100** across loaded-host reruns (the best clean run was **100** at LCP 1.8s; the last run was **93** at LCP 3.3s, TBT 40ms), Accessibility **100**, Best practices **100**, SEO **100**, CLS 0. The 12px label floor cleared Lighthouse's legible-font-size audit at 100%.
- **Mobile `/tickets`** — Performance **94**, Accessibility **100**, Best practices **100**, SEO **100**, LCP 3.0s, CLS 0, TBT 130ms.
- **Mobile opening film** (`?intro=1`) — Performance **90**, Accessibility **100**, Best practices **100**, SEO **100**, LCP 3.7s, CLS 0, TBT 20ms. This one-time film is the heaviest first paint by design; once watched, the home returns to the settled 100.

The loaded review host still varies run to run; the functional suites are deterministic. Desktop is consistently clean; the settled mobile home has hit 100 and the film/ticket routes are intentionally heavier first paints.

## Deployment

The project is set up for Vercel or any Node host:

1. Set `NEXT_PUBLIC_SITE_URL` to the production URL in the host environment before building.
2. Run `npm run build` and launch with `npm run start` (or let Vercel build/deploy).
3. Preview deployments inherit the environment; set the production URL only for the production environment so previews do not canonicalise to production.
4. Security headers (CSP, HSTS, referrer policy, frame protection, permissions policy) are configured in `next.config.ts`.
5. The social image is a static file. After changing the hero, regenerate `public/brand/og.jpg` with `npm run og` and commit it. The capture bypasses the opening film so the OG image is the settled, permanent hero.

### Live hosting (current)

| What                          | Where                                             |
| ----------------------------- | ------------------------------------------------- |
| Frontend (Render static site) | `https://offgrid-nation.onrender.com`             |
| Staff gate console            | `https://offgrid-nation.onrender.com/gate`        |
| Hosting mirror repo (public)  | `https://github.com/iamgithubber/offgrid-hosting` |
| API (Render web service)      | `https://ticketing-system-7vo2.onrender.com`      |

The Render static site builds with `NEXT_STATIC_EXPORT=true` from the **public
hosting mirror**. The mirror exists because Render's GitHub integration can only
read the `cinisteinlabs` account while this repo lives under `iamgithubber`.

To publish changes:

```bash
git push origin main      # canonical repo
git push hosting main     # mirror Render builds from (auto-deploys)
```

Static-export specifics (see `scripts/prepare-static-export.mjs`):

- `NEXT_STATIC_EXPORT=true` switches `next.config.ts` to `output: "export"` and
  disables Cache Components (incompatible with export route config).
- The script stashes `src/app/sitemap.ts` / `robots.ts` (export rejects them
  without route-segment config) and writes static `public/sitemap.xml` /
  `robots.txt` instead.
- Because static hosting cannot send response headers, the CSP/HSTS headers from
  `next.config.ts` are not applied in this mode. Moving to Vercel (or a Node
  host) restores them automatically — no code changes needed.

### Vercel (planned primary host)

Vercel needs a full-account token (or a dashboard import of this repo). Once
available: create the `offgrid` project, set `NEXT_PUBLIC_API_URL` +
`NEXT_PUBLIC_SITE_URL`, deploy, and point the API's `FRONTEND_URL` at the new
origin. The default `npm run build` already targets Vercel.

## Notes and intentional decisions

- The opening film is a one-time, home-only, session-scoped experience. It is skippable, audio-free, and marked seen only after a real completion/skip. The source supplied in `public` was an MP4 with an AAC track, not an MP3; the delivered file has no audio track at all and the video element is muted as well.
- A phone that blocks muted autoplay gets the film poster and a Play control instead of an unexplained hero. The footer keeps an explicit **Opening film** link for anyone who wants it again.
- The old nav → hero → nav scroll journey is retired. The hero lockup now becomes the guide: `HeroLogoGuide` takes over the lockup as the visitor scrolls, shrinks it into the gutter and hands it to the LivingSignal, which carries it through every section.
- The opening film's final lockup is matched by a real transparent image, not a video still. The video fades over that image, and the image then moves into the guide. The film's small platform watermark is masked without altering the lockup.
- The film locks scrolling and marks the page inert for its duration, then restores scroll, focus and layout without a gutter jump.
- The hero carries a top status rail, edition watermark, side transmission data and a live ticker; the Manifesto interlude uses only supplied brand language. The page is intentionally fuller without inventing dates, artists or availability.
- The entire label style is 12px now, which improved mobile legibility and cleared the Lighthouse font-size audit.
- The nav is edge-aligned rather than a contained pill, keeping the brand mark and the page gutters aligned.
- The Tickets nav item is quiet text with a violet status dot and points to `/tickets`; the hero and header deliberately avoid boxes around text.
- The event poster is a real designed object in the page, not a generic card grid. With no poster asset it renders as a clearly marked placeholder composition; adding `poster` swaps in the official artwork.
- The mobile menu is a full-screen dialog with a focus trap, Escape handling, body scroll lock and focus restoration. Its index is now `007`, with Instagram, X and Discord between Artists and Tickets; the Tickets entry goes to `/tickets`. Section links from `/tickets` point back to `/#events`, `/#about` and `/#artists`.
- The Instagram entry uses a local thin-line glyph, not a Lucide brand icon. When the profile URL is empty it is still a useful anchor to `#instagram`; once configured it becomes an external new-tab link.
- The About image plates are intentionally empty until real event photography exists. This is not an unfinished state; it is labelled and designed to be filled.
- The Instagram preview deliberately exposes its pending state. An empty curated array is better than inventing a feed, engagement metrics or fake posts.
- The roster's oversized “TBA” is decorative and hidden from assistive technology; the meaning is stated in adjacent copy and in a screen-reader-only line.
- There is no fake audio player or fake playback UI in the Sound section. Genres are a typographic index with a restrained hover light.
- `/tickets` is deliberately a separate route so Razorpay order creation, signature verification, ticket issuance, email delivery and door scanning can be added without complicating the home film/guide choreography. No checkout is active while the event is unannounced.
- The closing chapter is `05 / THE INVITATION`; the Instagram chapter is an unnumbered `— / AFTER DARK` interlude. All existing section IDs remain intact.
- The final invitation is the destination of the LivingSignal crest. The symbol keeps a static `data-signal-target`; the pointer parallax lives inside it so the convergence maths never moves. The footer is an editorial Explore / Follow / Contact / Transmission system: Explore has four links, the status panel reads live event data (`AWAITING ANNOUNCEMENT`, `SIGNALS INCOMING`, `RELEASE PENDING`), Tickets goes to the informational `/tickets` page rather than a checkout, and both contact emails are real mailto links. The opening-film replay sits in the final utility bar.
- The final invitation and footer use staggered `data-reveal` entrances. The orbital rings, violet aura and pulse are disabled under `prefers-reduced-motion`; the pointer response is fine-pointer only.
- The living signal is a navigation beacon, not a new logo. It uses the supplied crest, stays in the gutter, and hands the eye to the static final emblem.

## License / ownership

The OFFGRID NATION name, crest and supplied artwork belong to the client. The site code is part of this project. No third-party stock imagery is included.
