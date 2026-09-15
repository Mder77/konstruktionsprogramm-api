import http.server
import os
import socketserver
import webbrowser

PORT = 8787
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "local-app")

class SpaHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def do_GET(self):
        path = self.translate_path(self.path)
        if not os.path.exists(path) or os.path.isdir(path):
            self.path = "/index.html"
        return super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

if __name__ == "__main__":
    if not os.path.exists(os.path.join(ROOT, "index.html")):
        raise SystemExit(f"Lokale Webdateien fehlen: {ROOT}")
    with socketserver.ThreadingTCPServer(("127.0.0.1", PORT), SpaHandler) as server:
        server.daemon_threads = True
        url = f"http://127.0.0.1:{PORT}/lokale-ki/verbinden"
        print(f"Lokales Konstruktionsprogramm läuft unter {url}", flush=True)
        webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("Lokaler Server beendet.")
