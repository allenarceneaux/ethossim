/*
 *   Copyright (c) 2026 LexisNexis
 *   All rights reserved.
 */
const { chromium } = require("playwright");

const SIM_URL = process.env.ETHOS_SIM_URL || "http://localhost:8000";
const CDP_URL = process.env.ETHOS_CDP_URL || "";
const SCALES = (process.env.NUDGE_SCALES || "0.35,0.3,0.25,0.2,0.15,0.12,0.1,0.08,0.06,0.05,0.04,0.03")
  .split(",")
  .map((s) => Number(s.trim()))
  .filter((n) => !Number.isNaN(n) && n > 0);

const KEY_TOGGLE = process.env.TOGGLE_KEY || "c";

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

  const getStickRect = async () =>
    page.evaluate(() => {
      const sticks = Array.from(document.querySelectorAll("app-stick svg"));
      const el = sticks[1] || sticks[0] || null;
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.x, y: r.y, w: r.width, h: r.height };
    });

  const readChannels = async () =>
    page.evaluate(() => {
      const ch = window.__ethosSimChannels;
      return Array.isArray(ch) ? ch.slice(0, 16) : null;
    });

  const swingStick = async (scale, dir) => {
    const rect = await getStickRect();
    if (!rect) return false;
    const cx = rect.x + rect.w / 2;
    const cy = rect.y + rect.h / 2;
    const dx = rect.w * scale * dir;
    const dy = rect.h * scale * dir;
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx + dx, cy + dy, { steps: 3 });
    await page.mouse.move(cx, cy, { steps: 3 });
    await page.mouse.up();
    return true;
  };

  const toggle = async () => {
    await page.keyboard.press(KEY_TOGGLE);
  };

  await page.mouse.click(10, 10);
  await page.waitForTimeout(200);

  console.log("Testing nudge scales:");
  for (const scale of SCALES) {
    const before = await readChannels();
    if (!before) {
      console.log(`scale ${scale}: no channels available`);
      continue;
    }
    await toggle();
    await swingStick(scale, 1);
    await page.waitForTimeout(200);
    const after = await readChannels();

    const ch8 = before[7];
    const ch9 = before[8];
    const ch8b = after ? after[7] : null;
    const ch9b = after ? after[8] : null;
    const changed = ch8b !== ch8 || ch9b !== ch9;

    console.log(
      `scale ${scale}: CH8 ${ch8} -> ${ch8b}, CH9 ${ch9} -> ${ch9b} ${
        changed ? "changed" : "no-change"
      }`,
    );

    if (!changed) {
      console.log(`\nThreshold reached: scale ${scale} produced no change.`);
      break;
    }

    await toggle();
    await swingStick(scale, -1);
    await page.waitForTimeout(200);
  }

  if (CDP_URL) {
    try {
      await browser.disconnect();
    } catch {}
  } else {
    await browser.close();
  }
  process.exit(0);
})();
