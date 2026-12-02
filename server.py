"""Serve Pixel Christmas locally with Python's standard library."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import os
import webbrowser

ROOT = Path(__file__).resolve().parent
os.chdir(ROOT)
PORT = 8000
URL = f"http://127.0.0.1:{PORT}"

if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", PORT), SimpleHTTPRequestHandler)
    print("\n  PIXEL CHRISTMAS")
    print("  ------------------------------")
    print(f"  Open in your browser: {URL}")
    print("  Press Ctrl+C to stop the experience.\n")
    try:
        webbrowser.open(URL)
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nMerry Christmas!")
        server.server_close()
