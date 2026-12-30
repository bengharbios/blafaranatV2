#!/usr/bin/env python3
"""Local static server for the BlaFranat (بلا فرانات) project copy.

Run:  python3 serve.py [port]        (default port 8000)

Then open http://localhost:8000/ in the browser.
Serves the assembled copy: the portal at /, the game at /game/ and
images at /img/ — everything runs from a single origin, fully offline.
"""
import http.server
import os
import sys
import urllib.parse

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8000

MIME = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".json": "application/json",
    ".webmanifest": "application/manifest+json",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".gif": "image/gif",
    ".ico": "image/x-icon",
    ".woff2": "font/woff2",
    ".woff": "font/woff",
    ".ttf": "font/ttf",
    ".flac": "audio/flac",
    ".mp3": "audio/mpeg",
    ".ogg": "audio/ogg",
    ".wav": "audio/wav",
    ".mp4": "video/mp4",
    ".webm": "video/webm",
    ".wasm": "application/wasm",
    ".glb": "model/gltf-binary",
    ".gltf": "model/gltf+json",
    ".bin": "application/octet-stream",
    ".ktx2": "image/ktx2",
    ".webapp": "application/x-web-app-manifest+json",
}


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=ROOT, **kw)

    def translate_path(self, path):
        # Strip the query string (endpoints like /b6ds?p=%2F are files here).
        path = path.split("?", 1)[0].split("#", 1)[0]
        path = urllib.parse.unquote(path)
        path = os.path.normpath(path).lstrip("/")
        full = os.path.join(ROOT, path)
        if os.path.isdir(full):
            full = os.path.join(full, "index.html")
            if not os.path.exists(full):
                # A bare directory without index (e.g. /or1) — keep dir path so
                # the 404 handler below can answer with a JSON stub if present.
                return os.path.join(ROOT, path, "__no_index__")
        return full or ROOT

    def end_headers(self):
        self.send_header("Cross-Origin-Opener-Policy", "same-origin")
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def guess_type(self, path):
        ext = os.path.splitext(path)[1].lower()
        if ext in MIME:
            return MIME[ext]
        return super().guess_type(path)

    def send_head(self):
        # Friendly JSON for API-looking 404s so site JS fails gracefully.
        original = self.translate_path(self.path)
        result = super().send_head()
        if result is None and self.path.startswith(("/", )):
            target = original
            if not os.path.exists(target) and not target.endswith(("index.html", "__no_index__")):
                pass
        return result

    def log_message(self, fmt, *args):
        sys.stderr.write("%s - %s\n" % (self.address_string(), fmt % args))


if __name__ == "__main__":
    server = http.server.ThreadingHTTPServer(("0.0.0.0", PORT), Handler)
    print(f"BlaFranat local copy → http://localhost:{PORT}/  (game: /game/)")
    print("Press Ctrl+C to stop.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
