#!/usr/bin/env python3
import argparse
import os
import zipfile


def add_dir_to_zip(zip_handle, source_dir):
    for root, _, files in os.walk(source_dir):
        for filename in files:
            full_path = os.path.join(root, filename)
            rel_path = os.path.relpath(full_path, source_dir)
            zip_handle.write(full_path, rel_path)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("sdcard_dir", help="Path to the SD card directory to zip")
    parser.add_argument(
        "--output",
        default="/Users/arceneah/projects/ethosSim/site/ethos.studio1247.com/sdcard.zip",
        help="Output zip path",
    )
    args = parser.parse_args()

    if not os.path.isdir(args.sdcard_dir):
        raise SystemExit(f"Not a directory: {args.sdcard_dir}")

    os.makedirs(os.path.dirname(args.output), exist_ok=True)
    with zipfile.ZipFile(
        args.output, "w", compression=zipfile.ZIP_DEFLATED
    ) as zip_handle:
        add_dir_to_zip(zip_handle, args.sdcard_dir)

    print(f"Wrote {args.output}")


if __name__ == "__main__":
    main()
