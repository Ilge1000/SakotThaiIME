"""
Tiny TTS proxy server — Thai audio via gTTS.
Run: py -3 tts_server.py
Requires: pip install gtts
"""
from http.server import HTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs
from gtts import gTTS
import io

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if not self.path.startswith("/tts"):
            self.send_response(404); self.end_headers(); return
        q = parse_qs(urlparse(self.path).query).get("q", [""])[0]
        if not q:
            self.send_response(400); self.end_headers(); return
        buf = io.BytesIO()
        gTTS(text=q, lang="th", slow=True).write_to_fp(buf)
        data = buf.getvalue()
        self.send_response(200)
        self.send_header("Content-Type", "audio/mpeg")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, fmt, *args):
        print(f"[tts] {args[0]} {args[1]}")

print("TTS server → http://localhost:5300/tts?q=สวัสดี")
HTTPServer(("", 5300), Handler).serve_forever()
