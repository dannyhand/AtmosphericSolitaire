#!/usr/bin/env python3
"""Plays the game from the copy that's saved on the device (sw.js and js/offline.js): without a connection, when a new
version comes, in every way that could go wrong, and with the beta next to it.

    python3 tests/offline.py
    python3 tests/offline.py --browser webkit    (or firefox)
    python3 tests/offline.py --moments           when sw.js starts, takes over or answers in another way: 3 minutes

It runs its own copy of the site, with the game in a folder, and changes that.
Needs: pip install playwright pillow && playwright install
"""
import argparse, functools, http.server, json, os, pathlib, shutil, sys, tempfile, threading, time
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
import website
args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('--browser', default='chromium', choices=('chromium', 'firefox', 'webkit'))
args.add_argument('--moments', action='store_true', help='only load the game at every kind of moment while sw.js changes')
options = args.parse_args()
problems = []

# ---------------- the site ----------------
site = pathlib.Path(tempfile.mkdtemp(prefix='atmospheric-site-'))
home = site / 'solitaire'
OURS = [f for f in website.files() if f != '.htaccess']


def upload(folder):
    """Put the game into a folder of the site."""
    for f in OURS:
        (folder / f).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy(ROOT / f, folder / f)
    # (on the real one it takes its time, not to get in the way of the game)
    (folder / 'sw.js').write_text((ROOT / 'sw.js').read_text().replace('PAUSE = 20', 'PAUSE = 2'))


upload(home)
(home / 'about').mkdir()
(home / 'about' / 'index.html').write_text('<title>Another page</title>')
(site / 'index.html').write_text('<title>The home page</title>')


class Server(http.server.SimpleHTTPRequestHandler):
    """The site's server. asked: what was asked for. up: is it there? before: what to do before it gives a file, by its path.
    moved: the game's new address, if it has one."""
    asked = []
    up = True
    before = {}
    moved = None

    def log_message(self, *a):
        """Say nothing."""

    def end_headers(self):
        """Have browsers ask each time whether a file is still the same, as on the real one (.htaccess)."""
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def do_GET(self):
        """Give a file, unless there's no connection."""
        if not Server.up:
            return self.connection.close()
        if Server.moved and self.path.startswith('/solitaire/'):
            self.send_response(301)
            self.send_header('Location', Server.moved + self.path.removeprefix('/solitaire/'))
            self.send_header('Content-Length', '0')
            return self.end_headers()
        path = self.path.split('?')[0].removeprefix('/solitaire/')
        Server.asked.append(path)
        Server.before.get(path, lambda: None)()
        super().do_GET()


server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Server, directory=str(site)))
server.handle_error = lambda *a: None  # (a page that goes away in the middle of a file is no problem)
threading.Thread(target=server.serve_forever, daemon=True).start()
GAME = f'http://127.0.0.1:{server.server_port}/solitaire/'


def change(file, old, new):
    """Upload a changed file. (A server only knows whole seconds of the time of a change, so it gets a later one.)"""
    at = home / file
    text = at.read_text()
    assert old in text, f'{old} is not in {file}'
    at.write_text(text.replace(old, new))
    change.time = max(getattr(change, 'time', 0), time.time()) + 2
    os.utime(at, (change.time, change.time))


def tell_sums():
    """Put files.json there, as it is in the zip (tools/website.py), for the files as they are now."""
    there = [str(f.relative_to(home)) for f in home.rglob('*') if f.is_file() and 'beta' not in f.parts and f.name != 'files.json']
    (home / 'files.json').write_text(website.sums(home, there))


def later(page, seconds=70):
    """So many seconds go by for the page, and the player comes back to it."""
    # (the page's clock is ahead from now on)
    page.evaluate('''(ms) => { const now = Date.now; /* the time, and that much more */ Date.now = () => now() + ms; document.dispatchEvent(new Event('visibilitychange')); }''', seconds * 1000)


def new_version(n):
    """Danny raises the version."""
    now = (home / 'index.html').read_text().split('name="version" content="')[1].split('"')[0]
    change('index.html', f'content="{now}"', f'content="v{n}"')


# ---------------- the game ----------------
def check(ok, what):
    """Note whether something is as it should be."""
    print('ok  ' if ok else 'FAIL', what, flush=True)
    if not ok:
        problems.append(what)


def open_game(context, address=GAME):
    """The game, saving itself as it does on the website."""
    page = context.new_page()
    page.on('pageerror', lambda e: problems.append(f'an error on the page: {e}'))
    page.goto(f'{address}#saved')
    page.wait_for_selector('#btn-play')
    return page


