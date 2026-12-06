"""Screenshot a page of the game (dev helper).
   python3 tests/shoot.py tests/gallery.html?only=panda out.png [width] [height]"""
import sys, subprocess, time, os
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
path, out = sys.argv[1], sys.argv[2]
w = int(sys.argv[3]) if len(sys.argv) > 3 else 1100
h = int(sys.argv[4]) if len(sys.argv) > 4 else 800
port = int(os.environ.get('PORT', '8765'))
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(port)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(0.6)
try:
    with sync_playwright() as p:
        try:
            b = p.chromium.launch()
        except Exception:
            b = p.chromium.launch(executable_path=os.environ.get('CHROME', '/opt/pw-browsers/chromium'))
        pg = b.new_page(viewport={'width': w, 'height': h})
        errs = []
        pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(f'http://localhost:{port}/{path}')
        pg.wait_for_timeout(1200)
        pg.screenshot(path=out, full_page=True)
        b.close()
        for e in errs: print('ERROR:', e)
finally:
    srv.terminate()
