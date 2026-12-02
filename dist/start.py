"""Serve the extracted VIP Glass site from this file's directory."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Timer
from urllib.parse import urlsplit
import webbrowser


ROOT = Path(__file__).resolve().parent
ROUTES = {}
REDIRECTS = {}
for line in (ROOT / "_redirects").read_text(encoding="utf-8").splitlines():
    parts = line.split()
    if len(parts) == 3 and parts[1].startswith("/"):
        if parts[2] == "200":
            ROUTES[parts[0]] = parts[1]
        elif parts[2] in ("301", "302"):
            REDIRECTS[parts[0]] = (parts[1], int(parts[2]))


class SiteHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def _serve(self, method):
        url = urlsplit(self.path)
        redirect = REDIRECTS.get(url.path)
        if redirect:
            target, status = redirect
            self.send_response(status)
            self.send_header("Location", target + (("?" + url.query) if url.query else ""))
            self.end_headers()
            return
        target = ROUTES.get(url.path)
        if target and (ROOT / target.lstrip("/")).is_file():
            self.path = target + (("?" + url.query) if url.query else "")
        return getattr(super(), method)()

    def do_GET(self):
        return self._serve("do_GET")

    def do_HEAD(self):
        return self._serve("do_HEAD")

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    port = 8050
    try:
        server = ThreadingHTTPServer(("127.0.0.1", port), SiteHandler)
    except OSError:
        raise SystemExit("Порт 8050 занят. Закройте ранее запущенный VIP Glass и запустите start снова.")
    url = f"http://127.0.0.1:{port}/?build=polish-v10"
    print(f"VIP Glass mobile: {url}", flush=True)
    Timer(0.5, lambda: webbrowser.open_new_tab(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
