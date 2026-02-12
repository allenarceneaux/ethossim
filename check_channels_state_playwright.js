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

  await page.waitForFunction(
    () => typeof window.__ethosSimChannels !== "undefined",
    null,
    { timeout: HOOK_TIMEOUT_MS },
  );

  const sample = async (label) => {
    const data = await page.evaluate(() => ({
      at: window.__ethosSimChannelsAt || null,
      path: window.__ethosSimChannelsPath || null,
      channels: Array.isArray(window.__ethosSimChannels)
        ? window.__ethosSimChannels.slice(0, 16)
        : null,
    }));
    console.log(label, data);
  };

  await sample("t0");
  await page.waitForTimeout(2000);
  await sample("t2s");

  if (CDP_URL) {
    try {
      await browser.disconnect();
    } catch {}
  } else {
    await browser.close();
  }
  process.exit(0);
})();
