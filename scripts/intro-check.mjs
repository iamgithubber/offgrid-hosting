import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("pageerror", (error) => errors.push(String(error)));
page.on("console", (message) => {
  if (message.type() === "error") errors.push(message.text());
});

const report = (label, value) => console.log(label, JSON.stringify(value));

try {
  await page.goto(`${BASE}?intro=1`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".cinematic-intro__video", { timeout: 4000 });
  await page.waitForTimeout(600);

  report(
    "START",
    await page.evaluate(() => {
      const video = document.querySelector(".cinematic-intro__video");
      const overlay = document.getElementById("cinematic-intro");
      return {
        phase: overlay?.dataset.phase,
        opacity: overlay ? getComputedStyle(overlay).opacity : null,
        paused: video?.paused,
        muted: video?.muted,
        playsInline: video?.playsInline,
        loop: video?.loop,
        readyState: video?.readyState,
        duration: video?.duration,
        currentTime: video ? Number(video.currentTime.toFixed(2)) : null,
        objectFit: video ? getComputedStyle(video).objectFit : null,
        error: video?.error,
        locked: document.documentElement.classList.contains("intro-locked"),
        inert: document.querySelectorAll("[inert]").length,
        session: sessionStorage.getItem("offgrid-intro-seen"),
      };
    }),
  );

  await page.waitForTimeout(1200);
  report(
    "PLAYING",
    await page.evaluate(() => {
      const video = document.querySelector(".cinematic-intro__video");
      return {
        paused: video?.paused,
        currentTime: video ? Number(video.currentTime.toFixed(2)) : null,
        readyState: video?.readyState,
        error: video?.error,
      };
    }),
  );

  const seeked = await page.evaluate(async () => {
    const video = document.querySelector(".cinematic-intro__video");
    if (!video || !Number.isFinite(video.duration)) return false;
    video.currentTime = Math.max(0, video.duration - 0.12);
    await new Promise((resolve) => setTimeout(resolve, 500));
    video.play().catch(() => undefined);
    return true;
  });
  await page.waitForTimeout(300);

  report(
    "HANDOFF",
    seeked
      ? await page.evaluate(() => {
          const overlay = document.getElementById("cinematic-intro");
          const logo = document.querySelector("[data-hero-logo]");
          const rect = logo?.getBoundingClientRect();
          return {
            phase: overlay?.dataset.phase ?? "removed",
            opacity: overlay ? getComputedStyle(overlay).opacity : null,
            logo: rect
              ? {
                  width: Math.round(rect.width),
                  height: Math.round(rect.height),
                  center: [
                    Math.round(rect.left + rect.width / 2),
                    Math.round(rect.top + rect.height / 2),
                  ],
                }
              : null,
            logoOpacity: logo ? getComputedStyle(logo).opacity : null,
            headerOpacity: getComputedStyle(document.querySelector("header")).opacity,
          };
        })
      : "no video",
  );

  await page.waitForTimeout(2200);
  report(
    "FINAL",
    await page.evaluate(() => {
      const overlay = document.getElementById("cinematic-intro");
      const logo = document.querySelector("[data-hero-logo]");
      const rect = logo?.getBoundingClientRect();
      return {
        overlay: Boolean(overlay),
        logoCenter: rect
          ? [
              Math.round(rect.left + rect.width / 2),
              Math.round(rect.top + rect.height / 2),
            ]
          : null,
        logoWidth: rect ? Math.round(rect.width) : null,
        h1Opacity: getComputedStyle(document.getElementById("hero-title")).opacity,
        headerOpacity: getComputedStyle(document.querySelector("header")).opacity,
        locked: document.documentElement.classList.contains("intro-locked"),
        inert: document.querySelectorAll("[inert]").length,
        overflow: getComputedStyle(document.documentElement).overflow,
        active: document.activeElement?.id,
        session: sessionStorage.getItem("offgrid-intro-seen"),
      };
    }),
  );

  await page.goto(BASE, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(900);
  report(
    "SESSION",
    await page.evaluate(() => {
      const overlay = document.getElementById("cinematic-intro");
      return {
        overlay: Boolean(overlay),
        display: overlay ? getComputedStyle(overlay).display : "missing",
        skipAttr: document.documentElement.getAttribute("data-intro-skip"),
        locked: document.documentElement.classList.contains("intro-locked"),
        h1Opacity: getComputedStyle(document.getElementById("hero-title")).opacity,
      };
    }),
  );

  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
  });
  await mobile.goto(`${BASE}?intro=1`, { waitUntil: "domcontentloaded" });
  await mobile.waitForSelector(".cinematic-intro__video", { timeout: 4000 });
  await mobile.waitForTimeout(500);

  report(
    "MOBILE START",
    await mobile.evaluate(() => {
      const video = document.querySelector(".cinematic-intro__video");
      return {
        objectFit: video ? getComputedStyle(video).objectFit : null,
        paused: video?.paused,
        muted: video?.muted,
        playsInline: video?.playsInline,
        duration: video?.duration,
        overlayHeight: Math.round(
          document.getElementById("cinematic-intro").getBoundingClientRect().height,
        ),
        skipHeight: Math.round(
          document.querySelector(".cinematic-intro__skip").getBoundingClientRect().height,
        ),
      };
    }),
  );

  await mobile.evaluate(async () => {
    const video = document.querySelector(".cinematic-intro__video");
    if (!video || !Number.isFinite(video.duration)) return;
    video.currentTime = Math.max(0, video.duration - 0.12);
    await new Promise((resolve) => setTimeout(resolve, 400));
    video.play().catch(() => undefined);
  });
  await mobile.waitForTimeout(320);
  report(
    "MOBILE HANDOFF",
    await mobile.evaluate(() => {
      const logo = document.querySelector("[data-hero-logo]");
      const rect = logo?.getBoundingClientRect();
      return {
        phase: document.getElementById("cinematic-intro")?.dataset.phase ?? "removed",
        logo: rect
          ? {
              width: Math.round(rect.width),
              height: Math.round(rect.height),
              center: [
                Math.round(rect.left + rect.width / 2),
                Math.round(rect.top + rect.height / 2),
              ],
            }
          : null,
      };
    }),
  );

  await mobile.waitForTimeout(2200);
  report(
    "MOBILE FINAL",
    await mobile.evaluate(() => {
      const logo = document.querySelector("[data-hero-logo]");
      const lr = logo?.getBoundingClientRect();
      const cta = document.querySelector('[data-hero-intro="4"]');
      const cr = cta?.getBoundingClientRect();
      return {
        overlay: Boolean(document.getElementById("cinematic-intro")),
        logo: lr
          ? {
              width: Math.round(lr.width),
              height: Math.round(lr.height),
              center: [
                Math.round(lr.left + lr.width / 2),
                Math.round(lr.top + lr.height / 2),
              ],
            }
          : null,
        heroHeight: Math.round(
          document.querySelector("[data-hero]").getBoundingClientRect().height,
        ),
        ctaBottom: cr ? Math.round(cr.bottom) : null,
        h1Opacity: getComputedStyle(document.getElementById("hero-title")).opacity,
        viewport: [innerWidth, innerHeight],
        overflow: document.documentElement.scrollWidth - innerWidth,
      };
    }),
  );
  await mobile.close();

  const skipper = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  await skipper.goto(`${BASE}?intro=1`, { waitUntil: "domcontentloaded" });
  await skipper.waitForSelector(".cinematic-intro__video", { timeout: 4000 });
  await skipper.waitForTimeout(450);
  await skipper.click(".cinematic-intro__skip");
  await skipper.waitForTimeout(2600);
  report(
    "SKIP TO HERO",
    await skipper.evaluate(() => {
      const logo = document.querySelector("[data-hero-logo]");
      const rect = logo?.getBoundingClientRect();
      return {
        overlay: Boolean(document.getElementById("cinematic-intro")),
        logoCenter: rect
          ? [
              Math.round(rect.left + rect.width / 2),
              Math.round(rect.top + rect.height / 2),
            ]
          : null,
        h1Opacity: getComputedStyle(document.getElementById("hero-title")).opacity,
        headerOpacity: getComputedStyle(document.querySelector("header")).opacity,
        locked: document.documentElement.classList.contains("intro-locked"),
        session: sessionStorage.getItem("offgrid-intro-seen"),
      };
    }),
  );
  await skipper.close();

  const fallbackPage = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  await fallbackPage.route("**/intro/offgrid-intro.mp4", (route) =>
    route.abort("failed"),
  );
  await fallbackPage.goto(`${BASE}?intro=1`, {
    waitUntil: "domcontentloaded",
  });
  await fallbackPage.waitForTimeout(5000);
  report(
    "FALLBACK",
    await fallbackPage.evaluate(() => {
      const overlay = document.getElementById("cinematic-intro");
      const logo = document.querySelector("[data-hero-logo]");
      const rect = logo?.getBoundingClientRect();
      return {
        overlay: Boolean(overlay),
        overlayPhase: overlay?.dataset.phase ?? null,
        h1Opacity: getComputedStyle(document.getElementById("hero-title")).opacity,
        headerOpacity: getComputedStyle(document.querySelector("header")).opacity,
        logoCenter: rect
          ? [
              Math.round(rect.left + rect.width / 2),
              Math.round(rect.top + rect.height / 2),
            ]
          : null,
        locked: document.documentElement.classList.contains("intro-locked"),
        inert: document.querySelectorAll("[inert]").length,
        session: sessionStorage.getItem("offgrid-intro-seen"),
        videoError: (() => {
          const video = document.querySelector(".cinematic-intro__video");
          return video?.error ? video.error.code : null;
        })(),
      };
    }),
  );
  await fallbackPage.close();

  const reduced = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  await reduced.goto(`${BASE}?intro=1`, { waitUntil: "domcontentloaded" });
  await reduced.waitForTimeout(900);
  report(
    "REDUCED MOTION",
    await reduced.evaluate(() => {
      const overlay = document.getElementById("cinematic-intro");
      const logo = document.querySelector("[data-hero-logo]");
      const rect = logo?.getBoundingClientRect();
      return {
        overlay: Boolean(overlay),
        overlayDisplay: overlay ? getComputedStyle(overlay).display : "missing",
        h1Opacity: getComputedStyle(document.getElementById("hero-title")).opacity,
        logoCenter: rect
          ? [
              Math.round(rect.left + rect.width / 2),
              Math.round(rect.top + rect.height / 2),
            ]
          : null,
        livingSignalDisplay: getComputedStyle(document.querySelector(".living-signal"))
          .display,
        locked: document.documentElement.classList.contains("intro-locked"),
        inert: document.querySelectorAll("[inert]").length,
      };
    }),
  );
  await reduced.close();

  report("ERRORS", errors);
} finally {
  await page.close();
  await browser.close();
}
