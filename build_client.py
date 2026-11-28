#!/usr/bin/env python3
"""Assemble the self-contained Paper Reader client bundle.

The UI template lives in src/client.js. PDF.js's main-thread API, its module
worker source, and every CMaps / standard-font / wasm payload are inlined from
the already-vendored build/ artifacts. No host route, CDN, or network fetch is
needed to open a paper.
"""

from __future__ import annotations

import hashlib
import json
from pathlib import Path


ROOT = Path(__file__).resolve().parent
WORKSPACE = ROOT.parent
BUILD = WORKSPACE / "build"
TEMPLATE = ROOT / "src" / "client.js"
STYLES = ROOT / "src" / "styles.css"
OUTPUT = ROOT / "client.js"

API_MARKER = "/*__PDFJS_API__*/"
WORKER_MARKER = "__WORKER_LITERAL__"
ASSETS_MARKER = "__ASSETS_LITERAL__"
CSS_MARKER = "__CSS__"


def read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def digest(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()[:12]


def replace_once(source: str, marker: str, replacement: str, label: str) -> str:
    count = source.count(marker)
    if count != 1:
        raise SystemExit(f"{label}: expected exactly one {marker!r}, found {count}")
    return source.replace(marker, replacement, 1)


def main() -> None:
    template = read_text(TEMPLATE)
    api = read_text(BUILD / "pdf_api_slice.js").strip()
    worker = read_text(BUILD / "worker_literal.txt").strip()
    assets = read_text(BUILD / "assets_literal.txt").strip()
    css = read_text(STYLES)

    if not api.startswith("(function"):
        raise SystemExit("pdf_api_slice.js does not look like the extracted PDF.js API IIFE")
    if not worker.startswith("'"):
        raise SystemExit("worker_literal.txt does not look like a quoted JS string literal")
    if not assets.startswith('{"cMapUrl"'):
        raise SystemExit("assets_literal.txt does not look like the extracted asset map")

    bundle = replace_once(template, API_MARKER, api, "PDF.js API")
    bundle = replace_once(bundle, WORKER_MARKER, worker, "PDF.js worker")
    bundle = replace_once(bundle, ASSETS_MARKER, assets, "PDF.js assets")
    bundle = replace_once(bundle, CSS_MARKER, json.dumps(css, ensure_ascii=False), "stylesheet")

    for marker in (API_MARKER, WORKER_MARKER, ASSETS_MARKER, CSS_MARKER):
        if marker in bundle:
            raise SystemExit(f"unreplaced marker remains: {marker}")

    OUTPUT.write_text(bundle, encoding="utf-8", newline="\n")
    size = OUTPUT.stat().st_size
    print(f"wrote {OUTPUT} ({size:,} bytes)")
    print(f"  template sha256:{digest(template)}")
    print(f"  pdf api  sha256:{digest(api)}")
    print(f"  worker   sha256:{digest(worker)}")
    print(f"  assets   sha256:{digest(assets)}")
    print(f"  css      sha256:{digest(css)}")


if __name__ == "__main__":
    main()