VERSION = "document.querySelector('#dlg-options footer span').textContent.split(' v')[1]"
# What's saved: { the name of a copy: the files in it }
COPIES = """async () => Object.fromEntries(await Promise.all((await caches.keys()).map(async (name) =>
  [name, (await (await caches.open(name)).keys()).map((r) => r.url)])))"""


def copies(page, game=GAME):
    """The game's own copies that are whole (or the beta's): a list of the files in each, the oldest first."""
    found = page.evaluate(COPIES)
    return [[f.removeprefix(game) for f in files] for name, files in sorted(found.items()) if name.startswith(f'game {game} ') and f'{game}?whole' in files]


def styles(page):
    """Something from the styles, to see which version of them is there."""
    return page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--bar-max')").strip()


def wait(until, what, seconds=90):
    """Wait for something, and note whether it came. (It takes long when the computer has other things to do.)"""
    end = time.time() + seconds
    while time.time() < end:
        try:
            if until():
                return check(True, what)
        except Exception:
            pass  # (the page is just being loaded again)
        time.sleep(.1)
    check(False, what)


def play_a_little(page, how):
    """The scene, a deal, a hint (which asks the solver, on a thread of its own), another theme and its picture."""
    page.wait_for_function("document.getElementById('bg').children.length")
    page.click('#btn-play')
    page.wait_for_selector('#board:not(.empty)')
    page.wait_for_timeout(2500)
    page.click('#btn-hint')
    page.wait_for_selector('.pointed', timeout=20000)
    page.click('#btn-menu')
    page.wait_for_function("!document.getElementById('menu').hidden && !document.body.classList.contains('turning')")
    page.click('#btn-themes')
    page.locator('#theme-list button', has_text='Lighthouse').click()
    page.wait_for_function("document.documentElement.dataset.theme === 'lighthouse'")
    page.wait_for_timeout(700)
    seen = page.evaluate("""() => ({ picture: [...document.querySelectorAll('#theme-list img')].filter((i) => i.complete && !i.naturalWidth).length,
      deck: getComputedStyle(document.documentElement).getPropertyValue('--card-back').length })""")
    page.click('#dlg-themes [data-close]')
    check(not seen['picture'] and seen['deck'] > 6000, f'{how}, it can be played: the scene, a deal, a hint, another theme with its deck and pictures')


