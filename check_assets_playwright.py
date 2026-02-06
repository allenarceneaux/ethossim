#!/usr/bin/env python3
import json
import os
from urllib.parse import quote
from playwright.sync_api import sync_playwright

ROOT = "/Users/arceneah/projects/ethosSim/site/ethos.studio1247.com"
RELEASES_JSON = os.path.join(ROOT, "api", "releases")
BASE_URL = "http://localhost:8000"


def load_release_paths():
    with open(RELEASES_JSON, "r", encoding="utf-8") as f:
        data = json.load(f)

    asset_paths = set()
    icon_paths = set()
    fcc_paths = set()

    for rel in data.get("releases", []):
        tag = rel.get("tag")
        if not tag:
            continue

        for path in rel.get("docs", []):
            asset_paths.add(path)
        for path in rel.get("audio", []):
            asset_paths.add(path)
        for path in rel.get("flash", []):
            asset_paths.add(path)

        luadoc = rel.get("luadoc")
        if luadoc:
            asset_paths.add(luadoc)

        for fw in rel.get("firmwares", []):
            board = fw.get("board")
            if board:
                icon_paths.add(f"{tag}/{board}.png")
            for asset in fw.get("assets", []):
                asset_paths.add(f"{tag}/{asset}")
            if board and fw.get("protocol") == "FCC":
                fcc_paths.add(f"{tag}/{board}_FCC.js")
                fcc_paths.add(f"{tag}/{board}_FCC.wasm")

    all_paths = sorted(asset_paths | icon_paths | fcc_paths)
    return all_paths


def main():
    paths = load_release_paths()
    missing = []

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        console_errors = []
        response_404s = []
        failed_requests = []

        page.on(
            "console",
            lambda msg: (
                console_errors.append(msg.text) if msg.type == "error" else None
            ),
        )
        page.on(
            "response",
            lambda resp: response_404s.append(resp.url) if resp.status == 404 else None,
        )
        page.on("requestfailed", lambda req: failed_requests.append(req.url))

        page.goto(BASE_URL, wait_until="networkidle", timeout=60000)

        request = page.request
        for rel_path in paths:
            url = f"{BASE_URL}/{quote(rel_path)}"
            resp = request.get(url)
            if resp.status != 200:
                missing.append((rel_path, resp.status))

        browser.close()

    print("Missing assets:")
    for rel_path, status in missing:
        print(f"{rel_path} -> {status}")

    print("\nResponse 404s:")
    for url in sorted(set(response_404s)):
        print(url)

    print("\nRequest failed:")
    for url in sorted(set(failed_requests)):
        print(url)

    print("\nConsole errors:")
    for text in console_errors:
        print(text)

    if not missing and not response_404s and not failed_requests and not console_errors:
        print("\nAll assets OK and no console errors.")


if __name__ == "__main__":
    main()
