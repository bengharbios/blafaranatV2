#!/usr/bin/env python3
"""BlaFranat (بلا فرانات) — خادم محلي + واجهات لوحة التحكم /admin/

تشغيل:  python3 serve.py [منفذ]        (الافتراضي 8000)

- يقدّم الموقع الثابت: البوابة في / واللعبة في /game/ والصور في /img/
- واجهات API للوحة التحكم:
    GET  /api/config   → قراءة config.json
    POST /api/config   → حفظ config.json (JSON في الجسم)
    GET  /api/defaults → النسخة الافتراضية للإعدادات
    POST /api/reset    → استرجاع الإعدادات الافتراضية
    GET  /api/stats    → إحصائيات الموقع (ملفات، أحجام، صفحات)
    GET  /api/files    → شجرة ملفات الموقع
    GET  /api/file?p=  → قراءة ملف نصي
    POST /api/file?p=  → كتابة ملف نصي (من localhost أو برقم PIN)
الكتابة مسموحة من localhost دائماً؛ من خارجها فقط إذا ضُبط admin.pin
في config.json وطابق الرأس X-Admin-Pin.
"""
import http.server
import io
import json
import os
import shutil
import sys
import urllib.parse

ROOT = os.path.dirname(os.path.abspath(__file__))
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
    ".txt": "text/plain; charset=utf-8",
    ".xml": "text/xml; charset=utf-8",
    ".md": "text/markdown; charset=utf-8",
    ".py": "text/x-python; charset=utf-8",
}

TEXT_EXTS = {".html", ".css", ".js", ".mjs", ".json", ".webmanifest",
             ".svg", ".txt", ".xml", ".md", ".py"}
MAX_TEXT = 8 * 1024 * 1024
SKIP_DIRS = {".git", "__pycache__"}


def safe_path(rel):
    """Resolve a relative path inside ROOT (no escapes)."""
    rel = (rel or "").replace("\\", "/").lstrip("/")
    full = os.path.realpath(os.path.join(ROOT, rel))
    root_real = os.path.realpath(ROOT)
    if full != root_real and not full.startswith(root_real + os.sep):
        return None
    return full


