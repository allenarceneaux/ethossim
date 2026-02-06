#!/usr/bin/env python3
import os
from pathlib import Path

import cssbeautifier
import htmlbeautifier
import jsbeautifier

ROOT = Path("/Users/arceneah/projects/ethosSim")
SKIP_DIRS = {".venv", ".git"}

js_opts = jsbeautifier.default_options()
js_opts.indent_size = 2
js_opts.preserve_newlines = True
js_opts.max_preserve_newlines = 2
js_opts.wrap_line_length = 0

css_opts = cssbeautifier.default_options()
css_opts.indent_size = 2
css_opts.preserve_newlines = True

html_opts = htmlbeautifier.default_options()
html_opts.indent_size = 2
html_opts.preserve_newlines = True
html_opts.max_preserve_newlines = 2
html_opts.wrap_line_length = 0


def format_file(path: Path) -> None:
    ext = path.suffix.lower()
    if ext not in {".js", ".css", ".html", ".sh"}:
        return
    try:
        text = path.read_text(encoding="utf-8")
    except Exception:
        return

    if ext == ".js":
        formatted = jsbeautifier.beautify(text, js_opts)
    elif ext == ".css":
        formatted = cssbeautifier.beautify(text, css_opts)
    elif ext == ".html":
        formatted = htmlbeautifier.beautify(text, html_opts)
    else:
        formatted = "\n".join(line.rstrip() for line in text.splitlines()) + "\n"

    if formatted != text:
        path.write_text(formatted, encoding="utf-8")


def main() -> None:
    for root, dirs, files in os.walk(ROOT):
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
        for name in files:
            format_file(Path(root) / name)


if __name__ == "__main__":
    main()
