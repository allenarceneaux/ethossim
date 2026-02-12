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
    const readText = (path) => {
      try {
        const raw = FS.readFile(path, { encoding: "utf8" });
        return raw;
      } catch (err) {
        return `__ERROR__ ${String(err)}`;
      }
    };
    const listDir = (path) => {
      try {
        return FS.readdir(path).filter((e) => e !== "." && e !== "..");
      } catch (err) {
        return [`__ERROR__ ${String(err)}`];
      }
    };

    let boards = [];
    try {
      boards = FS.readdir("/persist").filter((e) => e !== "." && e !== "..");
    } catch (err) {
      return { error: String(err) };
    }

    const details = {};
    for (const board of boards) {
      const base = `/persist/${board}`;
      details[board] = {
        taskDir: listDir(`${base}/scripts/task`),
        chanexpDir: listDir(`${base}/scripts/task/chanexp`),
        appChanexpDir: listDir(`${base}/scripts/chanexp`),
        appScriptinfo: readText(`${base}/scripts/chanexp/scriptinfo.json`),
        memstatusDir: listDir(`${base}/scripts/memstatus`),
        memstatusScriptinfo: readText(
          `${base}/scripts/memstatus/scriptinfo.json`,
        ),
        memstatusMain: readText(`${base}/scripts/memstatus/main.lua`),
        scriptinfo: readText(`${base}/scripts/task/chanexp/scriptinfo.json`),
        mainLua: readText(`${base}/scripts/task/chanexp/main.lua`),
        taskMain: readText(`${base}/scripts/task/main.lua`),
      };
    }
    return { boards, details };
  });

  if (result.error) {
    console.log(`Error: ${result.error}`);
  } else {
    console.log("Boards:", result.boards);
    for (const [board, info] of Object.entries(result.details)) {
      console.log(`--- ${board}`);
      console.log("taskDir:", info.taskDir);
      console.log("chanexpDir:", info.chanexpDir);
      console.log("appChanexpDir:", info.appChanexpDir);
      console.log("appScriptinfo:", info.appScriptinfo);
      console.log("memstatusDir:", info.memstatusDir);
      console.log("memstatusScriptinfo:", info.memstatusScriptinfo);
      console.log("memstatusMain:", info.memstatusMain);
      console.log("scriptinfo:", info.scriptinfo);
      console.log("main.lua:", info.mainLua.slice(0, 200));
      console.log("task/main.lua:", info.taskMain.slice(0, 200));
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