def main(context):
    """All of it, one thing after another."""
    # the site's other pages keep things too
    other = context.new_page()
    other.goto(GAME.replace('solitaire/', ''))
    other.evaluate("async () => { localStorage.theirs = 1; await (await caches.open('theirs')).put('/theirs', new Response('theirs')); }")

    print('\nThe first visit')
    page = open_game(context)
    wait(lambda: len(copies(page)) == 1 and '?rest' in copies(page)[0], 'the game saves itself')
    [copy] = copies(page)
    # (what's only for the outside of the game isn't needed to play it)
    outside = [f for f in OURS if f.startswith(('img/icon-', 'img/screenshots/', 'img/link-', 'privacy/', 'api/')) or f in ('icon.svg', 'LICENSE', 'robots.txt', 'sitemap.xml', 'fonts/outfit-LICENSE.txt', 'fonts/lexend-LICENSE.txt', 'themes/source.json')]
    missing = {f for f in OURS if f not in outside} - {f or 'index.html' for f in copy} - {'index.html'}
    check(not missing, f'all of it is there: {len(copy)} files' if not missing else f"these aren't in the copy: {sorted(missing)}")

    print('\nWithout a connection')
    Server.up = False
    page.reload()
    page.wait_for_selector('#btn-play')
    play_a_little(page, 'without a connection')
    page.click('#btn-options')
    page.select_option('#languages', 'es')
    page.wait_for_timeout(500)
    check(page.evaluate('document.documentElement.lang') == 'es' and page.inner_text('#btn-play') != 'Play', 'also in a language that was never chosen before')
    page.select_option('#languages', 'en-US')
    page.wait_for_timeout(300)
    page.goto(f'{GAME}index.html?from=somewhere')
    check(page.title().startswith('Atmospheric Solitaire'), 'index.html works, and so does something after the address')
    Server.up = True
    page.goto(f'{GAME}about/')
    check(page.title() == 'Another page', "another page in the game's folder is itself")
    page.close()

    print('\nA new version')
    new_version('9.1')
    change('css/game.css', '--bar-max: 60px', '--bar-max: 61px')
    (home / 'js' / 'extra.js').write_text('export const extra = 1;')
    change('js/idle.js', '/**', "import './extra.js';\n/**")
    Server.asked.clear()
    page = open_game(context)
    check(page.evaluate(VERSION) != '9.1', "it starts at once, as it was last time")
    check('js/app.js' not in Server.asked, 'without asking the server for anything')
    wait(lambda: page.evaluate(VERSION) == '9.1', 'then the new version comes by itself')
    wait(lambda: styles(page) == '61px', 'all of it', 5)
    wait(lambda: len(copies(page)) == 1 and 'js/extra.js' in copies(page)[0], 'and the old copy goes')
    check(any(f.startswith('decks/letters/') for f in copies(page)[0]), 'with the decks and pictures')

    print('\nIn the middle of a game')
    page.evaluate("localStorage.removeItem('atmospheric.renewed')")
    page.goto('about:blank')
    new_version('9.2')
    page = open_game(context)
    page.click('#btn-play')
    wait(lambda: len(copies(page)) == 2, 'a new version is saved while somebody is playing')
    page.wait_for_timeout(3000)
    check(page.evaluate(VERSION) == '9.1' and page.is_visible('#board'), 'and waits')
    page.click('#btn-menu')
    wait(lambda: page.evaluate(VERSION) == '9.2', 'until they are back at the menu')
    page.close()

    print('\nWhen an upload goes wrong')
    other.evaluate("localStorage.removeItem('atmospheric.renewed')")
    kept = (home / 'js' / 'extra.js').read_text()
    (home / 'js' / 'extra.js').unlink()
    new_version('9.3')
    page = open_game(context)
    Server.asked.clear()
    wait(lambda: 'js/extra.js' in Server.asked, 'a new version without one of its files is looked at')
    page.wait_for_timeout(3000)
    check(page.evaluate(VERSION) == '9.2' and len(copies(page)) == 1, "but isn't taken")
    page.close()
    (home / 'js' / 'extra.js').write_text(kept)
    # half of it is there when the game looks: the styles come only after they were asked for the first time
    slow = lambda: (Server.before.clear(), change('css/game.css', '--bar-max: 61px', '--bar-max: 62px'))
    Server.before['js/win-show.js'] = slow
    page = open_game(context)
    wait(lambda: page.evaluate(VERSION) == '9.3', 'it is once the file is there')
    wait(lambda: styles(page) == '62px', "and one that's just being uploaded comes whole", 5)
    page.close()

    print('\nWith the list of what is in each file')
    other.evaluate("localStorage.removeItem('atmospheric.renewed')")
    # (a file that's new, one that has changed, and one that's gone)
    change('js/idle.js', "import './extra.js'", "import './extra-2.js'")
    (home / 'js' / 'extra.js').rename(home / 'js' / 'extra-2.js')
    change('css/game.css', '--bar-max: 62px', '--bar-max: 63px')
    new_version('9.31')
    tell_sums()
    Server.asked.clear()
    page = open_game(context)
    wait(lambda: page.evaluate(VERSION) == '9.31', 'a new version comes')
    wait(lambda: styles(page) == '63px' and len(copies(page)) == 1, 'all of it', 20)
    extras = {f for f in copies(page)[0] if f.startswith('js/extra')}
    check(extras == {'js/extra-2.js'}, f"with its new file, and without one that's gone {sorted(extras)}")
    asked = sorted(set(Server.asked) - {'', 'sw.js'})
    check(asked == ['css/game.css', 'files.json', 'js/extra-2.js', 'js/idle.js'], f"and only what's new was asked for {asked}")
    missing = {f for f in OURS if f not in outside and f != 'index.html'} - set(copies(page)[0])
    check(not missing, f'nothing else got lost {sorted(missing) or ""}')
    # the player comes back to a page that was open all the time. (First it has to have looked once by itself)
    page.wait_for_function("document.getElementById('bg').children.length")
    page.wait_for_timeout(5000)
    change('css/game.css', '--bar-max: 63px', '--bar-max: 64px')
    new_version('9.32')
    tell_sums()
    later(page, 5)
    page.wait_for_timeout(1500)
    check(page.evaluate(VERSION) == '9.31', "a page that's still open doesn't look all the time")
    later(page)
    wait(lambda: page.evaluate(VERSION) == '9.32' and styles(page) == '64px', 'but does when the player comes back to it')
    page.wait_for_selector('#btn-play')
    # at the table: nobody has touched it yet since the page was opened
    page.click('#btn-play')
    page.wait_for_selector('#board:not(.empty)')
    page.wait_for_timeout(2500)
    page.keyboard.press('d')
    page.wait_for_timeout(800)
    cards = "localStorage.getItem('atmospheric.game')"
    page.close()
    other.evaluate("localStorage.removeItem('atmospheric.renewed')")
    page = open_game(context)
    page.wait_for_function("document.getElementById('bg').children.length")
    page.click('#btn-play')
    page.wait_for_timeout(5000)
    new_version('9.33')
    tell_sums()
    later(page)
    page.mouse.click(5, 5)
    page.evaluate("dispatchEvent(new Event('pagehide'))")
    was = json.loads(page.evaluate(cards))
    wait(lambda: len(copies(page)) == 2, 'another one is there while somebody is at the table')
    page.wait_for_timeout(2500)
    check(page.evaluate(VERSION) == '9.32', 'and it waits, as they are playing')
    page.reload()
    page.wait_for_selector('#board:not(.empty)')
    check(page.evaluate(VERSION) == '9.33', 'when the page is loaded again, it is there')
    new_version('9.34')
    tell_sums()
    page.evaluate("localStorage.removeItem('atmospheric.renewed')")
    later(page)
    wait(lambda: page.evaluate(VERSION) == '9.34' and page.is_visible('#board'), "one that comes before they've touched anything starts at once, at the table")
    page.evaluate("dispatchEvent(new Event('pagehide'))")
    now = json.loads(page.evaluate(cards))
    check([now['deck'], now['tab'], now['moves']] == [was['deck'], was['tab'], was['moves']], 'with the same cards')
    page.click('#btn-menu')
    page.close()
    # the list is there, but one of the files isn't yet, and comes only after it was asked for the first time
    other.evaluate("localStorage.removeItem('atmospheric.renewed')")
    before = (home / 'css' / 'game.css').read_text()
    change('css/game.css', '--bar-max: 64px', '--bar-max: 65px')
    new_version('9.35')
    tell_sums()
    (home / 'css' / 'game.css').write_text(before)
    change('css/game.css', '--bar-max: 64px', '--bar-max: 64px')
    # (when it's asked for the second time, the new one is there)
    Server.before['css/game.css'] = lambda: Server.asked.count('css/game.css') > 1 and (Server.before.clear(), change('css/game.css', '--bar-max: 64px', '--bar-max: 65px'))
    Server.asked.clear()
    page = open_game(context)
    wait(lambda: page.evaluate(VERSION) == '9.35', "a version whose list doesn't go with its files yet comes too")
    wait(lambda: styles(page) == '65px', 'and whole', 5)
    page.close()
    # an old list that was left there
    other.evaluate("localStorage.removeItem('atmospheric.renewed')")
    change('css/game.css', '--bar-max: 65px', '--bar-max: 66px')
    new_version('9.36')
    page = open_game(context)
    wait(lambda: page.evaluate(VERSION) == '9.36' and styles(page) == '66px', 'and one with a list from before')
    page.close()
    (home / 'files.json').unlink()

    print('\nWithout a new number')
    other.evaluate("localStorage.removeItem('atmospheric.renewed')")
    change('js/idle.js', '// Work that', '// Work which')
    page = open_game(context)
    Server.asked.clear()
    wait(lambda: '' in Server.asked, 'the game asks for the page')
    page.wait_for_timeout(1500)
    check(set(Server.asked) <= {'', 'sw.js'} and len(copies(page)) == 1, f'and for nothing else, but for sw.js {Server.asked}')
    page.evaluate("""async () => { for (const name of await caches.keys()) { const copy = await caches.open(name); const mark = [...await copy.keys()].find((r) => r.url.endsWith('?whole'));
      if (mark) await copy.put(mark, new Response(Date.now() - 25 * 60 * 60 * 1000)); } }""")
    page.close()
    page = open_game(context)
    page.wait_for_timeout(1000)
    there = "async () => (await (await caches.open((await caches.keys()).filter((n) => n.startsWith('game ')).sort().at(-1))).match(new URL('js/idle.js', location.href))).text()"
    wait(lambda: page.evaluate(there).startswith('// Work which') and len(copies(page)) == 1, 'but once a day at every file')
    page.close()

    print('\nA server that says something else each time')
    other.evaluate("localStorage.removeItem('atmospheric.renewed')")
    # (a new version, every time that it's asked for something)
    Server.before[''] = lambda: new_version(time.time())
    page = open_game(context)
    loads = []
    page.on('load', lambda: loads.append(1))
    page.wait_for_timeout(25000)
    Server.before.clear()
    check(len(loads) == 1, f"the game isn't loaded again and again ({len(loads)} times)")
    page.close()

    print('\nA new sw.js')
    other.evaluate("localStorage.removeItem('atmospheric.renewed')")
    change('sw.js', '// Keeps a', '// Keeps one')
    new_version('9.5')
    page = open_game(context)
    workers = "navigator.serviceWorker.getRegistration().then((r) => ['installing', 'waiting', 'active'].filter((which) => r[which]).join())"
    wait(lambda: page.evaluate(workers) == 'waiting,active', 'waits while the game is open')
    wait(lambda: page.evaluate(VERSION) == '9.5', "which doesn't keep a new version from coming")
    page.close()
    other.goto('about:blank')  # (it's within reach of the old one)
    page = open_game(context)
    wait(lambda: page.evaluate(workers) == 'active', 'takes over when the game is opened again')
    page.wait_for_timeout(1500)
    Server.up = False
    page.reload()
    page.wait_for_selector('#btn-play')
    play_a_little(page, 'and without a connection')
    Server.up = True
    other.goto(GAME.replace('solitaire/', ''))
    theirs = other.evaluate("async () => localStorage.theirs + await (await (await caches.open('theirs')).match('/theirs')).text()")
    check(theirs == '1theirs', "what the site's other pages keep is still there")
    page.close()

    print('\nThe game goes to another address')
    other.evaluate("localStorage.removeItem('atmospheric.renewed')")
    (site / 'elsewhere').symlink_to(home)
    Server.moved = GAME.replace('127.0.0.1', 'localhost').replace('solitaire', 'elsewhere')
    page = open_game(context)
    check(page.evaluate('location.href').startswith(GAME), 'it starts as it was last time')
    wait(lambda: page.evaluate('location.href').startswith(Server.moved), 'then goes to the new one')
    page.wait_for_function("document.getElementById('bg').children.length")
    check(list(other.evaluate(COPIES)) == ['theirs'], 'and leaves nothing behind at the old one')
    wait(lambda: '?rest' in [f.removeprefix(Server.moved) for files in page.evaluate(COPIES).values() for f in files], 'it saves itself there')


