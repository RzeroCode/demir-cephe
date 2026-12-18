# Yerel sunucu: python tools/serve.py [port=8000]. Windows'ta .js türü yanlış gittiği için http.server yerine bunu kullan.
import http.server as h, os, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
h.SimpleHTTPRequestHandler.extensions_map.update({'.js': 'text/javascript', '.webmanifest': 'application/manifest+json'})
h.ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1]) if len(sys.argv) > 1 else 8000), h.SimpleHTTPRequestHandler).serve_forever()
