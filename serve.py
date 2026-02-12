#!/usr/bin/env python3
import argparse
import json
import mimetypes
import os
import ssl
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, unquote, urlparse


class COEPRequestHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        original = self.path
        path, _, query = original.partition("?")
        if path.startswith("/api/download"):
            self._handle_api_download(query)
            return
        _, ext = os.path.splitext(path)
        accept = self.headers.get("Accept", "")
        is_html_request = "text/html" in accept or "application/xhtml+xml" in accept
        if not ext and path.endswith("_FCC") and not is_html_request:
            candidate = f"{path}.js"
            local_path = self.translate_path(candidate)
            if os.path.exists(local_path):
                path = candidate

        local_path = self.translate_path(path)
        if not os.path.exists(local_path):
            segments = path.lstrip("/").split("/")
            if len(segments) >= 2:
                alt_path = f"/{'/'.join(segments[1:])}"
                alt_local = self.translate_path(alt_path)
                if os.path.exists(alt_local):
                    path = alt_path
            local_path = self.translate_path(path)
            if not os.path.exists(local_path) and len(segments) >= 3:
                alt_path = f"/{'/'.join(segments[2:])}"
                alt_local = self.translate_path(alt_path)
                if os.path.exists(alt_local):
                    path = alt_path
            local_path = self.translate_path(path)

        if not os.path.exists(local_path) and not ext:
            index_path = self.translate_path("/index.html")
            if os.path.exists(index_path):
                path = "/index.html"

        if query:
            self.path = f"{path}?{query}"
        else:
            self.path = path
        super().do_GET()

    def do_POST(self):
        if self.path.startswith("/api/model-properties"):
            self._handle_model_properties()
            return
        self.send_error(404, "Not found")

    def _handle_model_properties(self):
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0:
            self.send_error(400, "Missing request body")
            return
        try:
            raw = self.rfile.read(length)
            payload = json.loads(raw.decode("utf-8"))
        except Exception:
            self.send_error(400, "Invalid JSON body")
            return

        model_key = payload.get("modelKey")
        properties = payload.get("properties")
        if not model_key or not isinstance(model_key, str):
            self.send_error(400, "Invalid model key")
            return
        if not isinstance(properties, dict):
            self.send_error(400, "Invalid properties")
            return

        safe_key = "".join(
            ch for ch in model_key if ch.isalnum() or ch in {"-", "_", "."}
        )
        if safe_key != model_key:
            self.send_error(400, "Invalid model key")
            return

        target_path = self.translate_path(
            f"/assets/models/{safe_key}.properties.json",
        )
        os.makedirs(os.path.dirname(target_path), exist_ok=True)
        with open(target_path, "w", encoding="utf-8") as handle:
            json.dump(properties, handle, indent=2, sort_keys=True)

        response = {"ok": True, "path": f"/assets/models/{safe_key}.properties.json"}
        body = json.dumps(response).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _handle_api_download(self, query):
        params = parse_qs(query)
        raw_url = params.get("url", [""])[0]
        if not raw_url:
            self.send_error(400, "Missing url parameter")
            return

        url = unquote(raw_url)
        if url.startswith("/"):
            local_path = self.translate_path(url)
            return self._serve_local_file(local_path)

        if url.startswith("http://localhost") or url.startswith("https://localhost"):
            parsed = urlparse(url)
            local_path = self.translate_path(parsed.path)
            return self._serve_local_file(local_path)

        if url.startswith("http://") or url.startswith("https://"):
            return self._proxy_remote_file(url)

        local_path = self.translate_path(f"/{url}")
        return self._serve_local_file(local_path)

    def _serve_local_file(self, local_path):
        if not os.path.exists(local_path) or not os.path.isfile(local_path):
            self.send_error(404, "File not found")
            return
        content_type = mimetypes.guess_type(local_path)[0] or "application/octet-stream"
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(os.path.getsize(local_path)))
        self.end_headers()
        with open(local_path, "rb") as f:
            while True:
                chunk = f.read(1024 * 1024)
                if not chunk:
                    break
                self.wfile.write(chunk)

    def _proxy_remote_file(self, url):
        context = ssl._create_unverified_context()
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        try:
            with urllib.request.urlopen(req, context=context, timeout=120) as resp:
                self.send_response(resp.status)
                for header, value in resp.headers.items():
                    if header.lower() in {"transfer-encoding", "connection"}:
                        continue
                    self.send_header(header, value)
                self.end_headers()
                while True:
                    chunk = resp.read(1024 * 1024)
                    if not chunk:
                        break
                    self.wfile.write(chunk)
        except Exception:
            self.send_error(502, "Failed to fetch remote file")

    def end_headers(self):
        # Required for SharedArrayBuffer usage in the browser.
        self.send_header("Cross-Origin-Opener-Policy", "same-origin")
        self.send_header("Cross-Origin-Embedder-Policy", "require-corp")
        super().end_headers()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8000)
    parser.add_argument("--dir", default=os.getcwd())
    args = parser.parse_args()

    os.chdir(args.dir)
    server = ThreadingHTTPServer(("", args.port), COEPRequestHandler)
    print(f"Serving {args.dir} on http://localhost:{args.port}")
    server.serve_forever()


if __name__ == "__main__":
    main()
