import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const QA_URL = `${BASE}${BASE.includes("?") ? "&" : "?"}intro=0`;
const browser = await chromium.launch();
const checks = [];
const check = (label, condition, detail = "") =>
  checks.push({ label, pass: Boolean(condition), detail });

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(String(error)));
  await page.goto(QA_URL, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(700);

  const initial = await page.evaluate(() => {
    const events = document.getElementById("events")?.innerText ?? "";
    const footer = document.querySelector("footer")?.innerText ?? "";
    const signal = document.querySelector(".living-signal");
    const nav = document.querySelector('a[aria-label*="Instagram"]');
    const instagram = document.getElementById("instagram");
    const instagramFollow = instagram?.querySelector('a[aria-label*="Instagram"]');
    const headerSocials = Array.from(
      document.querySelectorAll(
        'header a[aria-label*="Instagram"], header a[aria-label*="X"], header a[aria-label*="Discord"]',
      ),
    ).map((anchor) => anchor.getAttribute("href"));
    const footerContacts = Array.from(
      document.querySelectorAll('footer a[href^="mailto:"]'),
    ).map((anchor) => anchor.getAttribute("href"));
    return {
      signalOpacity: signal ? Number(getComputedStyle(signal).opacity) : null,
      navHref: nav?.getAttribute("href") ?? null,
      headerSocials,
      footerContacts,
      states: {
        date: events.includes("SAT, 06 FEB 2027"),
        venue: events.includes("LOCATION REVEAL PENDING"),
        artists: events.includes("SIGNALS INCOMING"),
        tickets: events.includes("ENTRY OPENS SOON"),
      },
      footerDate: footer.includes("SAT, 06 FEB 2027"),
      countdown: Boolean(document.querySelector('[role="timer"]')),
      ticketCta: Array.from(document.querySelectorAll("a")).some((anchor) =>
        /get your ticket/i.test(anchor.textContent ?? ""),
      ),
      instagramSlots: instagram?.querySelectorAll(".plate").length ?? 0,
      instagramHandle: instagram?.innerText.includes("@offgrid.nation") ?? false,
      instagramFollowHref: instagramFollow?.getAttribute("href") ?? null,
      signalTarget: Boolean(document.querySelector("[data-signal-target]")),
    };
  });

  check(
    "signal hidden during hero",
    initial.signalOpacity === 0,
    `${initial.signalOpacity}`,
  );
  const socialHrefs = [
    "https://www.instagram.com/offgrid.nation/",
    "https://x.com/OffgridNation01",
    "https://discord.gg/kxRShvuSGR",
  ];
  check(
    "Instagram nav entry",
    initial.navHref?.includes("instagram.com/offgrid.nation"),
    initial.navHref ?? "missing",
  );
  check(
    "header social profiles",
    socialHrefs.every((href) => initial.headerSocials.includes(href)),
    JSON.stringify(initial.headerSocials),
  );
  check(
    "confirmed date and unannounced details",
    Object.values(initial.states).every(Boolean),
    JSON.stringify(initial.states),
  );
  check("confirmed date mirrored in footer", initial.footerDate, `${initial.footerDate}`);
  check("no countdown without start time", !initial.countdown);
  check("no ticket CTA without on-sale URL", !initial.ticketCta);
  check("six editable Instagram slots", initial.instagramSlots === 6);
  check(
    "Instagram live handle and CTA",
    initial.instagramHandle &&
      initial.instagramFollowHref?.includes("instagram.com/offgrid.nation"),
    `${initial.instagramHandle} ${initial.instagramFollowHref}`,
  );
  check(
    "footer contact emails",
    initial.footerContacts.includes("mailto:anubhav.bali@cinistine.com") &&
      initial.footerContacts.includes("mailto:raghav.sharma@cinistine.com"),
    JSON.stringify(initial.footerContacts),
  );
  check("final emblem target present", initial.signalTarget);

  const sectionResults = [];
  for (const id of ["events", "sound", "about", "artists", "instagram"]) {
    const result = await page.evaluate(async (sectionId) => {
      const section = document.getElementById(sectionId);
      if (!section) return { id: sectionId, missing: true };
      window.scrollTo({ top: section.offsetTop - 100, behavior: "instant" });
      await new Promise((resolve) => setTimeout(resolve, 950));
      const signal = document.querySelector(".living-signal");
      const marker = document.querySelector(".living-signal__marker");
      const rect = marker?.getBoundingClientRect();
      return {
        id: sectionId,
        opacity: signal ? Number(getComputedStyle(signal).opacity) : null,
        active: Array.from(document.querySelectorAll(".living-signal__tick")).findIndex(
          (tick) => tick.classList.contains("is-active"),
        ),
        centerY: rect ? Math.round(rect.top + rect.height / 2) : null,
        gutterSafe: rect ? rect.left >= innerWidth - 56 : null,
      };
    }, id);
    sectionResults.push(result);
  }

  check(
    "signal active in every section",
    sectionResults.every((result) => result.opacity === 1 && result.active >= 0),
    JSON.stringify(sectionResults),
  );
  check(
    "signal outside content gutter",
    sectionResults.every((result) => result.gutterSafe),
  );
  check(
    "signal travels between section waypoints",
    new Set(sectionResults.map((result) => result.centerY)).size === 5,
  );

  const final = await page.evaluate(async () => {
    const cta = document.getElementById("invitation");
    window.scrollTo({ top: cta.offsetTop - 100, behavior: "instant" });
    await new Promise((resolve) => setTimeout(resolve, 2400));
    const marker = document.querySelector(".living-signal__marker");
    const target = document.querySelector("[data-signal-target]");
    const fade = Array.from(document.querySelectorAll("[data-signal-fade]"));
    const markerRect = marker?.getBoundingClientRect();
    const targetRect = target?.getBoundingClientRect();
    return {
      opacity: marker ? Number(getComputedStyle(marker).opacity) : null,
      delta:
        markerRect && targetRect
          ? {
              x: Math.round(
                markerRect.left +
                  markerRect.width / 2 -
                  (targetRect.left + targetRect.width / 2),
              ),
              y: Math.round(
                markerRect.top +
                  markerRect.height / 2 -
                  (targetRect.top + targetRect.height / 2),
              ),
            }
          : null,
      fadeAllZero: fade.every(
        (element) => Number(getComputedStyle(element).opacity) === 0,
      ),
    };
  });

  check("signal retires at final invitation", final.opacity === 0);
  check(
    "convergence lands on emblem centre",
    final.delta && Math.abs(final.delta.x) <= 2 && Math.abs(final.delta.y) <= 2,
    JSON.stringify(final.delta),
  );
  check("trajectory retires at invitation", final.fadeAllZero);

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await mobile.goto(QA_URL, { waitUntil: "networkidle" });
  await mobile.evaluate(() => document.fonts.ready);
  await mobile.waitForTimeout(500);
  await mobile.evaluate(() => document.getElementById("menu-trigger")?.click());
  await mobile.waitForTimeout(300);
  const mobileMenu = await mobile.evaluate(() => {
    const menu = document.getElementById("site-menu");
    const links = Array.from(menu?.querySelectorAll("nav a") ?? []);
    const hasSocial = (label, href) =>
      links.some(
        (anchor) =>
          anchor.textContent?.includes(label) &&
          anchor.getAttribute("href") === href &&
          anchor.getAttribute("target") === "_blank",
      );

    return {
      count: links.length,
      instagram: hasSocial("Instagram", "https://www.instagram.com/offgrid.nation/"),
      x: hasSocial("X", "https://x.com/OffgridNation01"),
      discord: hasSocial("Discord", "https://discord.gg/kxRShvuSGR"),
      overflow: document.documentElement.scrollWidth - innerWidth,
    };
  });
  await mobile.evaluate(() => document.querySelector("#site-menu button")?.click());
  await mobile.waitForTimeout(300);
  const mobileSignal = await mobile.evaluate(async () => {
    const events = document.getElementById("events");
    window.scrollTo({ top: events.offsetTop - 80, behavior: "instant" });
    await new Promise((resolve) => setTimeout(resolve, 950));
    const marker = document
      .querySelector(".living-signal__marker")
      ?.getBoundingClientRect();
    return {
      opacity: Number(getComputedStyle(document.querySelector(".living-signal")).opacity),
      gutterSafe: marker ? marker.left >= innerWidth - 20 : null,
      overflow: document.documentElement.scrollWidth - innerWidth,
    };
  });

  check(
    "mobile menu includes social profiles",
    mobileMenu.count === 7 && mobileMenu.instagram && mobileMenu.x && mobileMenu.discord,
    JSON.stringify(mobileMenu),
  );
  check(
    "no horizontal overflow on mobile",
    mobileMenu.overflow === 0 && mobileSignal.overflow === 0,
  );
  check(
    "mobile signal remains in gutter",
    mobileSignal.opacity === 1 && mobileSignal.gutterSafe,
    JSON.stringify(mobileSignal),
  );

  const reduced = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  await reduced.goto(QA_URL, { waitUntil: "networkidle" });
  await reduced.waitForTimeout(400);
  const reducedState = await reduced.evaluate(() => ({
    display: getComputedStyle(document.querySelector(".living-signal")).display,
    pin: Boolean(document.querySelector(".pin-spacer")),
    h1Visible: Boolean(document.querySelector("h1")?.getBoundingClientRect().height),
  }));
  check(
    "reduced-motion signal hidden and content intact",
    reducedState.display === "none" && !reducedState.pin && reducedState.h1Visible,
    JSON.stringify(reducedState),
  );
  check("no page errors", pageErrors.length === 0, pageErrors.join(" | "));
  await mobile.close();
  await reduced.close();

  for (const item of checks) {
    console.log(
      `${item.pass ? "PASS" : "FAIL"} — ${item.label}${item.detail ? ` — ${item.detail}` : ""}`,
    );
  }
  const failures = checks.filter((item) => !item.pass);
  console.log(
    `\n${checks.length - failures.length}/${checks.length} signal checks passed.`,
  );
  if (failures.length > 0) process.exitCode = 1;
} finally {
  await browser.close();
}
