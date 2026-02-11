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

  const snapshot = await page.evaluate(() => {
    const mod = window.__ethosSimModule || window.Module;
    const FS = mod.FS;

    const safeList = (path) => {
      try {
        return FS.readdir(path).filter((e) => e !== "." && e !== "..");
      } catch (err) {
        return { error: String(err) };
      }
    };

    const boards = safeList("/persist");
    const scriptsRoot = safeList("/scripts");
    const taskRoot = safeList("/scripts/task");

    const perBoard = Array.isArray(boards)
      ? boards.map((board) => {
          const base = `/persist/${board}`;
          return {
            board,
            scripts: safeList(`${base}/scripts`),
            task: safeList(`${base}/scripts/task`),
            source: safeList(`${base}/scripts/source`),
            widgets: safeList(`${base}/scripts/widget-chexp`),
            sourceChanexp: safeList(`${base}/scripts/source/chanexp`),
            logs: safeList(`${base}/logs`),
          };
        })
      : [];

    return {
      boards,
      scriptsRoot,
      taskRoot,
      perBoard,
    };
  });

  console.log(JSON.stringify(snapshot, null, 2));

  if (CDP_URL) {
    try {
      await browser.disconnect();
    } catch {}
  } else {
    await browser.close();
  }
  process.exit(0);
})();
