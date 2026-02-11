const { chromium } = require("playwright");

const SIM_URL = process.env.ETHOS_SIM_URL || "http://localhost:8000";
const SDCARD_URL = process.env.ETHOS_SDCARD_URL || "/sdcard.zip";
const CDP_URL = process.env.ETHOS_CDP_URL || "";
const HOOK_TIMEOUT_MS = Number(process.env.ETHOS_HOOK_TIMEOUT_MS || 120000);
const RESTORE_TIMEOUT_MS = Number(
  process.env.ETHOS_RESTORE_TIMEOUT_MS || 120000,
);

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

  console.log("Waiting for __ethosSimRestoreBackup hook...");
  await page.waitForFunction(
    () => typeof window.__ethosSimRestoreBackup === "function",
    null,
    { timeout: HOOK_TIMEOUT_MS },
  );

  const preflight = await page.evaluate(async (url) => {
    try {
      const res = await fetch(`/api/download?url=${encodeURIComponent(url)}`);
      const ct = res.headers.get("content-type");
      const len = res.headers.get("content-length");
      let bytes = [];
      if (res.body && res.body.getReader) {
        const reader = res.body.getReader();
        const { value } = await reader.read();
        if (value) bytes = Array.from(value.slice(0, 4));
        try {
          await reader.cancel();
        } catch {}
      } else {
        const buf = await res.arrayBuffer();
        bytes = Array.from(new Uint8Array(buf.slice(0, 4)));
      }
      return { status: res.status, ct, len, bytes };
    } catch (err) {
      return { error: String(err) };
    }
  }, SDCARD_URL);
  console.log("Preflight", preflight);

  await page.waitForTimeout(2000);

  let ok = false;
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    console.log(
      `Restore attempt ${attempt} (timeout ${Math.round(
        RESTORE_TIMEOUT_MS / 1000,
      )}s)...`,
    );
    ok = await page.evaluate(
      async ({ url, timeoutMs }) => {
        const withTimeout = (promise, ms) =>
          new Promise((resolve) => {
            let done = false;
            const timer = setTimeout(() => {
              if (done) return;
              done = true;
              resolve({ ok: false, timeout: true });
            }, ms);
            promise
              .then((value) => {
                if (done) return;
                done = true;
                clearTimeout(timer);
                resolve({ ok: value === true, timeout: false });
              })
              .catch(() => {
                if (done) return;
                done = true;
                clearTimeout(timer);
                resolve({ ok: false, timeout: false });
              });
          });
        try {
          const result = await withTimeout(
            window.__ethosSimRestoreBackup(url),
            timeoutMs,
          );
          return result.ok;
        } catch {
          return false;
        }
      },
      { url: SDCARD_URL, timeoutMs: RESTORE_TIMEOUT_MS },
    );
    if (ok) break;
    await page.waitForTimeout(2000);
  }
  let error = null;
  if (!ok) {
    error = await page.evaluate(() => window.__ethosSimRestoreError || null);
  }
  console.log(
    ok
      ? "Restore completed"
      : `Restore failed after retries${error ? `: ${error}` : ""}`,
  );
  if (ok) {
    try {
      console.log("Reloading sim...");
      await page.reload({ waitUntil: "load" });
    } catch (err) {
      console.log(`Reload failed: ${String(err)}`);
    }
  }
  if (CDP_URL) {
    try {
      await browser.disconnect();
    } catch {}
  } else {
    await browser.close();
  }
  process.exit(ok ? 0 : 1);
})();
