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
    const removed = [];
    const missing = [];
    const errors = [];

    const listPersist = () => {
      try {
        return FS.readdir("/persist").filter((e) => e !== "." && e !== "..");
      } catch (err) {
        errors.push({ path: "/persist", error: String(err) });
        return [];
      }
    };

    const exists = (path) => {
      if (FS.analyzePath) {
        return FS.analyzePath(path).exists;
      }
      try {
        FS.stat(path);
        return true;
      } catch {
        return false;
      }
    };

    const removeFile = (path) => {
      if (!exists(path)) {
        missing.push(path);
        return;
      }
      try {
        FS.unlink(path);
        removed.push(path);
      } catch (err) {
        errors.push({ path, error: String(err) });
      }
    };

    const entries = listPersist();
    const boards = entries.map((entry) => `/persist/${entry}`);
    for (const base of boards) {
      removeFile(`${base}/scripts/task/main.luac`);
      removeFile(`${base}/scripts/task/chanexp/main.luac`);
    }

    return { boards, removed, missing, errors };
  });

  console.log("Boards:", result.boards);
  for (const path of result.removed) {
    console.log(`removed: ${path}`);
  }
  for (const path of result.missing) {
    console.log(`missing: ${path}`);
  }
  for (const item of result.errors) {
    console.log(`error: ${item.path} (${item.error})`);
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
