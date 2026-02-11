#!/usr/bin/env python3
import hashlib
import json
import shutil
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SDCARD_ZIP = ROOT / "sdcard.zip"
SITE_ZIP = ROOT / "site/ethos.studio1247.com/sdcard.zip"
SCRIPT_DIR = ROOT / "scripts/channel_exporter"
TASK_SCRIPT = ROOT / "scripts/channel_exporter/task.lua"
APP_DIR = "scripts/chanexp"

SCRIPT_FILES = [
    ("scripts/", None, None),
    (f"{APP_DIR}/", None, None),
    (f"{APP_DIR}/main.lua", TASK_SCRIPT, None),
    (f"{APP_DIR}/scriptinfo.json", None, "__APP_SCRIPTINFO__"),
]


def rebuild_zip(zip_path: Path) -> None:
    script_bytes = TASK_SCRIPT.read_bytes()
    script_hash = hashlib.sha256(script_bytes).hexdigest()
    app_scriptinfo = {
        "name": "Channel Exporter",
        "key": script_hash[:8],
        "version": "1.0.0",
        "path": "chanexp",
        "hash": script_hash,
    }
    app_scriptinfo_content = json.dumps(app_scriptinfo, separators=(",", ":"))
    tmp_path = zip_path.with_suffix(".tmp.zip")
    with zipfile.ZipFile(zip_path, "r") as src, zipfile.ZipFile(
        tmp_path, "w", compression=zipfile.ZIP_DEFLATED
    ) as dst:
        for info in src.infolist():
            name = info.filename
            if name.startswith("scripts/channel_exporter/"):
                continue
            if name.startswith("scripts/task/"):
                continue
            if name.startswith("scripts/chanexp/"):
                continue
            if name.startswith("scripts/source/"):
                continue
            if name.startswith("scripts/widget-chexp/"):
                continue
            if name in {
                "scripts/",
                "scripts/channel_exporter/",
                "scripts/chanexp/",
                "scripts/source/",
                "scripts/widget-chexp/",
            }:
                continue
            data = src.read(name)
            dst.writestr(info, data)
        for name, src_path, content in SCRIPT_FILES:
            if name.endswith("/"):
                dst.writestr(name, "")
            elif content == "__APP_SCRIPTINFO__":
                dst.writestr(name, app_scriptinfo_content)
            else:
                dst.write(src_path, name)
    shutil.move(tmp_path, zip_path)


def main() -> int:
    if not SDCARD_ZIP.exists():
        print(f"Missing {SDCARD_ZIP}")
        return 1
    if not SCRIPT_DIR.exists():
        print(f"Missing {SCRIPT_DIR}")
        return 1
    rebuild_zip(SDCARD_ZIP)
    SITE_ZIP.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(SDCARD_ZIP, SITE_ZIP)
    print(f"Updated {SDCARD_ZIP}")
    print(f"Copied to {SITE_ZIP}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
