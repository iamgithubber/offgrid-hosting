import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const QA_URL = `${BASE}${BASE.includes("?") ? "&" : "?"}intro=0`;
const browser = await chromium.launch();
const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function run(name, viewport, openMenu = false) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  await page.goto(QA_URL, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({ content: "nextjs-portal { display:none !important; }" });
  await page.waitForTimeout(400);
  await page.evaluate(async () => {
    const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    for (const id of ["events", "sound", "about", "artists", "instagram"]) {
      const section = document.getElementById(id);
      if (!section) continue;
      window.scrollTo({ top: section.offsetTop - 90, behavior: "instant" });
      await pause(350);
    }
    window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" });
    await pause(450);
    window.scrollTo({ top: 0, behavior: "instant" });
    await pause(350);
  });

  if (openMenu) {
    await page.getByRole("button", { name: /menu/i }).click();
    await page.waitForTimeout(350);
  }

  const results = await new AxeBuilder({ page }).withTags(tags).analyze();
  console.log(`\n=== ${name} (${viewport.width}) ===`);
  if (results.violations.length === 0) {
    console.log("No WCAG A/AA violations found.");
  }
  for (const violation of results.violations) {
    console.log(`\n[${violation.impact}] ${violation.id}: ${violation.help}`);
    for (const node of violation.nodes.slice(0, 6)) {
      console.log("  target:", node.target.join(" "));
      console.log("  ", node.failureSummary?.replace(/\n/g, " ").slice(0, 220));
    }
  }
  await context.close();
}

async function runTickets(name, viewport) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  await page.goto(`${BASE}/tickets`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({ content: "nextjs-portal { display:none !important; }" });
  await page.waitForTimeout(400);

  const results = await new AxeBuilder({ page }).withTags(tags).analyze();
  console.log(`\n=== Tickets ${name} (${viewport.width}) ===`);
  if (results.violations.length === 0) {
    console.log("No WCAG A/AA violations found.");
  }
  for (const violation of results.violations) {
    console.log(`\n[${violation.impact}] ${violation.id}: ${violation.help}`);
    for (const node of violation.nodes.slice(0, 6)) {
      console.log("  target:", node.target.join(" "));
      console.log("  ", node.failureSummary?.replace(/\n/g, " ").slice(0, 220));
    }
  }
  await context.close();
}

async function runIntro() {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();
  await page.goto(`${BASE}?intro=1`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".cinematic-intro__video", { timeout: 4000 });
  await page.waitForTimeout(700);

  const results = await new AxeBuilder({ page }).withTags(tags).analyze();
  console.log(`\n=== Cinematic intro (1440) ===`);
  if (results.violations.length === 0) {
    console.log("No WCAG A/AA violations found.");
  }
  for (const violation of results.violations) {
    console.log(`\n[${violation.impact}] ${violation.id}: ${violation.help}`);
    for (const node of violation.nodes.slice(0, 6)) {
      console.log("  target:", node.target.join(" "));
      console.log("  ", node.failureSummary?.replace(/\n/g, " ").slice(0, 220));
    }
  }
  await context.close();
}

try {
  await run("Desktop", { width: 1440, height: 900 });
  await run("Mobile", { width: 390, height: 844 });
  await run("Mobile menu", { width: 390, height: 844 }, true);
  await run("Tablet", { width: 768, height: 1024 });
  await runTickets("desktop", { width: 1440, height: 900 });
  await runTickets("mobile", { width: 390, height: 844 });
  await runIntro();
} finally {
  await browser.close();
}
