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
  console.log("Waiting for Emscripten FS...");
  await page.waitForFunction(
    () => {
      const mod = window.__ethosSimModule || window.Module;
      return Boolean(mod && mod.FS);
    },
    null,
    { timeout: HOOK_TIMEOUT_MS },
  );

  const info = await page.evaluate(() => {
    const mod = window.__ethosSimModule || window.Module || {};
    const direct = {
      __ethosSimBoard: window.__ethosSimBoard,
      moduleBoard: mod.board,
      moduleConfig: mod.config && mod.config.board,
      moduleSettings: mod.settings && mod.settings.board,
    };

    const lsKeys = [];
    const lsValues = {};
    try {
      for (let i = 0; i < localStorage.length; i += 1) {
        const key = localStorage.key(i);
        if (!key) continue;
        if (/board/i.test(key)) {
          lsKeys.push(key);
          lsValues[key] = localStorage.getItem(key);
        }
      }
    } catch (err) {
      lsKeys.push(`__ERROR__ ${String(err)}`);
    }

    const globals = Object.keys(window).filter((k) => /board/i.test(k));
    const candidates = {};
    for (const key of globals) {
      try {
        const value = window[key];
        if (typeof value === "string" || typeof value === "number") {
          candidates[key] = value;
        }
      } catch {}
    }

    return { direct, lsKeys, lsValues, globals: globals.slice(0, 200), candidates };
  });

  console.log(JSON.stringify(info, null, 2));

  if (CDP_URL) {
    try {
      await browser.disconnect();
    } catch {}
  } else {
    await browser.close();
  }
  process.exit(0);
})();