def read_config():
    try:
        with io.open(os.path.join(ROOT, "config.json"), encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return {}


def public_config(cfg):
    """نسخة عامة بلا رقم PIN — لا يغادر الخادم أبداً"""
    import copy
    out = copy.deepcopy(cfg)
    admin = dict(out.get("admin") or {})
    if "pin" in admin:
        admin["pinSet"] = bool(admin.get("pin"))
        admin.pop("pin", None)
    out["admin"] = admin
    return out


def is_local(handler):
    return handler.client_address[0] in ("127.0.0.1", "::1")


def write_allowed(handler):
    if is_local(handler):
        return True  # الجهاز المضيف موثوق دائماً
    cfg = read_config()
    pin = str(cfg.get("admin", {}).get("pin", "") or "")
    sent = handler.headers.get("X-Admin-Pin", "")
    return bool(pin) and pin == sent


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=ROOT, **kw)

    # ---------- helpers ----------
    def jsend(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def body_bytes(self):
        length = int(self.headers.get("Content-Length") or 0)
        if length <= 0 or length > 32 * 1024 * 1024:
            return b""
        return self.rfile.read(length)

    # ---------- routing ----------
    def do_GET(self):
        if self.path.startswith("/api/"):
            return self.api_get()
        pure = urllib.parse.urlsplit(self.path).path
        if pure in ("/config.json", "/config.defaults.json"):
            name = "config.json" if pure == "/config.json" else "config.defaults.json"
            try:
                with io.open(os.path.join(ROOT, name), encoding="utf-8") as f:
                    return self.jsend(200, public_config(json.load(f)))
            except Exception:
                return self.jsend(500, {"error": "تعذر قراءة " + name})
        return super().do_GET()

    def do_POST(self):
        if self.path.startswith("/api/") or self.path.startswith("/yemen-simulator/api/"):
            return self.api_post()
        self.jsend(405, {"error": "method not allowed"})

    # ---------- GET APIs ----------
    def api_get(self):
        route = urllib.parse.urlsplit(self.path).path[len("/api/"):]
        q = urllib.parse.parse_qs(urllib.parse.urlsplit(self.path).query)
        try:
            if route == "config":
                return self.jsend(200, public_config(read_config()))
            if route == "defaults":
                with io.open(os.path.join(ROOT, "config.defaults.json"), encoding="utf-8") as f:
                    return self.jsend(200, public_config(json.load(f)))
            if route == "stats":
                return self.jsend(200, self.stats())
            if route == "files":
                return self.jsend(200, {"files": self.tree()})
            if route == "file":
                rel = (q.get("p") or [""])[0]
                full = safe_path(rel)
                if not full or not os.path.isfile(full):
                    return self.jsend(404, {"error": "الملف غير موجود"})
                if os.path.splitext(full)[1].lower() not in TEXT_EXTS:
                    return self.jsend(415, {"error": "الملفات النصية فقط قابلة للتحرير"})
                if os.path.getsize(full) > MAX_TEXT:
                    return self.jsend(413, {"error": "الملف أكبر من الحد المسموح"})
                with io.open(full, encoding="utf-8") as f:
                    return self.jsend(200, {"path": rel, "content": f.read()})
            return self.jsend(404, {"error": "مسار API غير معروف"})
        except Exception as e:
            return self.jsend(500, {"error": str(e)})

    # ---------- POST APIs ----------
    def api_post(self):
        # yemen-simulator static API stubs (board/submit/account...)
        if self.path.startswith("/yemen-simulator/api/"):
            return self.yem_api()
        route = urllib.parse.urlsplit(self.path).path[len("/api/"):]
        q = urllib.parse.parse_qs(urllib.parse.urlsplit(self.path).query)
        if not write_allowed(self):
            return self.jsend(403, {"error": "الكتابة غير مسموحة (محلي أو برقم PIN)"})
        try:
            if route == "config":
                data = json.loads(self.body_bytes().decode("utf-8"))
                if not isinstance(data, dict):
                    raise ValueError("الإعدادات يجب أن تكون كائن JSON")
                # PIN لا يغادر الخادم: أنقله من الإعداد القائم إن لم يُضبط جديد
                if isinstance(data.get("admin"), dict) and not data["admin"].get("pin"):
                    old_pin = (read_config().get("admin") or {}).get("pin")
                    if old_pin:
                        data["admin"]["pin"] = old_pin
                with io.open(os.path.join(ROOT, "config.json"), "w", encoding="utf-8") as f:
                    json.dump(data, f, ensure_ascii=False, indent=2)
                    f.write("\n")
                return self.jsend(200, {"ok": True, "saved": "config.json"})
            if route == "reset":
                src = os.path.join(ROOT, "config.defaults.json")
                shutil.copyfile(src, os.path.join(ROOT, "config.json"))
                return self.jsend(200, {"ok": True, "reset": True})
            if route == "file":
                rel = (q.get("p") or [""])[0]
                full = safe_path(rel)
                if not full:
                    return self.jsend(400, {"error": "مسار غير صالح"})
                if os.path.splitext(full)[1].lower() not in TEXT_EXTS:
                    return self.jsend(415, {"error": "الملفات النصية فقط قابلة للكتابة"})
                content = self.body_bytes().decode("utf-8")
                if len(content) > MAX_TEXT:
                    return self.jsend(413, {"error": "المحتوى أكبر من الحد المسموح"})
                os.makedirs(os.path.dirname(full), exist_ok=True)
                with io.open(full, "w", encoding="utf-8") as f:
                    f.write(content)
                return self.jsend(200, {"ok": True, "saved": rel, "bytes": len(content)})
            return self.jsend(404, {"error": "مسار API غير معروف"})
        except Exception as e:
            return self.jsend(500, {"error": str(e)})

    def yem_api(self):
        """Static stub responses for محاكي اليمن API calls (POST/GET)."""
        rel = urllib.parse.urlsplit(self.path).path[len("/yemen-simulator/api/"):]
        stub = safe_path(os.path.join("yemen-simulator", "api", rel.strip("/")))
        body = None
        if stub and os.path.isfile(stub):
            try:
                with io.open(stub, encoding="utf-8") as f:
                    body = f.read()
                json.loads(body)  # only serve valid JSON
            except Exception:
                body = None
        if body is None:
            body = "{}"
        data = body.encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    # ---------- stats/tree ----------
    def tree(self):
        out = []
        for base, dirs, names in os.walk(ROOT):
            dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
            for n in names:
                full = os.path.join(base, n)
                rel = os.path.relpath(full, ROOT).replace(os.sep, "/")
                ext = os.path.splitext(n)[1].lower()
                out.append({
                    "path": rel,
                    "size": os.path.getsize(full),
                    "text": ext in TEXT_EXTS,
                })
        out.sort(key=lambda x: x["path"])
        return out

    def stats(self):
        files = self.tree()
        total = sum(f["size"] for f in files)
        pages = [f for f in files if f["path"].endswith("index.html")]
        by_ext = {}
        by_top = {}
        for f in files:
            top = f["path"].split("/")[0] if "/" in f["path"] else "."
            by_top[top] = by_top.get(top, 0) + f["size"]
            ext = os.path.splitext(f["path"])[1] or "(بدون)"
            by_ext[ext] = by_ext.get(ext, 0) + 1
        cfg_mtime = 0
        cfg_path = os.path.join(ROOT, "config.json")
        if os.path.exists(cfg_path):
            cfg_mtime = int(os.path.getmtime(cfg_path) * 1000)
        return {
            "files": len(files),
            "totalSize": total,
            "pages": len(pages),
            "byTop": by_top,
            "byExt": by_ext,
            "configSavedAt": cfg_mtime,
            "port": PORT,
        }

    # ---------- static serving ----------
    def translate_path(self, path):
        path = path.split("?", 1)[0].split("#", 1)[0]
        path = urllib.parse.unquote(path)
        path = os.path.normpath(path).lstrip("/")
        full = os.path.join(ROOT, path)
        if os.path.isdir(full):
            full = os.path.join(full, "index.html")
        return full or ROOT

    def guess_type(self, path):
        ext = os.path.splitext(path)[1].lower()
        if ext in MIME:
            return MIME[ext]
        return super().guess_type(path)

    def end_headers(self):
        self.send_header("Cross-Origin-Opener-Policy", "same-origin")
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def log_message(self, fmt, *args):
        sys.stderr.write("%s - %s\n" % (self.address_string(), fmt % args))


if __name__ == "__main__":
    server = http.server.ThreadingHTTPServer(("0.0.0.0", PORT), Handler)
    print(f"BlaFranat → http://localhost:{PORT}/   (اللعبة: /game/ | لوحة التحكم: /admin/)")
    print("اضغط Ctrl+C للإيقاف.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
