import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const QA_URL = `${BASE}${BASE.includes("?") ? "&" : "?"}intro=0`;
const browser = await chromium.launch();

async function report(page, label) {
  await page.waitForTimeout(600);
  const data = await page.evaluate(() => ({
    scrollY: Math.round(window.scrollY),
    bodyOverflow: document.body.style.overflow,
    active: document.activeElement?.textContent?.trim().slice(0, 40) ?? null,
    menuOpen: Boolean(document.getElementById("site-menu")),
    pinSpacer: Boolean(document.querySelector(".pin-spacer")),
  }));
  console.log(label, data);
}

try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(QA_URL, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({ content: "nextjs-portal { display:none !important; }" });

  const trigger = page.getByRole("button", { name: /menu/i });
  await trigger.click();
  await page.waitForTimeout(300);
  await report(page, "MENU OPEN");

  const insideDialog = await page.evaluate(() => {
    const dialog = document.getElementById("site-menu");
    return dialog?.contains(document.activeElement) ?? false;
  });
  console.log("FOCUS IN DIALOG", insideDialog);

  for (let i = 0; i < 9; i++) await page.keyboard.press("Tab");
  const trapped = await page.evaluate(() => {
    const dialog = document.getElementById("site-menu");
    return dialog?.contains(document.activeElement) ?? false;
  });
  console.log("FOCUS TRAPPED AFTER 9 TABS", trapped);

  const instagramMenu = await page.evaluate(() => {
    const anchor = Array.from(document.querySelectorAll("#site-menu nav a")).find(
      (item) => /Instagram/i.test(item.textContent ?? ""),
    );
    return {
      href: anchor?.getAttribute("href") ?? null,
      target: anchor?.getAttribute("target") ?? null,
      indexLabel: document.querySelector("#site-menu .label")?.textContent?.trim(),
    };
  });
  console.log("INSTAGRAM MENU ENTRY", instagramMenu);

  await page.keyboard.press("Escape");
  await page.waitForTimeout(350);
  await report(page, "MENU CLOSED VIA ESC");
  const focusOnTrigger = await page.evaluate(
    () => document.activeElement?.id === "menu-trigger",
  );
  console.log("FOCUS RETURNED TO TRIGGER", focusOnTrigger);

  await trigger.click();
  await page.waitForTimeout(300);
  await page
    .locator("#site-menu nav")
    .getByRole("link", { name: /Artists/ })
    .click();
  await page.waitForTimeout(1600);
  const artistsTop = await page.evaluate(() => {
    const el = document.getElementById("artists");
    return el ? Math.round(el.getBoundingClientRect().top) : null;
  });
  console.log("AFTER ARTISTS LINK", { artistsTop });
  await report(page, "AFTER ARTISTS LINK STATE");

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(300);
  await trigger.click();
  await page.waitForTimeout(300);
  const instagramPopupPromise = page.waitForEvent("popup");
  await page
    .locator("#site-menu nav")
    .getByRole("link", { name: /Instagram/ })
    .click();
  const instagramPopup = await instagramPopupPromise;
  await instagramPopup
    .waitForLoadState("domcontentloaded", { timeout: 5000 })
    .catch(() => {});
  const instagramUrl = instagramPopup.url();
  await instagramPopup.close();
  console.log("AFTER INSTAGRAM LINK", { instagramUrl });
  await report(page, "AFTER INSTAGRAM LINK STATE");

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(300);
  await page
    .getByRole("link", { name: /^Tickets$/ })
    .first()
    .click();
  await page.waitForURL("**/tickets");
  await page.waitForTimeout(900);
  const ticketPage = await page.evaluate(() => {
    const overlay = document.getElementById("cinematic-intro");
    const button = document.querySelector(".ticket-pass button");
    return {
      path: location.pathname,
      title: document.title,
      heading: document.getElementById("tickets-title")?.textContent?.trim(),
      checkoutDisabled: button?.disabled ?? null,
      introDisplay: overlay ? getComputedStyle(overlay).display : "missing",
      pageOverflow: document.documentElement.scrollWidth - innerWidth,
    };
  });
  console.log("AFTER TICKETS LINK", ticketPage);
  await page.close();

  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await desktop.goto(QA_URL, { waitUntil: "networkidle" });
  await desktop.evaluate(() => document.fonts.ready);
  const desktopInstagram = await desktop.evaluate(() => {
    const anchor = document.querySelector('a[aria-label*="Instagram"]');
    return {
      href: anchor?.getAttribute("href") ?? null,
      target: anchor?.getAttribute("target") ?? null,
    };
  });
  console.log("INSTAGRAM NAV", desktopInstagram);

  const heroLockup = await desktop.evaluate(() => {
    const logo = document.querySelector("[data-hero-logo]");
    const rect = logo?.getBoundingClientRect();
    const intro = document.getElementById("cinematic-intro");
    return {
      logoCenter: rect
        ? [Math.round(rect.left + rect.width / 2), Math.round(rect.top + rect.height / 2)]
        : null,
      logoWidth: rect ? Math.round(rect.width) : null,
      h1Opacity: getComputedStyle(document.getElementById("hero-title")).opacity,
      navOpacity: getComputedStyle(document.querySelector("header")).opacity,
      introDisplay: intro ? getComputedStyle(intro).display : "missing",
      introLocked: document.documentElement.classList.contains("intro-locked"),
    };
  });
  console.log("HERO LOCKUP", heroLockup);

  await desktop.evaluate(() => window.scrollTo({ top: 320, behavior: "instant" }));
  await desktop.waitForTimeout(850);
  const guideState = await desktop.evaluate(() => {
    const guide = document.querySelector(".hero-guide__logo");
    const heroLogo = document.querySelector("[data-hero-logo]");
    const signal = document.querySelector(".living-signal");
    return {
      guideOpacity: guide ? getComputedStyle(guide).opacity : null,
      guideWidth: guide ? Math.round(guide.getBoundingClientRect().width) : null,
      heroLogoOpacity: heroLogo ? getComputedStyle(heroLogo).opacity : null,
      signalOpacity: signal ? getComputedStyle(signal).opacity : null,
      scrollY: Math.round(scrollY),
    };
  });
  console.log("HERO GUIDE", guideState);

  await desktop.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await desktop.waitForTimeout(500);

  await desktop.getByRole("link", { name: /Explore events/i }).click();
  await desktop.waitForTimeout(1800);
  const eventsTop = await desktop.evaluate(() => {
    const el = document.getElementById("events");
    return el ? Math.round(el.getBoundingClientRect().top) : null;
  });
  const eventsScroll = await desktop.evaluate(() => Math.round(window.scrollY));
  console.log("EXPLORE EVENTS", { eventsTop, eventsScroll });

  await desktop.close();

  const reduced = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  await reduced.goto(BASE, { waitUntil: "networkidle" });
  await reduced.waitForTimeout(500);
  const reducedState = await reduced.evaluate(() => {
    const overlay = document.getElementById("cinematic-intro");
    const logo = document.querySelector("[data-hero-logo]");
    const rect = logo?.getBoundingClientRect();
    return {
      introDisplay: overlay ? getComputedStyle(overlay).display : "missing",
      introVideo: Boolean(document.querySelector(".cinematic-intro__video")),
      pageLocked: document.documentElement.classList.contains("intro-locked"),
      logoCenter: rect
        ? [Math.round(rect.left + rect.width / 2), Math.round(rect.top + rect.height / 2)]
        : null,
      signalDisplay: getComputedStyle(document.querySelector(".living-signal")).display,
      h1Visible: Boolean(document.querySelector("h1")?.getBoundingClientRect().height),
    };
  });
  console.log("REDUCED MOTION", reducedState);
  await reduced.close();
} finally {
  await browser.close();
}