def beside(context):
    """The beta is inside the game's own folder, so a browser takes the two for one site. Do they leave each other alone?"""
    print('\nThe game and its beta')
    Server.moved = None
    beta = f'{GAME}beta/solitaire/'
    upload(home / 'beta' / 'solitaire')

    def opened(address):
        """Open the game or the beta, and wait for its scene, which comes last. (WebKit complains about a page that's left
        before that.)"""
        page = open_game(context, address)
        page.wait_for_function("document.getElementById('bg').children.length")
        return page

    page = opened(GAME)
    wait(lambda: '?rest' in copies(page)[0], 'the game saves itself')
    page.click('#btn-play')
    page.wait_for_selector('#board:not(.empty)')
    page.wait_for_timeout(2500)
    page.keyboard.press('d')
    page.wait_for_timeout(1000)
    kept = "Object.entries(localStorage).filter(([key]) => !key.startsWith('atmospheric.beta.') && !key.endsWith('.renewed')).sort().join()"
    page.close()
    page = opened(GAME)
    before = page.evaluate(kept)
    ours = styles(page)
    page.close()

    page = opened(beta)
    check(page.evaluate(VERSION).endswith(' beta'), 'the beta says that it is one')
    wait(lambda: '?rest' in copies(page, beta)[0] and len(copies(page)) == 1, "it saves itself too, and leaves the game's copy")
    play_a_little(page, 'next to the game')
    check(page.evaluate(kept) == before and page.evaluate("'atmospheric.beta.game' in localStorage"), 'its games, settings and statistics are its own')
    page.close()

    change('beta/solitaire/css/game.css', '--bar-max: 60px', '--bar-max: 73px')
    page = opened(beta)
    check(styles(page) == '73px', f"what's uploaded to it shows at once, without another number ({styles(page)})")
    wait(lambda: len(copies(page, beta)) == 2, 'and is saved, in a new copy')
    page.close()
    page = opened(GAME)
    check(styles(page) == ours and not page.evaluate(VERSION).endswith('beta'), f'and the game is as it was ({ours})')
    page.close()

    Server.up = False
    page = opened(beta)
    check(page.evaluate(VERSION).endswith(' beta') and styles(page) == '73px', 'without a connection, the beta is as it was last')
    page.close()
    page = opened(GAME)
    check(styles(page) == ours and page.evaluate(kept) == before, 'and so is the game')
    page.close()
    Server.up = True

    new_version('9.8')
    page = opened(GAME)
    wait(lambda: page.evaluate(VERSION) == '9.8', 'the game gets its next version')
    page.wait_for_function("document.getElementById('bg').children.length")
    page.close()
    page = opened(beta)
    check(page.evaluate(VERSION).endswith(' beta') and '9.8' not in page.evaluate(VERSION), 'and the beta keeps its own')
    wait(lambda: len(copies(page)) == len(copies(page, beta)) == 1, 'there is one copy of each')


