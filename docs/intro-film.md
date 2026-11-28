# Cinematic opening film

> This note lives in `/docs` so it is not served as a page. The delivered film is the client-supplied OFFGRID NATION logo animation.

## Assets

| Path                                      | Purpose                                                                               |
| ----------------------------------------- | ------------------------------------------------------------------------------------- |
| `assets/video/offgrid-intro-source.mp4`   | Untouched supplied source. 1280 × 720 H.264, 7.929s, stereo AAC. Not served.          |
| `public/intro/offgrid-intro.mp4`          | Delivered web film. 1280 × 720 H.264, 7.917s, **no audio track**, ~978 KB, faststart. |
| `public/intro/offgrid-intro-poster.jpg`   | Poster shown when a phone blocks muted autoplay; 1280 × 720, 24 KB.                   |
| `public/brand/offgrid-logo.png`           | Transparent full lockup source for the handoff and JSON-LD.                           |
| `public/brand/offgrid-logo-hero-384.webp` | Pre-sized hero lockup for ≤767px.                                                     |
| `public/brand/offgrid-logo-hero-768.webp` | Pre-sized hero lockup for ≥768px.                                                     |

The supplied file in `public` was an **MP4 with an AAC audio track**, not an MP3. The delivered file has no audio track at all; the `<video>` is also muted. There is no sound path in the experience.

The source was re-exported through AVFoundation with only its video track and `shouldOptimizeForNetworkUse`. For an ffmpeg-based replacement, the equivalent delivery command is:

```bash
ffmpeg -i assets/video/offgrid-intro-source.mp4 \
  -c:v libx264 -preset slow -crf 22 -pix_fmt yuv420p \
  -an -movflags +faststart \
  public/intro/offgrid-intro.mp4
```

Do not add a soundtrack. The experience intentionally has none.

## The handoff contract

The final frame of the film contains the full lockup at this bright bounding box inside the 1280 × 720 frame:

```
left: 277
top: 70
width: 727
height: 569
centre: 640, 354 (normalised x 0.5, y 0.4917)
```

`src/data/intro.ts` stores these values as `introFilm.finalLogo`. The real transparent lockup's visible alpha bbox is also stored there:

```
visible: 18, 18, 1073 × 914 inside the 1109 × 950 image
```

The hero renders the same full lockup from pre-sized 384/768px WebP derivatives (matching aspect and transparent margin) with an explicit media-matched preload, so the handoff geometry and the settled hero use the same visible box without waiting on a runtime image optimiser.

When the visitor scrolls, `HeroLogoGuide` takes over that exact lockup, scrubs it into the LivingSignal gutter and hands over to the crest. Scrolling back restores the hero lockup. Reduced motion disables the guide.

The video renders with:

- `object-fit: cover` when the viewport aspect ratio is 1:1 or wider
- `object-fit: contain` in portrait

The handoff computes the film logo's viewport rect from the same cover/contain math, then positions the real lockup under the film so its **visible width and centre** match. The real lockup is already in the DOM before the film ends; the overlay fades over it rather than cutting to a different asset.

The film's small platform watermark in the bottom-right is covered by a black mask positioned over the actual video content box. It is not part of the brand lockup.

If the film is replaced, re-measure the final frame and update `introFilm.finalLogo`. If the full lockup asset is replaced, re-measure its alpha bbox and update `introLogoAsset.visible`. Then run `npm run qa:intro`.

## Lifecycle

`src/components/motion/CinematicIntro.tsx` uses a state-driven `intro → handoff → hero` lifecycle:

1. A preflight inline script checks session memory, reduced motion and the URL overrides before the site can flash behind the overlay. If the film plays, it adds the scroll lock and marks the header, main, footer and skip link inert.
2. The first paint is the black overlay with the film controls. The video is mounted after hydration, then plays muted/inline. The real hero lockup is mounted underneath.
3. The video's `ended` event starts the handoff. The real lockup is placed at the film's measured footprint and the overlay fades over 0.7s.
4. The lockup settles to its final hero size over 1.35s while the navigation, atmosphere and hero text stagger in. The h1 receives programmatic focus.
5. The overlay unmounts, scroll and layout are restored, and the session flag remains. There is no replay during that browser session.

The film is skippable via the bottom-right control or `Escape`. A skip seeks to the final frame before running the same handoff.

## Fallbacks and preferences

- **Autoplay rejected** — the poster stays visible with a circular **Play the opening film** control. The first tap plays the film; if playback fails, the overlay hands off to the centred hero. A failed autoplay does not mark the film seen.
- **Media error / stalled playback** — the overlay hands off to the same centred hero. The site content remains mounted and usable.
- **`prefers-reduced-motion: reduce`** — a normal visit skips the video and shows the settled hero. The footer **Watch the film** link (`?intro=1`) is an explicit override. The guide, living signal, hero float and atmospheric orbit remain disabled.
- **Home only** — `/tickets` and other routes never show the overlay. The preflight checks `window.location.pathname`.
- **No JavaScript** — a `<noscript>` rule hides the film overlay and the hero is already rendered with all content visible.
- **No replay** — `sessionStorage` under `offgrid-intro-seen-v2`, written only after completion or skip. To intentionally replay: `?intro=1`. To bypass: `?intro=0`.

## Replaying and testing

```bash
# Normal first visit
open http://localhost:3000

# Explicit replay
open 'http://localhost:3000/?intro=1'

# Settled hero for QA / screenshots / OG
open 'http://localhost:3000/?intro=0'

npm run qa:intro
```

`qa:a11y` audits the film overlay, home and `/tickets`; `qa:intro` checks autoplay, muted playback, the ended handoff, desktop/mobile lockup geometry, skip, fallback, session and reduced motion; `qa:interactions` also verifies the hero-to-guide takeover.

## Hero geometry

The permanent real lockup is the full transparent image at `data-hero-logo`, centred at `50% / 50svh`:

- 1440 × 900: 384px wide, centre `(720, 450)`
- 390 × 844: 200px wide, centre `(195, 422)`

After the handoff, the settled logo drifts up and down by up to 8px on a 7s loop. The float is paused while the opening film is active and disabled under `prefers-reduced-motion`.

The full lockup contains the OFFGRID / NATION wordmark, so the hero does not repeat it. The title/support/CTA sit below, with the page's 50svh logo centre preserved until the first scroll, when `HeroLogoGuide` takes it into the gutter.
