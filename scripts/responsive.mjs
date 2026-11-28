import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const QA_URL = `${BASE}${BASE.includes("?") ? "&" : "?"}intro=0`;
const WIDTHS = [320, 375, 768, 980, 1024, 1280, 1440];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const failures = [];

try {
  await page.goto(QA_URL, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);

  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(450);

    const data = await page.evaluate(async () => {
      const events = document.getElementById("events");
      window.scrollTo({ top: events.offsetTop - 80, behavior: "instant" });
      await new Promise((resolve) => setTimeout(resolve, 900));

      const eventsShell = events.querySelector(".shell");
      const eventsStyle = getComputedStyle(eventsShell);
      const eventsContentRight =
        eventsShell.getBoundingClientRect().right - parseFloat(eventsStyle.paddingRight);
      const marker = document
        .querySelector(".living-signal__marker")
        ?.getBoundingClientRect();

      const instagram = document.getElementById("instagram");
      window.scrollTo({ top: instagram.offsetTop - 80, behavior: "instant" });
      await new Promise((resolve) => setTimeout(resolve, 800));

      const heading = instagram.querySelector("h2");
      const grid = instagram.querySelector(".gap-px");
      const nav = document.querySelector('nav[aria-label="Primary"]');
      const navInstagram = document.querySelector('a[aria-label*="Instagram"]');

      return {
        width: innerWidth,
        pageOverflow: document.documentElement.scrollWidth - innerWidth,
        instagramOverflow: instagram.scrollWidth - instagram.clientWidth,
        headingWidth: heading ? Math.round(heading.getBoundingClientRect().width) : null,
        headingScrollWidth: heading?.scrollWidth ?? null,
        gridWidth: grid ? Math.round(grid.getBoundingClientRect().width) : null,
        markerLeft: marker ? Math.round(marker.left) : null,
        eventsContentRight: Math.round(eventsContentRight),
        gutterSafe: marker ? marker.left >= eventsContentRight : null,
        desktopNav:
          nav && getComputedStyle(nav).display !== "none" ? "visible" : "hidden",
        navInstagramVisible: navInstagram ? Boolean(navInstagram.offsetParent) : false,
      };
    });

    console.log(JSON.stringify(data));
    if (data.pageOverflow !== 0)
      failures.push(`${width}px page overflow ${data.pageOverflow}`);
    if (data.instagramOverflow !== 0)
      failures.push(`${width}px Instagram overflow ${data.instagramOverflow}`);
    if (!data.gutterSafe) failures.push(`${width}px signal outside gutter`);
    if (width >= 1024 && data.desktopNav !== "visible")
      failures.push(`${width}px desktop nav hidden`);
    if (width < 1024 && data.desktopNav !== "hidden")
      failures.push(`${width}px desktop nav visible`);
  }

  const tickets = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  await tickets.goto(`${BASE}/tickets`, { waitUntil: "networkidle" });
  await tickets.evaluate(() => document.fonts.ready);

  for (const width of [320, 390, 768, 1440]) {
    await tickets.setViewportSize({ width, height: 900 });
    await tickets.waitForTimeout(350);
    const data = await tickets.evaluate(() => {
      const pass = document.querySelector(".ticket-pass");
      const heading = document.getElementById("tickets-title");
      return {
        width: innerWidth,
        pageOverflow: document.documentElement.scrollWidth - innerWidth,
        headingWidth: heading ? Math.round(heading.getBoundingClientRect().width) : null,
        passWidth: pass ? Math.round(pass.getBoundingClientRect().width) : null,
      };
    });
    console.log("TICKETS", JSON.stringify(data));
    if (data.pageOverflow !== 0)
      failures.push(`tickets ${width}px page overflow ${data.pageOverflow}`);
    if (data.passWidth && data.passWidth > width)
      failures.push(`tickets ${width}px ticket pass overflow`);
  }
  await tickets.close();

  if (failures.length > 0) {
    console.log(`\nFAIL\n${failures.join("\n")}`);
    process.exitCode = 1;
  } else {
    console.log(
      `\nPASS — ${WIDTHS.length} home widths and 4 ticket widths clean: no overflow, signal in gutter, nav breakpoint correct.`,
    );
  }
} finally {
  await page.close();
  await browser.close();
}
