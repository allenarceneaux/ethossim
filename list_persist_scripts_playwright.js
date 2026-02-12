/*
 *   Copyright (c) 2026 LexisNexis
 *   All rights reserved.
 */
const { chromium } = require("playwright");

const SIM_URL = process.env.ETHOS_SIM_URL || "http://localhost:8000";
const CDP_URL = process.env.ETHOS_CDP_URL || "";
const HOOK_TIMEOUT_MS = Number(process.env.ETHOS_HOOK_TIMEOUT_MS || 120000);
const MAX_DEPTH = Number(process.env.ETHOS_LIST_DEPTH || 3);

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

  const result = await page.evaluate((maxDepth) => {
    const mod = window.__ethosSimModule || window.Module;
    const FS = mod.FS;

    const walk = (path, depth) => {
      const entries = [];
      if (depth > maxDepth) return entries;
      try {
        const items = FS.readdir(path).filter((e) => e !== "." && e !== "..");
        for (const item of items) {
          const itemPath = `${path}/${item}`;
          let isDir = false;
          try {
            const stat = FS.stat(itemPath);
            isDir = FS.isDir(stat.mode);
          } catch {
            isDir = false;
          }
          entries.push({ path: itemPath, isDir });
          if (isDir) {
            entries.push(...walk(itemPath, depth + 1));
          }
        }
      } catch (err) {
        entries.push({ path, error: String(err) });
      }
      return entries;
    };

    let boards = [];
    try {
      boards = FS.readdir("/persist").filter((e) => e !== "." && e !== "..");
    } catch (err) {
      return { error: String(err) };
    }

    const output = {};
    for (const board of boards) {
      const base = `/persist/${board}/scripts`;
      output[board] = walk(base, 0);
    }
    return { boards, output };
  }, MAX_DEPTH);

  if (result.error) {
    console.log(`Error: ${result.error}`);
  } else {
    for (const board of result.boards) {
      console.log(`--- ${board}`);
      for (const entry of result.output[board]) {
        if (entry.error) {
          console.log(`error: ${entry.path} (${entry.error})`);
        } else {
          console.log(`${entry.isDir ? "dir" : "file"}: ${entry.path}`);
        }
      }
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
