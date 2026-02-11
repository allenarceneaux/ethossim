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

  const payload = await page.evaluate(() => {
    const mod = window.__ethosSimModule || window.Module;
    const FS = mod.FS;

    const tryRead = (path) => {
      try {
        const data = FS.readFile(path, { encoding: "utf8" });
        return { path, ok: true, data };
      } catch (err) {
        return { path, ok: false, error: String(err) };
      }
    };

    const list = (path) => {
      try {
        return FS.readdir(path).filter((e) => e !== "." && e !== "..");
      } catch {
        return [];
      }
    };

    const boards = list("/persist");
    const results = [];

    const commonPaths = [
      "/LOGS/lua.log",
      "/LOGS/lua.txt",
      "/LOGS/ethos.log",
      "/LOGS/script.log",
      "/LOGS/system.log",
      "/logs/lua.log",
      "/logs/lua.txt",
      "/logs/ethos.log",
    ];

    for (const p of commonPaths) {
      results.push(tryRead(p));
    }

    for (const board of boards) {
      const base = `/persist/${board}`;
      const logCandidates = [
        `${base}/logs/lua.log`,
        `${base}/logs/lua.txt`,
        `${base}/logs/ethos.log`,
        `${base}/logs/script.log`,
        `${base}/logs/system.log`,
      ];
      for (const p of logCandidates) {
        results.push(tryRead(p));
      }
    }

    return results;
  });

  const readable = payload.filter((r) => r.ok && r.data && r.data.trim());
  if (!readable.length) {
    console.log("No readable logs found.");
  } else {
    for (const entry of readable) {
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
