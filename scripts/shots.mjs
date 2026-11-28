import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const QA_URL = `${BASE}${BASE.includes("?") ? "&" : "?"}intro=0`;
const OUT = "qa";

const browser = await chromium.launch();

async function hideDevOverlay(page) {
  await page.addStyleTag({
    content: "nextjs-portal { display: none !important; }",
  });
}

async function shot(page, name) {
  await page.screenshot({
    path: `${OUT}/${name}.jpg`,
    type: "jpeg",
    quality: 82,
  });
}

async function scrollToSection(page, id, offset = 90) {
  await page.evaluate(
    ({ targetId, targetOffset }) => {
      const el = document.getElementById(targetId);
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY - targetOffset;
      window.scrollTo({ top, behavior: "instant" });
    },
    { targetId: id, targetOffset: offset },
  );
  await page.waitForTimeout(500);
}

async function shootIntro() {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });

  await page.goto(`${BASE}?intro=1`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".cinematic-intro__video", { timeout: 4000 });
  await page.waitForTimeout(3200);
  await shot(page, "desktop-intro");
  await page.close();

  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
  });
  await mobile.goto(`${BASE}?intro=1`, { waitUntil: "domcontentloaded" });
  await mobile.waitForSelector(".cinematic-intro__video", { timeout: 4000 });
  await mobile.waitForTimeout(3200);
  await shot(mobile, "mobile-intro");
  await mobile.close();
}

async function shootTickets() {
  const desktop = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  await desktop.goto(`${BASE}/tickets`, { waitUntil: "networkidle" });
  await desktop.evaluate(() => document.fonts.ready);
  await desktop.waitForTimeout(400);
  await shot(desktop, "desktop-tickets");
  await desktop.close();

  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
  });
  await mobile.goto(`${BASE}/tickets`, { waitUntil: "networkidle" });
  await mobile.evaluate(() => document.fonts.ready);
  await mobile.waitForTimeout(400);
  await shot(mobile, "mobile-tickets");
  await mobile.close();
}

async function shootDesktop() {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const errors = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (error) => errors.push(String(error)));

  await page.goto(QA_URL, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await hideDevOverlay(page);
  await page.waitForTimeout(700);
  await shot(page, "desktop-00-hero");

  for (const [id, name] of [
    ["events", "desktop-01-events"],
    ["sound", "desktop-02-sound"],
    ["about", "desktop-03-about"],
    ["artists", "desktop-04-artists"],
    ["instagram", "desktop-05-instagram"],
  ]) {
    await scrollToSection(page, id);
    await shot(page, name);

    if (id === "about") {
      await page.evaluate(() => window.scrollBy({ top: 680, behavior: "instant" }));
      await page.waitForTimeout(400);
      await shot(page, "desktop-03b-about-plates");
    }
  }

  await page.evaluate(() => {
    window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" });
  });
  await page.waitForTimeout(1800);
  await shot(page, "desktop-06-cta-footer");

  const info = await page.evaluate(() => {
    const anchors = Array.from(document.querySelectorAll('a[href^="#"]'));
    return {
      scrollY: window.scrollY,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      anchors: anchors.map((a) => ({
        href: a.getAttribute("href"),
        exists:
          a.getAttribute("href") === "#" ||
          Boolean(document.querySelector(a.getAttribute("href"))),
      })),
    };
  });
  console.log("DESKTOP INFO", info);
  console.log("DESKTOP ERRORS", errors);
  await page.close();
}

async function shootMobile() {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
  });
  const errors = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (error) => errors.push(String(error)));

  await page.goto(QA_URL, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await hideDevOverlay(page);
  await page.waitForTimeout(700);
  await shot(page, "mobile-00-hero");

  await page.evaluate(() => window.scrollTo({ top: 300, behavior: "instant" }));
  await page.waitForTimeout(700);
  await shot(page, "mobile-01-hero-scroll");

  for (const [id, name, offset] of [
    ["events", "mobile-02-events", 120],
    ["sound", "mobile-03-sound", 120],
    ["about", "mobile-04-about", 120],
    ["artists", "mobile-05-artists", 120],
    ["instagram", "mobile-06-instagram", 120],
  ]) {
    await scrollToSection(page, id, offset);
    await shot(page, name);
  }

  await page.evaluate(() => {
    const details = document.querySelector("#events dl");
    if (!details) return;
    const top = details.getBoundingClientRect().top + window.scrollY - 120;
    window.scrollTo({ top, behavior: "instant" });
  });
  await page.waitForTimeout(500);
  await shot(page, "mobile-07-events-details");

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(500);
  await page.getByRole("button", { name: /menu/i }).click();
  await page.waitForTimeout(350);
  await shot(page, "mobile-08-menu");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(250);

  const info = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    h1: (() => {
      const el = document.querySelector("h1");
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height };
    })(),
  }));
  console.log("MOBILE INFO", info);
  console.log("MOBILE ERRORS", errors);
  await page.close();
}

async function shootReduced() {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  await page.goto(QA_URL, { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  await shot(page, "desktop-reduced-motion");
  const hasPin = await page.evaluate(() => {
    const hero = document.querySelector("[data-hero-inner]");
    const signal = document.querySelector(".living-signal");
    return {
      pin: hero?.parentElement?.classList.contains("pin-spacer") ?? false,
      signalDisplay: signal ? getComputedStyle(signal).display : null,
    };
  });
  console.log("REDUCED MOTION", hasPin);
  await page.close();
}

await shootIntro();
await shootTickets();
await shootDesktop();
await shootMobile();
await shootReduced();
await browser.close();
