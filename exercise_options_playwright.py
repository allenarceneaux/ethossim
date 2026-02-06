#!/usr/bin/env python3
import json
import os
from playwright.sync_api import sync_playwright

ROOT = "/Users/arceneah/projects/ethosSim/site/ethos.studio1247.com"
RELEASES_JSON = os.path.join(ROOT, "api", "releases")
BASE_URL = "http://localhost:8000"


def build_routes():
    with open(RELEASES_JSON, "r", encoding="utf-8") as f:
        data = json.load(f)

    routes = []
    seen = set()
    for rel in data.get("releases", []):
        tag = rel.get("tag")
        if not tag:
            continue
        for fw in rel.get("firmwares", []):
            board = fw.get("board")
            protocol = fw.get("protocol")
            if not board or not protocol:
                continue
            route = f"{tag}/{board}_{protocol}"
            if route in seen:
                continue
            seen.add(route)
            routes.append(route)
    return routes


def main():
    routes = build_routes()
    results = []

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()

        for route in routes:
            url = f"{BASE_URL}/{route}"
            response_404s = []
            failed_requests = []
            console_errors = []

            def on_response(resp):
                if resp.status == 404:
                    response_404s.append(resp.url)

            def on_request_failed(req):
                failed_requests.append(req.url)

            def on_console(msg):
                if msg.type == "error":
                    console_errors.append(msg.text)

            page.on("response", on_response)
            page.on("requestfailed", on_request_failed)
            page.on("console", on_console)

            page.goto(url, wait_until="networkidle", timeout=60000)

            if response_404s or failed_requests or console_errors:
                results.append(
                    {
                        "route": route,
                        "response_404s": sorted(set(response_404s)),
                        "request_failed": sorted(set(failed_requests)),
                        "console_errors": console_errors,
                    }
                )

            page.remove_listener("response", on_response)
            page.remove_listener("requestfailed", on_request_failed)
            page.remove_listener("console", on_console)

        browser.close()

    print(json.dumps({"errors": results}, indent=2))


if __name__ == "__main__":
    main()
