#!/usr/bin/env python3
"""How long a new player waits on a phone's line: until the menu shows, until its scene does, and how much is
fetched for that. With the server compressing files, as it should, and without. And how long it takes the next time,
when the game comes from the copy that it saved (sw.js).

    python3 tools/Claude/first-visit.py
    python3 tools/Claude/first-visit.py --against main
"""
import argparse, functools, gzip, http.server, os, threading
from playwright.sync_api import sync_playwright
from game import PHONE, ROOT, Quiet, old_copy

# name: (kilobits a second, ms until an answer starts, how many times slower the processor is)
LINES = {'fast 4G, a mid-range phone': (9000, 60, 4), 'slow 4G, a slow phone': (1600, 150, 6)}
# notes when the menu and the scene are there
WATCH = """window.__when = {};
  // see what's there, in every frame until both are
  const look = () => {
    const menu = document.getElementById('menu'), bg = document.getElementById('bg');
    if (menu && !menu.hidden) __when.menu ??= performance.now();
    if (bg?.children.length) __when.scene ??= performance.now();
    if (!__when.menu || !__when.scene) requestAnimationFrame(look);
  };
  look();"""


# is all of the game saved?
SAVED = """async () => {
  for (const name of await caches.keys())
    if ((await (await caches.open(name)).keys()).some((r) => r.url.endsWith('?rest'))) return true;
  return false;
}"""


class Server(Quiet):
    """Serves the game like the real server, compressed or not."""

    protocol_version = 'HTTP/1.1'

    def do_GET(self):
        """Send a file."""
        path = self.translate_path(self.path)
        if os.path.isdir(path):
            path = os.path.join(path, 'index.html')
        if not os.path.exists(path):
            return self.send_error(404)
        tag = f'"{os.path.getmtime(path)}"'
        if self.headers['If-None-Match'] == tag:  # (it has that already)
            self.send_response(304)
            self.send_header('ETag', tag)
            return self.end_headers()
        with open(path, 'rb') as f:
            data = f.read()
        small = self.server.compress and path.endswith(('.js', '.css', '.html', '.json', '.svg'))
        if small:
            data = gzip.compress(data, 6)
        self.send_response(200)
        self.send_header('ETag', tag)
        self.send_header('Content-Type', self.guess_type(path))
        self.send_header('Content-Length', str(len(data)))
        self.server.sent += len(data)
        if small:
            self.send_header('Content-Encoding', 'gzip')
        self.end_headers()
        self.wfile.write(data)


def visit(browser, root, compress, line):
    """Open the game for the first time: seconds to the menu and the scene, KB and files fetched. Then again, once it's saved."""
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Server, directory=str(root)))
    server.compress, server.sent = compress, 0
    server.handle_error = lambda *a: None  # (a file that the browser doesn't wait for is no problem)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    page = browser.new_context(viewport={'width': PHONE[0], 'height': PHONE[1]}).new_page()
    cdp = page.context.new_cdp_session(page)
    speed, wait, slower = line
    cdp.send('Network.enable')
    cdp.send('Network.emulateNetworkConditions', dict(offline=False, latency=wait, downloadThroughput=speed * 125, uploadThroughput=speed * 60))
    cdp.send('Emulation.setCPUThrottlingRate', {'rate': slower})
    sizes = []
    cdp.on('Network.loadingFinished', lambda e: sizes.append(e['encodedDataLength']))
    page.add_init_script(WATCH)
    def opened():
        """Open it, and wait for both."""
        page.goto(f'http://127.0.0.1:{server.server_port}/#saved', wait_until='commit')
        page.wait_for_function('window.__when?.scene && __when.menu', timeout=90000)
        when = page.evaluate('__when')
        return when['menu'] / 1000, when['scene'] / 1000
    first = (*opened(), sum(sizes) / 1024, len(sizes))
    again = None
    if (root / 'sw.js').exists():
        while not page.evaluate(SAVED):
            page.wait_for_timeout(500)
        page.goto('about:blank')
        again = (*opened(), server.sent / 1024)
    page.context.close()
    server.shutdown()
    return first, again


args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('--against', metavar='REF', help='a branch, tag or commit to compare with')
options = args.parse_args()
versions = {'now': ROOT, **({options.against: old_copy(options.against)} if options.against else {})}
with sync_playwright() as playwright:
    chromium = playwright.chromium.launch()
    for name, line in LINES.items():
        for compress in (True, False):
            for version, root in versions.items():
                (menu, scene, kb, files), again = visit(chromium, root, compress, line)
                print(f"{name:28s}{'compressed' if compress else 'as they are':15s}{version if options.against else '':10s}menu after {menu:.1f} s, scene after {scene:.1f} s; {kb:.0f} KB in {files} files", flush=True)
                if again:
                    print(f"{'':28s}{'the next time':15s}{' ' * 10 if options.against else ''}menu after {again[0]:.1f} s, scene after {again[1]:.1f} s; {again[2]:.0f} KB in all, to save the game", flush=True)
    chromium.close()
