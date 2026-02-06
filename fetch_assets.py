#!/usr/bin/env python3
import json
import os
import re
import ssl
import urllib.request
from urllib.parse import quote
from urllib.error import HTTPError, URLError

ROOT = "/Users/arceneah/projects/ethosSim/site/ethos.studio1247.com"
MAIN_JS = os.path.join(ROOT, "main-7FERIQER.js")
RELEASES_JSON = os.path.join(ROOT, "api", "releases")
BASE_URL = "https://ethos.studio1247.com"


def download(url, dest_path, timeout=120, retries=2, allow_html=False):
    os.makedirs(os.path.dirname(dest_path), exist_ok=True)
    attempt = 0
    while True:
        try:
            req = urllib.request.Request(
                url,
                headers={
                    "User-Agent": "Mozilla/5.0",
                    "Accept": "*/*",
                },
            )
            context = ssl._create_unverified_context()
            with urllib.request.urlopen(req, timeout=timeout, context=context) as resp:
                content_type = resp.headers.get("Content-Type", "")
                first_chunk = resp.read(4096)
                if not allow_html and first_chunk[:15].lower().startswith(
                    b"<!doctype html"
                ):
                    return False
                if not allow_html and "text/html" in content_type:
                    return False
                with open(dest_path, "wb") as f:
                    f.write(first_chunk)
                    while True:
                        chunk = resp.read(1024 * 1024)
                        if not chunk:
                            break
                        f.write(chunk)
            return True
        except (HTTPError, URLError, TimeoutError):
            attempt += 1
            if attempt > retries:
                return False


def download_if_missing(url, dest_path, missing_list):
    if os.path.exists(dest_path):
        return True
    if download(url, dest_path):
        return True
    missing_list.append(dest_path)
    return False


def iter_html_assets(html_text):
    for match in re.finditer(r"(?:src|href)=[\"']([^\"']+)[\"']", html_text):
        asset = match.group(1)
        if asset.startswith(("http://", "https://", "//", "data:", "#")):
            continue
        yield asset


def normalize_asset_name(raw_name):
    if not raw_name:
        return None
    if "${" in raw_name:
        return None
    name = raw_name.split("?", 1)[0].split("#", 1)[0]
    if name.startswith(("http://", "https://", "//", "data:")):
        return None
    return name.lstrip("/")


with open(MAIN_JS, "r", encoding="utf-8") as f:
    js = f.read()

names = set()
extra_files = set()
for match in re.finditer(r"[\"']([^\"']+\.(?:png|svg))[\"']", js):
    name = normalize_asset_name(match.group(1))
    if name:
        names.add(name)
for match in re.finditer(r"[\"']([^\"']+\.zip)[\"']", js):
    name = normalize_asset_name(match.group(1))
    if name:
        extra_files.add(name)

release_icons = set()
release_files = set()
luadoc_paths = []
fcc_assets = []
try:
    with open(RELEASES_JSON, "r", encoding="utf-8") as f:
        data = json.load(f)
    for rel in data.get("releases", []):
        tag = rel.get("tag")
        if not tag:
            continue
        for path in rel.get("docs", []):
            release_files.add(path)
        for path in rel.get("audio", []):
            release_files.add(path)
        for path in rel.get("flash", []):
            release_files.add(path)
        luadoc = rel.get("luadoc")
        if luadoc:
            luadoc_paths.append(luadoc)
        for fw in rel.get("firmwares", []):
            board = fw.get("board")
            if board:
                release_icons.add((tag, board))
            else:
                radio = fw.get("name")
                if radio:
                    release_icons.add((tag, radio))
            for asset in fw.get("assets", []):
                release_files.add(f"{tag}/{asset}")
            protocol = fw.get("protocol")
            if board and protocol == "FCC":
                fcc_assets.append(f"{tag}/{board}_FCC.js")
                fcc_assets.append(f"{tag}/{board}_FCC.wasm")
except Exception as exc:
    print("Failed to read releases JSON:", exc)

missing = []
missing_release_files = []
missing_fcc_assets = []

for name in sorted(names):
    local_path = os.path.join(ROOT, name)
    if os.path.exists(local_path):
        continue
    url_name = quote(name)
    if download(f"{BASE_URL}/{url_name}", local_path):
        continue
    if download(f"{BASE_URL}/assets/{url_name}", local_path):
        continue
    missing.append(name)

for tag, radio in sorted(release_icons):
    filename = f"{radio}.png"
    local_path = os.path.join(ROOT, tag, filename)
    if os.path.exists(local_path):
        continue
    url_filename = quote(filename)
    if not download(f"{BASE_URL}/{quote(tag)}/{url_filename}", local_path):
        if not download(f"{BASE_URL}/assets/{quote(tag)}/{url_filename}", local_path):
            if download(f"{BASE_URL}/assets/{url_filename}", local_path):
                continue
            if tag != "1.6.4":
                fallback_path = os.path.join(ROOT, "1.6.4", filename)
                if os.path.exists(fallback_path):
                    os.makedirs(os.path.dirname(local_path), exist_ok=True)
                    with open(fallback_path, "rb") as src, open(
                        local_path, "wb"
                    ) as dst:
                        dst.write(src.read())
                    continue
            if len(missing) < 50:
                missing.append(f"{tag}/{filename}")

for rel_path in sorted(release_files):
    local_path = os.path.join(ROOT, rel_path)
    if os.path.exists(local_path):
        continue
    if not download(f"{BASE_URL}/{quote(rel_path)}", local_path):
        missing_release_files.append(rel_path)

for rel_path in sorted(extra_files):
    local_path = os.path.join(ROOT, rel_path)
    if os.path.exists(local_path):
        continue
    download(f"{BASE_URL}/{quote(rel_path)}", local_path)

for rel_path in sorted(set(fcc_assets)):
    local_path = os.path.join(ROOT, rel_path)
    if os.path.exists(local_path):
        continue
    if not download(f"{BASE_URL}/{quote(rel_path)}", local_path):
        missing_fcc_assets.append(rel_path)

for rel_path in luadoc_paths:
    local_path = os.path.join(ROOT, rel_path)
    if download(f"{BASE_URL}/{quote(rel_path)}", local_path, allow_html=True):
        try:
            with open(local_path, "r", encoding="utf-8") as f:
                html = f.read()
            base_dir = os.path.dirname(rel_path)
            for asset in iter_html_assets(html):
                asset_path = os.path.normpath(os.path.join(base_dir, asset))
                if asset_path.startswith(".."):
                    continue
                asset_path = asset_path.lstrip("/")
                download(
                    f"{BASE_URL}/{quote(asset_path)}", os.path.join(ROOT, asset_path)
                )
        except OSError:
            pass

if missing:
    print("Missing images (sample):", ", ".join(missing[:20]))
else:
    print("All referenced images downloaded.")

if missing_release_files:
    print("Missing release files (sample):", ", ".join(missing_release_files[:20]))

if missing_fcc_assets:
    print("Missing FCC assets (sample):", ", ".join(missing_fcc_assets[:20]))
