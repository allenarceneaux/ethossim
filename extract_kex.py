#!/usr/bin/env python3
"""Heuristic extractor for RealFlight .kex assets.

This scans the KEX file for embedded resources and common compressed streams
and writes any detected assets to an output folder.
"""

from __future__ import annotations

import argparse
import hashlib
import re
import struct
import zlib
from pathlib import Path


SIGNATURES = {
    b"glTF": "glb",
    b"PNG\r\n\x1a\n": "png",
    b"\xff\xd8\xff": "jpg",
    b"DDS ": "dds",
    b"BM": "bmp",
}

ZLIB_HEADERS = (b"\x78\x9c", b"\x78\x01", b"\x78\xda")


def sha1_hex(data: bytes) -> str:
    return hashlib.sha1(data).hexdigest()[:12]


def write_blob(out_dir: Path, name: str, data: bytes) -> Path:
    out_dir.mkdir(parents=True, exist_ok=True)
    target = out_dir / name
    target.write_bytes(data)
    return target


def extract_glb(data: bytes, start: int) -> tuple[bytes, int] | None:
    if data[start : start + 4] != b"glTF":
        return None
    if start + 12 > len(data):
        return None
    length = struct.unpack_from("<I", data, start + 8)[0]
    end = start + length
    if length < 12 or end > len(data):
        return None
    return data[start:end], end


def extract_png(data: bytes, start: int) -> tuple[bytes, int] | None:
    end_marker = b"\xaeB`\x82"
    end = data.find(end_marker, start)
    if end == -1:
        return None
    end += len(end_marker)
    return data[start:end], end


def extract_jpg(data: bytes, start: int) -> tuple[bytes, int] | None:
    end_marker = b"\xff\xd9"
    end = data.find(end_marker, start + 2)
    if end == -1:
        return None
    end += len(end_marker)
    return data[start:end], end


def extract_bmp(data: bytes, start: int) -> tuple[bytes, int] | None:
    if start + 6 > len(data):
        return None
    size = struct.unpack_from("<I", data, start + 2)[0]
    end = start + size
    if size < 54 or end > len(data):
        return None
    return data[start:end], end


def extract_dds(data: bytes, start: int) -> tuple[bytes, int] | None:
    if start + 128 > len(data):
        return None
    # DDS header is 128 bytes, but total size is not stored; extract a chunk.
    # Heuristic: grab 4 MB max or until next signature.
    max_len = min(len(data) - start, 4 * 1024 * 1024)
    return data[start : start + max_len], start + max_len


def looks_like_text(blob: bytes) -> bool:
    if not blob:
        return False
    printable = sum(1 for b in blob if b in (9, 10, 13) or 32 <= b <= 126)
    return printable / len(blob) > 0.95


def extract_tga(data: bytes, start: int) -> tuple[bytes, int] | None:
    if start + 18 > len(data):
        return None
    id_len = data[start]
    color_map = data[start + 1]
    image_type = data[start + 2]
    width = struct.unpack_from("<H", data, start + 12)[0]
    height = struct.unpack_from("<H", data, start + 14)[0]
    depth = data[start + 16]

    if color_map != 0:
        return None
    if image_type not in (2, 10):
        return None
    if depth not in (24, 32):
        return None
    if width == 0 or height == 0 or width > 8192 or height > 8192:
        return None

    bytes_per_pixel = depth // 8
    data_offset = start + 18 + id_len
    if data_offset >= len(data):
        return None

    if image_type == 2:
        size = 18 + id_len + width * height * bytes_per_pixel
        end = start + size
        if end > len(data):
            return None
        return data[start:end], end

    # RLE encoded
    pos = data_offset
    pixels = width * height
    decoded = 0
    while decoded < pixels and pos < len(data):
        header = data[pos]
        pos += 1
        count = (header & 0x7F) + 1
        if header & 0x80:
            pos += bytes_per_pixel
        else:
            pos += count * bytes_per_pixel
        decoded += count

    if decoded < pixels or pos > len(data):
        return None
    return data[start:pos], pos


def extract_tga_from_blob(data: bytes, out_dir: Path, prefix: str) -> list[Path]:
    outputs: list[Path] = []
    idx = 0
    while idx < len(data) - 18:
        res = extract_tga(data, idx)
        if res is None:
            idx += 1
            continue
        blob, end = res
        name = f"{prefix}_tga_{sha1_hex(blob)}.tga"
        outputs.append(write_blob(out_dir, name, blob))
        idx = max(idx + 1, end)
    return outputs


def extract_text_assets(data: bytes, out_dir: Path, prefix: str) -> list[Path]:
    outputs: list[Path] = []
    markers = re.finditer(rb"(?:^|\n)(mtllib|o|g|v|vn|vt|f) ", data)
    for match in markers:
        start = match.start()
        line_start = data.rfind(b"\n", 0, start)
        if line_start == -1:
            line_start = 0
        else:
            line_start += 1

        end = data.find(b"\x00\x00\x00\x00", line_start + 256)
        if end == -1:
            end = len(data)

        blob = data[line_start:end]
        if len(blob) < 64 or not looks_like_text(blob):
            continue

        if b"mtllib" in blob or b"usemtl" in blob:
            ext = "obj"
        elif b"newmtl" in blob or b"map_Kd" in blob:
            ext = "mtl"
        else:
            continue

        name = f"{prefix}_{ext}_{sha1_hex(blob)}.{ext}"
        outputs.append(write_blob(out_dir, name, blob))

    return outputs