def moments(context):
    """Load the game at every kind of moment after sw.js changed. Does it always come up? (When a new one took over at
    once, with skipWaiting(), Chrome waited for ever if the page was loaded 5.5 seconds later or more.)"""
    print('\nLoading the game while sw.js changes')
    page = open_game(context)
    wait(lambda: '?rest' in copies(page)[-1], 'the game saves itself')
    there = "document.getElementById('bg').children.length"  # (the scene, which comes last)
    n = 0
    for new in ('a new sw.js', 'a new sw.js and a new version'):
        for how in ('loaded again', 'closed and opened again'):
            never = []
            longest = 0
            for tenths in range(0, 80, 7):
                n += 1
                page.wait_for_function(there)
                said = len(problems)
                change('sw.js', (home / 'sw.js').read_text().split('\n')[0], f'// Number {n}')
                if 'version' in new:
                    new_version(f'8.{n}')
                page.reload()
                page.wait_for_timeout(tenths * 100)
                start = time.time()
                try:
                    if how == 'loaded again':
                        page.reload(timeout=8000)
                    else:
                        page.close()
                        page = open_game(context)
                    page.wait_for_function(there, timeout=8000)
                    del problems[said:]  # (WebKit complains about a page that's left while it's still being loaded)
                except Exception:
                    never.append(tenths / 10)
                    page.close()
                    page = open_game(context)
                longest = max(longest, time.time() - start)
            check(not never and longest < 3, f'{new}, and the game is {how}: it takes {longest:.1f} seconds at most' + (f', and it never comes after {never} seconds' if never else ''))


