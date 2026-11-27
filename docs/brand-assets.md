# Brand assets

> These notes live in `/docs` rather than `/public` so they are not served as a page on the site.

## The source of truth

The supplied OFFGRID NATION artwork is the source of truth. The untouched master is kept outside `/public` at:

`assets/brand/offgrid-logo-master.png` (1536 × 1024, the supplied tribal-futuristic crest lockup)

It is never redrawn, recoloured or recreated. The site uses **faithful crops** of that artwork, with the black background converted to alpha so the mark can travel over the hero gradients. Original proportions and pixels are preserved; only the crop window changes.

## Generated files

| File                   | Use                                                          |
| ---------------------- | ------------------------------------------------------------ |
| `offgrid-mark.png`     | Crest only. Navbar → hero logo journey, poster, CTA          |
| `offgrid-wordmark.png` | Original OFFGRID / NATION wordmark for the navbar and footer |
| `offgrid-logo.png`     | Full lockup, referenced by Organization JSON-LD              |
| `og.jpg`               | 1200 × 630 Open Graph image, captured from the real hero     |
| `grain.webp`           | Generated film-grain texture (not part of the logo)          |

`src/app/icon.png` and `src/app/apple-icon.png` are generated from the crest on brand black.

## Regenerate

```bash
npm run brand:prepare
```

The script (`scripts/prepare-brand.mjs`) finds the light pixels, crops the emblem and wordmark, and performs an emissive alpha extraction. If the master artwork is ever replaced with a version whose composition differs, check the crop regions in that script so the emblem crop ends above the wordmark letterforms.

To refresh the social image after changing the hero (with a server running):

```bash
npm run og
```

## Logo usage in the site

- One DOM node carries the crest from the navbar to the hero and back. GSAP ScrollTrigger moves it; there is no duplicate hero logo in the normal-motion experience.
- The wordmark fades out as the crest leaves the navbar and returns with it. The compact navbar lockup uses the real supplied wordmark, not re-set type.
- Do not apply additional filters, distortions, rotations or recolours to the mark.

If the client provides a different final logo (for example SVG), replace the master and adapt the crop script, or export transparent SVG/PNG mark and wordmark variants at 2× the display sizes. Keep the original lockup for the JSON-LD reference.
