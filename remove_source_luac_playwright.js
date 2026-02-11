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
    const outputs = [];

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

    const removeRecursive = (path) => {
      if (!exists(path)) {
        outputs.push({ path, removed: false, missing: true });
        return;
      }
      try {
        const stat = FS.stat(path);
        if (FS.isDir(stat.mode)) {
          const entries = FS.readdir(path).filter(
            (e) => e !== "." && e !== "..",
          );
          for (const entry of entries) {
            removeRecursive(`${path}/${entry}`);
          }
          FS.rmdir(path);
          outputs.push({ path, removed: true, type: "dir" });
          return;
        }
        FS.unlink(path);
        outputs.push({ path, removed: true, type: "file" });
      } catch (err) {
        outputs.push({ path, removed: false, error: String(err) });
      }
    };

    let boards = [];
    try {
      boards = FS.readdir("/persist").filter((e) => e !== "." && e !== "..");
    } catch (err) {
      outputs.push({ path: "/persist", removed: false, error: String(err) });
    }

    for (const board of boards) {
      const base = `/persist/${board}`;
      removeRecursive(`${base}/scripts/source/main.luac`);
      removeRecursive(`${base}/scripts/source/main.lua`);
      removeRecursive(`${base}/scripts/source/chanexp`);
      removeRecursive(`${base}/scripts/widget-chexp`);
      removeRecursive(`${base}/logs/chanexp_init.txt`);
      removeRecursive(`${base}/scripts/task/chanexp`);
      removeRecursive(`${base}/scripts/task/main.luac`);
    }

    return outputs;
  });

  for (const item of result) {
    const status = item.removed
      ? "removed"
      : item.missing
        ? "missing"
        : "error";
    const detail = item.error ? ` (${item.error})` : "";
    console.log(`${status}: ${item.path}${detail}`);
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
