#!/usr/bin/env python3
"""How long it takes on a phone's line until a player who has the game saved sees a new version: when the menu is left
open, when the page is loaded again and again by somebody who waits for it, and when it's only looked at for a moment each time.

    python3 tools/Claude/update-time.py                        from v0.1.8 to the files here
    python3 tools/Claude/update-time.py v0.1.8 v0.1.9          from one tag, branch or commit to another
    python3 tools/Claude/update-time.py v0.1.8 --as-now        if that had updated itself as the files here do
    python3 tools/Claude/update-time.py --wait 150             on a slower line: ms until an answer starts (or else 60)
"""
import argparse, base64, functools, gzip, hashlib, http.server, pathlib, shutil, sys, threading, time
from playwright.sync_api import sync_playwright
from game import PHONE, ROOT, Quiet, old_copy, temporary

sys.path.insert(0, str(ROOT / 'tools'))
import website


@functools.cache
def packed(path, _):
    """A file as it goes over the line, and its tag. (_: when it was changed)"""
    data = pathlib.Path(path).read_bytes()
    return (gzip.compress(data, 6) if path.endswith(('.js', '.css', '.html', '.json', '.svg')) else data), f'"{base64.b64encode(hashlib.sha1(data).digest()).decode()}"'


class Server(Quiet):
    """Serves the game like the real server (.htaccess), and as slowly as it is from a phone."""

    protocol_version = 'HTTP/1.1'
    asked = 0

    def translate_path(self, path):
        """Where a file is: in the version that's uploaded now."""
        self.directory = Server.root
        return super().translate_path(path)

    def do_GET(self):
        """Send a file, or say that it's still the same."""
        Server.asked += 1
        path = pathlib.Path(self.translate_path(self.path.split('?')[0]))
        if path.is_dir():
            path /= 'index.html'
        time.sleep(options.wait / 1000)
        if not path.exists():
            self.send_response(404)
            self.send_header('Content-Length', '0')
            return self.end_headers()
        data, tag = packed(str(path), path.stat().st_mtime)
        same = self.headers['If-None-Match'] == tag
        self.send_response(304 if same else 200)
        self.send_header('ETag', tag)
        self.send_header('Cache-Control', 'no-cache')
        if same:
            return self.end_headers()
        self.send_header('Content-Type', self.guess_type(str(path)))
        self.send_header('Content-Length', str(len(data)))
        if data[:2] == b'\x1f\x8b':
            self.send_header('Content-Encoding', 'gzip')
        self.end_headers()
        time.sleep(len(data) / 1_000_000)  # (8 Mbit a second)
        self.wfile.write(data)


def site(ref):
    """What's on the website for a version: the folder that it's in."""
    if ref:
        root = old_copy(ref)
    else:
        root = temporary()
        for f in website.files():
            (root / f).parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(ROOT / f, root / f)
    if site.old and options.as_now:
        for f in ('sw.js', 'js/offline.js', 'js/app.js'):
            shutil.copy2(ROOT / f, root / f)
    page = root / 'index.html'
    page.write_text(page.read_text().replace('name="version" content="v', f'name="version" content="v{"9." if not site.old else ""}'))
    site.old = False
    # (as it is in the zip. Versions before that had it don't look at it)
    (root / 'files.json').write_text(website.sums(root, [str(f.relative_to(root)) for f in root.rglob('*') if f.is_file()]))
    return str(root)


site.old = True
# is all of the game saved?
SAVED = """async () => {
  for (const name of await caches.keys())
    if ((await (await caches.open(name)).keys()).some((r) => r.url.endsWith('?rest'))) return true;
  return false;
}"""
NEW = "document.querySelector('meta[name=version]')?.content.startsWith('v9.')"


def update(browser, old, new, how, again):
    """Save the old version, upload the new one, and see how long it takes. again: seconds until the page is loaded again,
    or 0. how: 'closed' for somebody who closes it in between, and opens it 2 seconds later."""
    Server.root = old
    context = browser.new_context(viewport={'width': PHONE[0], 'height': PHONE[1]})
    page = context.new_page()
    address = f'http://127.0.0.1:{server.server_port}/#saved'
    page.goto(address)
    while not page.evaluate(SAVED):
        time.sleep(.5)
    page.close()
    Server.root = new
    Server.asked = 0
    start = time.time()
    page = context.new_page()
    page.goto(address)
    last = time.time()
    while time.time() - start < 150:
        try:
            if page.evaluate(NEW):
                print(f'{how:52s}{time.time() - start:6.1f} s, and {Server.asked} files asked for', flush=True)
                break
        except Exception:
            pass  # (it's just being loaded again)
        if again and time.time() - last > again:
            if 'closed' in how:
                page.close()
                time.sleep(2)
                page = context.new_page()
                page.goto(address)
            else:
                page.reload()
            last = time.time()
        time.sleep(.1)
    else:
        print(f'{how:52s}not in 150 s, and {Server.asked} files asked for', flush=True)
    context.close()


args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('old', nargs='?', default='v0.1.8')
args.add_argument('new', nargs='?')
args.add_argument('--as-now', action='store_true')
args.add_argument('--wait', type=int, default=60)
options = args.parse_args()
old, new = site(options.old), site(options.new)
Server.root = old
server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Server)
server.handle_error = lambda *a: None  # (a page that's closed in the middle of a file is no problem)
threading.Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    update(browser, old, new, 'left open on the menu', 0)
    update(browser, old, new, 'loaded again every 10 seconds', 10)
    update(browser, old, new, 'closed after 10 seconds, and opened again', 10)
    browser.close()
