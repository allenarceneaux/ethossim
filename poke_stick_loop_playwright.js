/*
 *   Copyright (c) 2026 LexisNexis
 *   All rights reserved.
 */
const { chromium } = require("playwright");

const SIM_URL = process.env.ETHOS_SIM_URL || "http://localhost:8000";
const CDP_URL = process.env.ETHOS_CDP_URL || "";
const INTERVAL_MS = Number(process.env.STICKPOKE_INTERVAL_MS || 1000);
const NUDGE_SCALE = Number(process.env.STICKPOKE_NUDGE_SCALE || 0.35);

(async () => {
  let browser;
  let page;
  if (CDP_URL) {
    browser = await chromium.connectOverCDP(CDP_URL);
    const contexts = browser.contexts();
    for (const context of contexts) {
      for (const p of context.pages()) {
        if (p.url().startsWith(SIM_URL)) {
          page = p;
          break;
        }
      }
      if (page) break;
    }
    if (!page) {
      const context = contexts[0] || (await browser.newContext());
      page = await context.newPage();
      await page.goto(SIM_URL, { waitUntil: "load" });
    }
  } else {
    browser = await chromium.launch({ headless: false });
    page = await browser.newPage();
    await page.goto(SIM_URL, { waitUntil: "load" });
  }

  const getRect = async () =>
    page.evaluate(() => {
      const sticks = Array.from(document.querySelectorAll("app-stick svg"));
      const el = sticks[1] || sticks[0] || null;
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.x, y: r.y, w: r.width, h: r.height };
    });

  let swingFlip = false;

  const poke = async () => {
    const rect = await getRect();
    if (!rect) {
      return;
    }
    const cx = rect.x + rect.w / 2;
    const cy = rect.y + rect.h / 2;
    const dx = rect.w * NUDGE_SCALE;
    const dy = rect.h * NUDGE_SCALE;
    const dir = swingFlip ? -1 : 1;
    swingFlip = !swingFlip;
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx + dx * dir, cy + dy * dir, { steps: 3 });
    await page.mouse.move(cx, cy, { steps: 3 });
    await page.mouse.up();
  };

  console.log(`Stick poke loop running every ${INTERVAL_MS}ms...`);
  setInterval(() => {
    poke().catch(() => {});
  }, INTERVAL_MS);
})();