def extract_from_blob(data: bytes, out_dir: Path, prefix: str) -> list[Path]:
    outputs: list[Path] = []
    idx = 0
    sig_list = sorted(SIGNATURES.items(), key=lambda kv: len(kv[0]), reverse=True)

    while idx < len(data):
        hit = None
        for sig, ext in sig_list:
            if data.startswith(sig, idx):
                hit = (sig, ext)
                break
        if not hit:
            idx += 1
            continue

        sig, ext = hit
        blob = None
        end = None
        if ext == "glb":
            res = extract_glb(data, idx)
            if res:
                blob, end = res
        elif ext == "png":
            res = extract_png(data, idx)
            if res:
                blob, end = res
        elif ext == "jpg":
            res = extract_jpg(data, idx)
            if res:
                blob, end = res
        elif ext == "bmp":
            res = extract_bmp(data, idx)
            if res:
                blob, end = res
        elif ext == "dds":
            res = extract_dds(data, idx)
            if res:
                blob, end = res

        if blob is None:
            idx += 1
            continue

        name = f"{prefix}_{ext}_{sha1_hex(blob)}.{ext}"
        outputs.append(write_blob(out_dir, name, blob))
        idx = max(idx + 1, end or (idx + 1))

    return outputs


def convert_obj_to_glb(obj_path: Path, output_glb: Path) -> bool:
    try:
        import trimesh
    except ImportError:
        return False

    try:
        mesh = trimesh.load(obj_path, force="mesh")
        if mesh is None:
            return False
        mesh.export(output_glb)
        return output_glb.exists()
    except Exception:
        return False


def decompress_zlib_streams(data: bytes) -> list[tuple[int, bytes]]:
    streams: list[tuple[int, bytes]] = []
    for offset in range(len(data)):
        if not any(data.startswith(sig, offset) for sig in ZLIB_HEADERS):
            continue
        try:
            decomp = zlib.decompressobj()
            out = decomp.decompress(data[offset:])
            if out and decomp.unused_data is not None:
                streams.append((offset, out))
        except zlib.error:
            continue
    return streams


def find_candidate_offsets(data: bytes, scan_bytes: int = 4096) -> list[int]:
    limit = min(len(data), scan_bytes)
    offsets: set[int] = set()
    for i in range(0, limit - 4, 4):
        value = struct.unpack_from("<I", data, i)[0]
        if 64 <= value < len(data):
            offsets.add(value)
    return sorted(offsets)


def main() -> int:
    parser = argparse.ArgumentParser(description="Extract assets from .kex")
    parser.add_argument("input", type=Path)
    parser.add_argument(
        "-o",
        "--out",
        type=Path,
        default=Path("site/ethos.studio1247.com/assets/models/extra_ng_kex"),
    )
    args = parser.parse_args()

    data = args.input.read_bytes()
    out_dir = args.out

    outputs = extract_from_blob(data, out_dir, "raw")
    outputs.extend(extract_tga_from_blob(data, out_dir, "raw"))
    outputs.extend(extract_text_assets(data, out_dir, "raw"))

    chunk_dir = out_dir / "chunks"
    offsets = find_candidate_offsets(data)
    if offsets:
        offsets = [o for o in offsets if o < len(data)]
        if offsets[0] != 0:
            offsets = [0] + offsets
        if offsets[-1] != len(data):
            offsets.append(len(data))
        for idx, (start, end) in enumerate(zip(offsets, offsets[1:]), start=1):
            if end - start < 128:
                continue
            chunk = data[start:end]
            chunk_name = f"chunk_{idx}_{start}_{end - start}.bin"
            write_blob(chunk_dir, chunk_name, chunk)
            prefix = f"chunk_{start}"
            outputs.extend(extract_from_blob(chunk, out_dir, prefix))
            outputs.extend(extract_tga_from_blob(chunk, out_dir, prefix))
            outputs.extend(extract_text_assets(chunk, out_dir, prefix))

    for offset, decompressed in decompress_zlib_streams(data):
        prefix = f"zlib_{offset}"
        outputs.extend(extract_from_blob(decompressed, out_dir, prefix))
        outputs.extend(extract_tga_from_blob(decompressed, out_dir, prefix))
        outputs.extend(extract_text_assets(decompressed, out_dir, prefix))

    # Promote the largest GLB to assets/models/extra_ng.glb for the viewer.
    glb_candidates = [p for p in outputs if p.suffix.lower() == ".glb"]
    if glb_candidates:
        glb_candidates.sort(key=lambda p: p.stat().st_size, reverse=True)
        best = glb_candidates[0]
        viewer_glb = Path("site/ethos.studio1247.com/assets/models/extra_ng.glb")
        viewer_glb.write_bytes(best.read_bytes())
        outputs.append(viewer_glb)
    else:
        obj_candidates = [p for p in outputs if p.suffix.lower() == ".obj"]
        if obj_candidates:
            obj_candidates.sort(key=lambda p: p.stat().st_size, reverse=True)
            viewer_glb = Path("site/ethos.studio1247.com/assets/models/extra_ng.glb")
            if convert_obj_to_glb(obj_candidates[0], viewer_glb):
                outputs.append(viewer_glb)

    print(f"Extracted {len(outputs)} files to {out_dir}")
    for path in outputs:
        print(path)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