def pictures():
    """The pictures that the manifest and the link preview name: are they there, and as large as they say?"""
    print('\nFor installing and sharing')
    manifest = json.loads((ROOT / 'manifest.webmanifest').read_text())
    wrong = []
    for p in manifest['icons'] + manifest['screenshots']:
        if p['sizes'] != 'any' and 'x'.join(map(str, Image.open(ROOT / p['src']).size)) != p['sizes'] or not (ROOT / p['src']).exists():
            wrong.append(p['src'])
    check(not wrong, f'the pictures in the manifest are there, in the sizes that it says {wrong or ""}')
    for shape in ('narrow', 'wide'):
        check(len({p['sizes'] for p in manifest['screenshots'] if p['form_factor'] == shape}) == 1, f'and the {shape} screenshots have one size')
    page = (ROOT / 'index.html').read_text()
    address = page.split('property="og:image" content="')[1].split('"')[0]
    preview = ROOT / address.removeprefix('https://atmosolitaire.com/')
    size = [int(page.split(f'og:image:{side}" content="')[1].split('"')[0]) for side in ('width', 'height')]
    check(preview.exists() and list(Image.open(preview).size) == size and preview.stat().st_size < 300_000, 'the link preview too, and small enough for everybody (300 KB)')


if not options.moments:
    pictures()
# (With a folder to keep things in, as players' browsers have. Without one, as in a private window, WebKit forgets what's
# saved when the worker that saved it goes. Then the game comes from the server, and saves itself again.)
with sync_playwright() as playwright:
    for part in (moments,) if options.moments else (main, beside):
        profile = tempfile.mkdtemp(prefix='atmospheric-browser-')
        chosen = getattr(playwright, options.browser).launch_persistent_context(profile, viewport={'width': 412, 'height': 883})
        part(chosen)
        chosen.close()
        shutil.rmtree(profile, ignore_errors=True)
shutil.rmtree(site, ignore_errors=True)
print('\nAll good.' if not problems else '\nProblems:\n  ' + '\n  '.join(problems))
sys.exit(bool(problems))
