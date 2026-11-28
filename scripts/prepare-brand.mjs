/**
 * Derives brand crops from the untouched master logo supplied by the client.
 * Nothing is redrawn or distorted: we only crop the original artwork and
 * lift its black background into an alpha channel.
 *
 * Source: assets/brand/offgrid-logo-master.png (1536 x 1024), kept outside
 * /public so the untouched master is never served as a page asset.
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const SRC = "assets/brand/offgrid-logo-master.png";
const OUT = "public/brand";
const THRESHOLD = 10;

await mkdir(OUT, { recursive: true });

const base = sharp(SRC).removeAlpha();
const meta = await base.metadata();
const { width, height } = meta;

const { data, info } = await base.clone().raw().toBuffer({ resolveWithObject: true });

function luminanceBounds(x0, y0, x1, y1, threshold = THRESHOLD) {
  let minX = x1;
  let minY = y1;
  let maxX = x0;
  let maxY = y0;
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const i = (y * width + x) * info.channels;
      const v = Math.max(data[i], data[i + 1], data[i + 2]);
      if (v > threshold) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  return { left: minX, top: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
}

const pad = (box, amount, bounds = { width, height }) => {
  const left = Math.max(0, box.left - amount);
  const top = Math.max(0, box.top - amount);
  const right = Math.min(bounds.width - 1, box.left + box.width - 1 + amount);
  const bottom = Math.min(bounds.height - 1, box.top + box.height - 1 + amount);
  return { left, top, width: right - left + 1, height: bottom - top + 1 };
};

// Regions of the original lockup. The emblem's crop stops above the wordmark
// letterforms (which begin at y≈603) so no sliced letters travel with the mark.
const markRegion = { x0: 320, y0: 20, x1: 1240, y1: 600 };
const wordRegion = { x0: 120, y0: 588, x1: 1420, y1: 980 };

const markBounds = luminanceBounds(
  markRegion.x0,
  markRegion.y0,
  markRegion.x1,
  markRegion.y1,
);
const markTop = Math.max(0, markBounds.top - 18);
const markLeft = Math.max(0, markBounds.left - 18);
const markRight = Math.min(width - 1, markBounds.left + markBounds.width - 1 + 18);
const markBottom = markBounds.top + markBounds.height - 1;
const markBox = {
  left: markLeft,
  top: markTop,
  width: markRight - markLeft + 1,
  height: markBottom - markTop + 1,
};

const wordBox = pad(
  luminanceBounds(wordRegion.x0, wordRegion.y0, wordRegion.x1, wordRegion.y1),
  14,
);
const fullBox = pad(luminanceBounds(0, 0, width, height), 18);

console.log({ markBox, wordBox, fullBox });

/** Create a transparent PNG where black becomes alpha, keeping the emissive look. */
async function transparentExtract(box, outPath) {
  const { data: src, info: srcInfo } = await sharp(SRC)
    .extract(box)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const out = Buffer.alloc(srcInfo.width * srcInfo.height * 4);
  for (let i = 0, j = 0; i < src.length; i += 3, j += 4) {
    const r = src[i];
    const g = src[i + 1];
    const b = src[i + 2];
    let a = Math.max(r, g, b);
    if (a <= 6) a = 0;
    if (a === 0) {
      out[j] = 0;
      out[j + 1] = 0;
      out[j + 2] = 0;
      out[j + 3] = 0;
    } else {
      out[j] = Math.min(255, Math.round((r * 255) / a));
      out[j + 1] = Math.min(255, Math.round((g * 255) / a));
      out[j + 2] = Math.min(255, Math.round((b * 255) / a));
      out[j + 3] = a;
    }
  }

  await sharp(out, { raw: { width: srcInfo.width, height: srcInfo.height, channels: 4 } })
    .png({ compressionLevel: 9 })
    .toFile(outPath);

  console.log("wrote", outPath, srcInfo.width, "x", srcInfo.height);
}

await transparentExtract(markBox, `${OUT}/offgrid-mark.png`);
await transparentExtract(wordBox, `${OUT}/offgrid-wordmark.png`);
await transparentExtract(fullBox, `${OUT}/offgrid-logo.png`);

// The hero lockup is pre-sized for the static priority image so the LCP does
// not wait on the runtime image optimiser on a cold server. Mobile gets 384,
// desktop gets 768; both are faithful resizes of the transparent full lockup.
for (const width of [384, 768]) {
  await sharp(`${OUT}/offgrid-logo.png`)
    .resize({ width })
    .webp({ quality: 92, alphaQuality: 95 })
    .toFile(`${OUT}/offgrid-logo-hero-${width}.webp`);
}

// Favicons: the original mark, unretouched, on the brand's black.
const iconSize = 512;
const iconMark = await sharp(`${OUT}/offgrid-mark.png`)
  .resize(Math.round(iconSize * 0.82), Math.round(iconSize * 0.82), { fit: "inside" })
  .toBuffer();
await sharp({
  create: { width: iconSize, height: iconSize, channels: 4, background: "#050505" },
})
  .composite([{ input: iconMark, gravity: "center" }])
  .png()
  .toFile("src/app/icon.png");

const appleMark = await sharp(`${OUT}/offgrid-mark.png`)
  .resize(148, 148, { fit: "inside" })
  .toBuffer();
await sharp({ create: { width: 180, height: 180, channels: 4, background: "#050505" } })
  .composite([{ input: appleMark, gravity: "center" }])
  .png()
  .toFile("src/app/apple-icon.png");

console.log("brand assets complete");
