/*
 *   Copyright (c) 2026 LexisNexis
 *   All rights reserved.
 */
const { chromium } = require("playwright");

const SIM_URL = process.env.ETHOS_SIM_URL || "http://localhost:8000";
const CDP_URL = process.env.ETHOS_CDP_URL || "";
const HOOK_TIMEOUT_MS = Number(process.env.ETHOS_HOOK_TIMEOUT_MS || 120000);

(async () => {
  let browser;
  let page;
  if (CDP_URL) {
    console.log(`Connecting to CDP: ${CDP_URL}`);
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

  await page.waitForTimeout(1000);

  const data = await page.evaluate(() => {
    const selectors = [
      "app-stick",
      "app-stick svg",
      "app-pot",
      "app-switch",
      "app-function-switch",
      "canvas",
      "app-controls",
      "app-simulator",
      "app-root",
    ];
    const counts = {};
    for (const sel of selectors) {
      counts[sel] = document.querySelectorAll(sel).length;
    }

    const stick = document.querySelector("app-stick");
    const stickSvg = document.querySelector("app-stick svg");
    const stickInfo = (el) => {
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      return {
        tag: el.tagName,
        className: el.className,
        rect: {
          x: rect.x,
          y: rect.y,
          width: rect.width,
          height: rect.height,
        },
      };
    };

    return {
      counts,
      stick: stickInfo(stick),
      stickSvg: stickInfo(stickSvg),
    };
  });

  console.log(JSON.stringify(data, null, 2));

  if (CDP_URL) {
    try {
      await browser.disconnect();
    } catch {}
  } else {
    await browser.close();
  }
  process.exit(0);
})();
