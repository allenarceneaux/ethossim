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
      console.log(`No existing page, opening ${SIM_URL}`);
      const context = contexts[0] || (await browser.newContext());
      page = await context.newPage();
      await page.goto(SIM_URL, { waitUntil: "load" });
    }
  } else {
    console.log("Launching Chromium (no CDP)...");
    browser = await chromium.launch({ headless: false });
    page = await browser.newPage();
    await page.goto(SIM_URL, { waitUntil: "load" });
  }

  console.log(`Using page: ${page.url()}`);
  console.log("Waiting for __ethosSimExports...");
  await page.waitForFunction(
    () => typeof window.__ethosSimExports === "object" && window.__ethosSimExports,
    null,
    { timeout: HOOK_TIMEOUT_MS },
  );

  const data = await page.evaluate(() => {
    const all = window.__ethosSimExportsAll || {};
    const moduleKeys = Array.isArray(all.module) ? all.module : [];
    const asmKeys = Array.isArray(all.asm) ? all.asm : [];
    const keys = [...moduleKeys, ...asmKeys].filter(
      (k, i, self) => self.indexOf(k) === i,
    );
    return { total: keys.length, keys };
  });

  console.log(`Total exports: ${data.total}`);
  for (const key of data.keys) {
    console.log(key);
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
