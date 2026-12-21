"""خادم اختبار محلي يطبّق قواعد ملف _headers (نمط /* فقط).
الاستعمال: python3 serve.py <مجلد> <ملف headers> [منفذ]"""
import sys, http.server, functools
root, hfile = sys.argv[1], sys.argv[2]
port = int(sys.argv[3]) if len(sys.argv) > 3 else 8800
H = [l.strip().split(':', 1) for l in open(hfile, encoding='utf-8')
     if l.startswith('  ') and ':' in l]
class Hd(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        for k, v in H: self.send_header(k.strip(), v.strip())
        super().end_headers()
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Hd, directory=root)).serve_forever()
