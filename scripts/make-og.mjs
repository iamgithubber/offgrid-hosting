/**
 * Regenerates the Open Graph image from the actual hero at the moment the
 * crest lands. Run the dev server first: `npm run dev` then `npm run og`.
 */
import { chromium } from "playwright";
import sharp from "sharp";
import os from "node:os";
import path from "node:path";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const sourceImage = path.join(os.tmpdir(), "offgrid-og-source.png");
const browser = await chromium.launch();

try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });

  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({
    content: "nextjs-portal { display: none !important; }",
  });
  await page.waitForTimeout(600);
  await page.evaluate(() => window.scrollTo({ top: 300, behavior: "instant" }));
  await page.waitForTimeout(1400);

  await page.screenshot({ path: sourceImage });
  await browser.close();

  await sharp(sourceImage)
    .extract({ left: 120, top: 150, width: 1200, height: 630 })
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile("public/brand/og.jpg");

  console.log("Wrote public/brand/og.jpg (1200 x 630)");
} finally {
  if (browser.isConnected()) await browser.close();
}
