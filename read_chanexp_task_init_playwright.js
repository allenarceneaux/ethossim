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

  const result = await page.evaluate(() => {
    const mod = window.__ethosSimModule || window.Module;
    const FS = mod.FS;

    const list = (path) => {
      try {
        return FS.readdir(path).filter((e) => e !== "." && e !== "..");
      } catch {
        return [];
      }
    };

    const read = (path) => {
      try {
        return FS.readFile(path, { encoding: "utf8" });
      } catch {
        return null;
      }
    };

    const boards = list("/persist");
    const outputs = [];

    for (const board of boards) {
      const base = `/persist/${board}`;
      const radioPath = `${base}/logs/chanexp_task_init.txt`;
      const data = read(radioPath);
      if (data) {
        outputs.push({ path: radioPath, data });
      }
    }

    const fallback = read("/LOGS/chanexp_task_init.txt") || read("/logs/chanexp_task_init.txt");
    if (fallback) {
      outputs.push({ path: "LOGS:/chanexp_task_init.txt", data: fallback });
    }

    return outputs;
  });

  if (!result.length) {
    console.log("No chanexp task init marker found.");
  } else {
    for (const entry of result) {
      console.log(`\n==== ${entry.path} ====`);
      console.log(entry.data);
    }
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
