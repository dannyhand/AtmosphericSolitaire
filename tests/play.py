"""Plays the game in a browser, with real taps and drags.

  python3 tests/play.py                    everything (about five minutes)
  python3 tests/play.py menu leaving       only these parts (their names are at the end of this file)
  python3 tests/play.py --browser webkit   in Safari's engine instead of Chrome's (or firefox)
  python3 tests/play.py --pictures DIR     also saves pictures: every theme, and every size
  python3 tests/play.py sizes --sizes 256x560,740x360 --languages vi    only at these, and in these

Needs Playwright and its browsers: pip install playwright && playwright install
TOOLS.md says more.
"""
import argparse, datetime, functools, http.server, io, itertools, json, pathlib, random, re, sys, threading
from PIL import Image
from playwright.sync_api import sync_playwright
from fits import TOO_SMALL

ROOT = pathlib.Path(__file__).resolve().parent.parent
problems = []

# The sizes everything is checked at, in CSS pixels (the same as Lettersphere's)
MAIN = (412, 883)      # Android phone: our main size
SIZES = [(256, 560),   # the narrowest we allow
         (280, 653),   # Galaxy Fold, folded
         (390, 844),   # iPhone
         MAIN,
         (740, 360),   # phone on its side
         (768, 1024), (820, 1180),  # tablet, upright
         (1024, 768),  # tablet on its side
         (1280, 800),  # laptop
         (1920, 1080)]  # desktop
# The languages that the game has, by their tags
LANGUAGES = re.findall(r"'?([\w-]+)'?: '", re.search(r'LANGUAGES = \{(.*?)\}', (ROOT / 'js' / 'i18n.js').read_text(encoding='utf8'))[1])


class Quiet(http.server.SimpleHTTPRequestHandler):
    """Serves the game's files, without printing each request."""

    def log_message(self, *a):
        """Say nothing."""


server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT)))
threading.Thread(target=server.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{server.server_port}/#test'


def check(ok, what):
    """Print whether something is as it should be, and remember it if it isn't."""
    print(('ok   ' if ok else 'FAIL ') + what, flush=True)
    if not ok:
        problems.append(what)


# ---------------- opening the game ----------------
def open_page(size=MAIN, settings=None, game=None, before=None, wait=True, url=URL, **context):
    """The game on its menu, with these settings and this game saved. before(page): something to do first."""
    ctx = browser.new_context(viewport={'width': size[0], 'height': size[1]}, **context)
    saved = {'atmospheric.settings': {'sound': False, **(settings or {})}}
    if game:
        saved['atmospheric.game'] = game
    # (the apps send their deals to the real server: never from here. tests/global.py tries that out)
    ctx.route('https://atmosolitaire.com/api/', lambda route: route.fulfill(status=200, body='{"ok":true}', headers={'Access-Control-Allow-Origin': '*'}))
    ctx.add_init_script(
        'if (!sessionStorage.seeded) { sessionStorage.seeded = 1; for (const [k, v] of Object.entries(%s)) localStorage.setItem(k, JSON.stringify(v)); }'
        % json.dumps(saved))
    page = ctx.new_page()
    page.errors = []
    page.on('pageerror', lambda e: page.errors.append(str(e)))
    page.on('console', lambda m: m.type == 'error' and page.errors.append(m.text))
    if before:
        before(page)
    page.goto(url)
    if wait:
        page.wait_for_function('window.game')
    return page


def open_game(*args, **more):
    """...and the same at the table, with the cards dealt."""
    page = open_page(*args, **more)
    page.click('#btn-play')
    at_table(page)
    return page


def comes(page, what, ms):
    """Does this come true on the page within so many ms? (wait_for_function sometimes misses it in Safari's engine, when that has much to draw.)"""
    for _ in range(ms // 100):
        if page.evaluate(what):
            return True
        page.wait_for_timeout(100)
    return False


def done(page):
    """The end of a page: nothing may have gone wrong on it."""
    check(not page.errors, f'no errors {page.errors or ""}')
    page.context.close()


STILL = "!document.querySelector('.screen:not([hidden])').getAnimations().length && !document.body.classList.contains('turning')"


def at_table(page):
    """Wait until the table shows and its cards are dealt."""
    page.wait_for_function(f"window.game && game.Game.S && !game.dealing() && !game.board.isClear() && document.getElementById('menu').hidden && {STILL}", timeout=60000)


def at_menu(page):
    """Wait until the menu shows, and has stopped turning."""
    page.wait_for_function(f"window.game && document.getElementById('table').hidden && {STILL}")


def state(page):
    """The game (see newState in js/rules.js)."""
    return page.evaluate('game.Game.S')


def theme(page):
    """The id of the theme on the screen."""
    return page.evaluate('document.documentElement.dataset.theme')


def cards(page):
    """Where every card is."""
    s = state(page)
    return [s['stock'], s['waste'], s['found'], s['tab']]


def shoot(page, name):
    """Save a picture, if they're asked for."""
    if options.pictures:
        options.pictures.mkdir(parents=True, exist_ok=True)
        page.wait_for_timeout(400)
        page.screenshot(path=options.pictures / f'{name}.png')


def tap_deck(page):
    """Tap the deck, like a finger would."""
    page.mouse.click(*page.evaluate("(() => { const r = game.board.slotEls.stock.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] })()"))


def nearly_won():
    """Every card in the columns face up, the foundations empty."""
    tab = [[] for _ in range(7)]
    for r in range(12, -1, -1):
        for s, (even, odd) in enumerate([(0, 2), (2, 0), (1, 3), (3, 1)]):
            tab[s].append((even if r % 2 == 0 else odd) * 13 + r)
    return dict(stock=[], waste=[], found=[[], [], [], []], tab=tab, up=[True] * 52, fan=0, draw=3, daily=None,
                deck=list(range(52)), seed=1, moves=60, time=100, score=100, paid={}, started=True, won=False)


def longest(date=None):
    """The longest column there can be: six hidden cards, then a king down to an ace. And the longest numbers. It's a Daily Deal: of this
    date, or else of today, as those have the longest name."""
    column = [(0 if r % 2 else 2) * 13 + r for r in range(12, -1, -1)]
    rest = [c for c in range(52) if c not in column]
    up = [False] * 52
    tab = []
    for i in range(6):
        tab.append(rest[:i + 1])
        rest = rest[i + 1:]
    tab.append(rest[:6] + column)
    for t in tab:
        up[t[-1]] = True
    for c in column:
        up[c] = True
    return dict(stock=rest[6:], waste=[], found=[[], [], [], []], tab=tab, up=up, fan=0, draw=3, daily=date or str(datetime.date.today()),
                deck=list(range(52)), seed=1, moves=1089, time=6000, score=1085, paid={}, started=True, won=False)


# what must be true of a game, and of where its cards are on the screen
CHECK = """() => {
  const { S } = game.Game, { positions, U } = game.board, bad = [];
  const seen = [S.stock, S.waste, ...S.found, ...S.tab].flat();
  if (new Set(seen).size !== 52 || seen.length !== 52) bad.push('cards lost or doubled');
  // is it a heart or a diamond?
  const red = c => c < 26;
  // from 0 for an ace to 12 for a king
  const rank = c => c % 13;
  S.found.forEach((f, i) => f.forEach((c, k) => c !== i * 13 + k && bad.push('foundation out of order')));
  for (const t of S.tab) t.forEach((c, k) => {
    if (k === t.length - 1 && !S.up[c]) bad.push('last card hidden');
    if (k && S.up[t[k - 1]] && !(S.up[c] && red(c) !== red(t[k - 1]) && rank(c) === rank(t[k - 1]) - 1)) bad.push('column out of order');
  });
  const r = game.board.board.getBoundingClientRect(), bar = document.getElementById('bar').getBoundingClientRect();
  for (const p of Object.values(positions)) {
    if (r.left + p.x * U < -1 || r.left + (p.x + 44) * U > innerWidth + 1) bad.push('card off the side');
    if (r.top + p.y * U < 0) bad.push('card off the top');
  }
  for (const t of S.tab) t.forEach(c => (positions[c].y + 64) * U > bar.top && bad.push('card under the bar'));
  return [...new Set(bad)];
}"""


# ---------------- the parts ----------------
def animations():
    """The animations, undo and hints."""
    page = open_game()
    first = state(page)
    tap_deck(page)
    turning = page.evaluate("game.Game.S.waste.map(c => game.board.cardEls[c].face.getAnimations().length)")
    tilts = page.evaluate("game.Game.S.waste.map(c => /rotate\\(([-.\\d]+)/.exec(game.board.cardEls[c].style.transform)?.[1])")
    check(turning == [1, 1, 1], f'drawn cards turn over {turning}')
    check(len({*tilts}) == 3 and all(abs(float(x)) <= 4.5 for x in tilts), f'and lie loosely {tilts}')
    page.wait_for_function("game.Game.S.waste.every(c => game.board.cardEls[c].face.className === 'face' && !game.board.cardEls[c].face.getAnimations().length)", timeout=5000)
    check(True, 'face up afterwards')
    page.keyboard.press('z')
    page.wait_for_timeout(400)
    check(cards(page) == [first['stock'], [], first['found'], first['tab']], 'undo puts them back')
    page.click('#btn-hint')
    page.wait_for_selector('.pointed', timeout=20000)
    check(True, 'a hint glows')

    page.keyboard.press('n')
    page.click('#dlg-new [data-deal=again]')
    page.wait_for_timeout(100)
    at_table(page)
    s = state(page)
    check(s['tab'] == first['tab'] and not s['started'], 'the same deal can be started again')
    page.click('#btn-new')
    page.click('#dlg-new [data-deal=daily]')
    page.wait_for_function('game.Game.S.daily', timeout=60000)
    at_table(page)
    daily = state(page)['deck']
    page.click('#btn-new')
    page.click('#dlg-new [data-deal=new]')
    page.wait_for_function('!game.Game.S.daily')
    at_table(page)
    check(state(page)['deck'] != daily, 'the Daily Deal, and a new one after it')
    done(page)


def menu():
    """The menu, the theme selector, the options and the statistics."""
    page = open_page()

    def showing():
        """The screen that shows."""
        return page.evaluate("[...document.querySelectorAll('.screen:not([hidden])')].map(s => s.id).join()")

    check(showing() == 'menu' and state(page) is None, 'opens on the menu, with nothing dealt')
    check(page.evaluate("document.querySelector('#menu-card .face').className") == 'face back', "its card wears the theme's back")
    page.click('#menu-card')
    page.wait_for_function("document.querySelector('#menu-card .face').className === 'face' && !document.querySelector('.turner').getAnimations().length")
    check(page.evaluate("document.querySelector('#menu-card .face-art').childElementCount") > 2, 'and turns over to a face')
    page.click('#btn-games')
    page.click('[data-kind="1"]')
    page.click('#dlg-games [data-close]')
    check(page.inner_text('#btn-play small') == 'Draw 1' and page.inner_text('#btn-games small') == 'Klondike', 'Draw 1 chosen under Games')
    page.click('#btn-options')
    page.click('#dlg-options footer [data-help]')
    check(page.is_visible('#help-klondike'), '"How to play" in the options opens Help')
    page.click('#dlg-help [data-close]')
    links = page.evaluate("[...document.querySelectorAll('a:not(#btn-update-open)')].map((a) => [a.href, a.target, a.rel])")
    # (the one for a new version of the app gets its address when there is one)
    check(links and all(href.startswith('https://') and target == '_blank' and rel == 'noopener' for href, target, rel in links), f'every link opens a page of its own {len(links)}')
    page.click('#dlg-options [data-close]')

    page.click('#btn-themes')
    tiles = page.evaluate('''async () => { const missing = []; for (const i of document.querySelectorAll('.tile img')) { i.loading = 'eager'; try { await i.decode(); } catch { missing.push(i.src); } }
      return { tiles: document.querySelectorAll('.tile').length, pictures: document.querySelectorAll('.tile img').length, themes: game.THEMES.length, missing }; }''')
    check(tiles['tiles'] == tiles['pictures'] == tiles['themes'] and not tiles['missing'], f'every theme has a tile and a picture {tiles}')
    bare = page.evaluate('''async () => { const all = [...document.querySelectorAll('.tile')];
      // are both its cards drawn, the back and the ace?
      const two = (t) => t.querySelectorAll('i > svg').length === 2;
      for (const t of all) { t.scrollIntoView(); for (let i = 0; i < 60 && !two(t); i++) await new Promise((r) => setTimeout(r, 50)); }
      return all.filter((t) => !two(t)).map((t) => t.dataset.theme); }''')
    check(not bare, f'and wears its deck {bare or ""}')
    page.click('#theme-kinds button:nth-child(4)')
    page.click('.tile[data-theme=castle]')
    check(theme(page) == 'castle' and page.get_attribute('.tile[data-theme=castle]', 'aria-pressed') == 'true', 'picking one shows it')
    page.click('#theme-any')
    check(theme(page) != 'castle', 'or one is picked for me')
    page.click('#theme-kinds button:nth-child(2)')
    page.click('.tile[data-theme=lagoon]')
    page.click('#dlg-themes h2')
    check(page.evaluate("document.getElementById('dlg-themes').open"), 'a tap on the selector keeps it open')
    page.mouse.click(20, 20)
    check(not page.evaluate("document.getElementById('dlg-themes').open"), 'and one outside closes it')

    page.click('#btn-play')
    at_table(page)
    check(state(page)['draw'] == 1 and showing() == 'table', 'Play turns to the table and deals')
    page.keyboard.press('d')
    page.wait_for_timeout(300)
    was = cards(page)
    page.reload()
    at_table(page)
    check(cards(page) == was and theme(page) == 'lagoon', 'loading the page again stays in the game, with the theme')
    page.click('#btn-menu')
    at_menu(page)
    check(page.inner_text('#btn-play b') == 'Continue', 'the menu offers to continue')
    t = state(page)['time']
    page.wait_for_timeout(2200)
    check(state(page)['time'] == t, 'the clock waits on the menu')
    page.click('#btn-games')
    page.click('[data-kind="3"]')
    check(page.inner_text('#games-note') == 'From the next deal on: Draw 3' and 'Draw 1' in page.inner_text('#games-play'), "changing to Draw 3 says that the game in progress doesn't")
    page.click('#dlg-games [data-close]')
    page.click('#btn-play')
    at_table(page)
    check(cards(page) == was, 'and the game is still there')

    page.go_back()
    at_menu(page)
    page.click('#btn-daily')
    page.click('#dlg-daily [data-close]')
    check(state(page)['daily'] is None, 'the Daily Deal asks before leaving a game')
    page.click('#btn-daily')
    page.click('#dlg-daily [data-deal]')
    page.wait_for_function('game.Game.S?.daily', timeout=60000)
    at_table(page)
    check(state(page)['daily'] and state(page)['draw'] == 3, 'then deals')
    page.click('#btn-menu')
    at_menu(page)
    check(page.inner_text('#btn-play') .split('\n')[-1] == 'Daily Deal', 'and the menu says which game is waiting')
    page.click('#btn-stats')
    check(page.inner_text('#stats tr:nth-child(2) td') == '1', 'the statistics count the game played')
    page.click('#btn-reset')
    page.click('#btn-reset-yes')
    check(page.inner_text('#stats tr:nth-child(2) td') == '0', 'and can be reset')
    done(page)


# Every word there is where the player is now: in the pop-up that's open, or else on the menu or the table. The ones for
# screen readers too.
WORDS = '''() => { const words = [], root = document.querySelector('dialog[open]') ?? document.querySelector('.screen:not([hidden])');
  const texts = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (texts.nextNode()) { const text = texts.currentNode.textContent.trim(); if (text && !texts.currentNode.parentElement.closest('svg')) words.push(text); }
  for (const el of [root, ...root.querySelectorAll('[aria-label], [title]')]) words.push(...['aria-label', 'title'].map((a) => el.getAttribute(a)).filter(Boolean));
  // (the clock goes on meanwhile)
  return words.map((word) => word.replace(/\\d+:\\d\\d/, '0:00')); }'''


def all_words(page):
    """All the words there are, from one end of the game to the other: { where: [...] }."""
    found = {'menu': page.evaluate(WORDS)}
    for what in ('games', 'help', 'themes', 'stats', 'options'):
        page.click(f'#btn-{what}')
        found[what] = page.evaluate(WORDS)
        page.click(f'#dlg-{what} [data-close]')
    page.evaluate(FILL)
    for what in ('won', 'daily', 'reset'):
        page.evaluate('id => document.getElementById(id).showModal()', f'dlg-{what}')
        found[what] = page.evaluate(WORDS)
        page.evaluate('id => document.getElementById(id).close()', f'dlg-{what}')
    page.click('#btn-play')
    at_table(page)
    found['table'] = page.evaluate(WORDS)
    page.click('#btn-new')
    found['new'] = page.evaluate(WORDS)
    page.click('#dlg-new [data-close]')
    page.click('#btn-menu')
    at_menu(page)
    return found


def languages():
    """The languages: the device's or the chosen one, changing it, and that every word there is comes from js/i18n/."""
    still = {'reduceMotion': True, 'themeShuffle': False}

    def shown(page):
        """The language of the page, by its tag, and by what the first button says."""
        return page.evaluate("[document.documentElement.lang, document.querySelector('#btn-games b').textContent, document.getElementById('languages').value]")

    for device, settings, expected in (('es-MX', {}, ['es', 'Juegos', 'es']), ('es', {}, ['es', 'Juegos', 'es']), ('en-GB', {}, ['en-US', 'Games', 'en-US']), ('fr-FR', {}, ['en-US', 'Games', 'en-US']),
                                       ('es-MX', {'language': 'en-US'}, ['en-US', 'Games', 'en-US']), ('en-US', {'language': 'es'}, ['es', 'Juegos', 'es']), ('en-US', {'language': 'gone'}, ['en-US', 'Games', 'en-US']),
                                       ('fil-PH', {}, ['fil', 'Mga Laro', 'fil']), ('tl', {}, ['fil', 'Mga Laro', 'fil']), ('vi-VN', {}, ['vi', 'Trò chơi', 'vi'])):
        page = open_page(settings={**still, **settings}, locale=device)
        check(shown(page) == expected, f'a device in {device}{", with " + settings["language"] + " chosen" if settings else ""}: {shown(page)}')
        done(page)

    # changed in the options, everything changes at once: the page is the same as one that was opened in that language
    game = nearly_won()
    for tag, games_there, options_there in (('es', 'Juegos', 'Opciones'), ('fil', 'Mga Laro', 'Mga Opsyon'), ('vi', 'Trò chơi', 'Tùy chọn')):
        page = open_page(settings=still, game=game)
        english = all_words(page)
        page.click('#btn-options')
        page.select_option('#languages', tag)
        page.wait_for_function("(tag) => document.documentElement.lang === tag", arg=tag)
        check(page.is_visible('#dlg-options') and page.inner_text('#options-title') == options_there, f'{tag}, chosen in the options, is there at once, with the options still open')
        page.click('#dlg-options [data-close]')
        changed = all_words(page)
        page.reload()
        page.wait_for_function('window.game')
        check(shown(page) == [tag, games_there, tag], 'and it stays, also when the page is loaded again')
        translated = all_words(page)
        different = {where: [pair for pair in zip(changed[where], translated[where]) if pair[0] != pair[1]][:3] for where in translated if changed[where] != translated[where]}
        check(not different, f'nothing is left in the other one {different or ""}')
        # (names, numbers and the cards' letters are the same in both)
        same = {where: sorted({w for w in translated[where] if w in english[where] and re.search('[a-z]{3}', w)}) for where in translated}
        names = {'Atmospheric', 'Solitaire', 'Atmospheric Solitaire', 'GitHub', 'dannyhand.us', 'English', 'Español', 'Filipino', 'Tiếng Việt', 'Klondike', 'Spider', 'FreeCell', 'Yukon', 'TriPeaks', 'Golf', 'Klondike, Draw 3', 'Lettersphere'}
        page.click('#btn-options')
        page.select_option('#languages', 'en-US')
        page.wait_for_function("document.documentElement.lang === 'en-US'")
        page.click('#dlg-options [data-close]')
        again = all_words(page)
        different = {where: [pair for pair in zip(again[where], english[where]) if pair[0] != pair[1]][:3] for where in english if again[where] != english[where]}
        check(not different, f'changed back, it is all as it was {different or ""}')
        shared = page.evaluate("async (tag) => { const [a, b] = await Promise.all(['en-US', tag].map(async (tag) => ({ ...(await import(new URL(`themes/names/${tag}.js`, location.href))).default, ...(await import(new URL(`js/i18n/${tag}.js`, location.href))).default }))); return Object.values(a).filter((text) => Object.values(b).includes(text)); }", tag)
        # (some are put together from several texts, as in "Draw 3, 0:00")
        known = lambda word: word in names or word in shared or all(part in shared for part in re.split(', |: ?', word) if re.search('[a-z]{3}', part))
        left = {where: [w for w in words if not known(w)] for where, words in same.items()}
        left = {where: words for where, words in left.items() if words}
        check(not left, f'no English is left in {tag} {left or ""}')
        done(page)

    # the font has every letter that a language uses. (One that it lacks comes from the next font, so it changes with that)
    for tag in LANGUAGES:
        page = open_page(settings={**still, 'language': tag})
        lacks = page.evaluate("""async (tag) => { const texts = (await Promise.all(['js/i18n', 'themes/names'].map((f) => import(new URL(`${f}/${tag}.js`, location.href))))).map((m) => JSON.stringify(m.default)).join('');
          const pen = document.createElement('canvas').getContext('2d'), own = getComputedStyle(document.body).fontFamily.split(',').slice(0, -2).join(',');
          await document.fonts.load(`40px ${own}`, texts);
          // how wide a letter is, with another font for those that aren't in ours
          const wide = (letter, other) => { pen.font = `40px ${own}, ${other}`; return pen.measureText(letter).width; };
          return [...new Set(texts)].filter((letter) => letter > ' ' && wide(letter, 'monospace') !== wide(letter, 'serif')).join(' '); }""", tag)
        check(not lacks, f"{tag}: the font has all of its letters {lacks}")
        done(page)

    # with every text in js/i18n/ and themes/names/ between brackets, whatever has none was written somewhere else
    def bracketed(route):
        """Answers with the English texts, in brackets."""
        file = route.request.url.split('/es.js')[0].split(f'{server.server_port}/')[1]
        code = (ROOT / file / 'en-US.js').read_text(encoding='utf8')
        route.fulfill(content_type='text/javascript', body=code.replace('export default', 'const texts =') + '''
          // a text between brackets, or all the texts in a group of them
          const mark = (text) => (typeof text === 'object' ? Object.fromEntries(Object.entries(text).map(([k, v]) => [k, mark(v)])) : `‹${text}›`);
          export default Object.fromEntries(Object.entries(texts).map(([k, v]) => [k, mark(v)]));''')

    page = open_page(settings={**still, 'language': 'es'}, game=game, before=lambda p: [p.route(f'**/{f}/es.js', bracketed) for f in ('js/i18n', 'themes/names')])
    outside = {}
    for id in page.evaluate("async () => Object.keys((await import(new URL('js/games/index.js', location.href))).GAMES)"):
        page.evaluate('id => game.Game.choose(id)', id)
        page.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
        for where, words in all_words(page).items():
            for word in words:
                rest = word
                while rest != (rest := re.sub('‹[^‹›]*(›|$)|^[^‹›]*›', '', rest)):  # (a link in it cuts a text in two)
                    pass
                # (the date is the browser's own)
                if re.search(r'[^\W\d_]{2}', rest) and word not in names and not re.fullmatch(r'\d+ [a-z]{3,4}\.?', word):
                    outside.setdefault(where, set()).add(word)
    check(not outside, f"every word comes from js/i18n/ {outside or ''}")
    page.unroute_all(behavior='wait')
    done(page)

    page = open_page(settings=still, before=lambda p: p.route('**/js/i18n/es.js', lambda r: r.abort()))
    page.click('#btn-options')
    page.select_option('#languages', 'es')
    page.wait_for_function("document.getElementById('say').textContent.length > 0")
    check(shown(page) == ['en-US', 'Games', 'en-US'] and page.inner_text('#say') == 'That language can’t be loaded now', "a language that can't be fetched: it says so, and stays as it is")
    page.context.close()


def shuffle():
    """Theme Shuffle: a different theme with every deal."""
    page = open_page(settings={'reduceMotion': True})
    check(theme(page) == 'seaside' and page.is_checked('#shuffle'), 'a new player starts in Seaside, with Theme Shuffle on')
    page.click('#btn-play')
    at_table(page)
    check(theme(page) == 'seaside', 'and is dealt the first game in it')
    seen = ['seaside'] + page.evaluate('''async () => { const seen = [], { deckHere } = await import(new URL('js/decks.js', location.href));
      for (let i = 1; i < game.Shuffle.POOL.length * 2; i++) { const next = game.Shuffle.next(); await game.Game.newGame('new'); const now = document.documentElement.dataset.theme;
        seen.push(now !== next ? `${now}, not ${next}` : deckHere(now) ? now : `${now} without its deck`); }
      return seen; }''')
    size = len(seen) // 2
    themes = page.evaluate('game.THEMES.map(t => t.id)')
    left_out = {'contrast', 'mono', 'color-safe', 'night-red'}
    check(set(seen[:size]) == set(seen[size:]) == set(themes) - left_out, f'every deal has another theme, and none comes back before all {size} have been seen (without {", ".join(sorted(left_out))})')
    check(all(a != b for a, b in zip(seen, seen[1:])), 'never the same twice in a row')

    now = theme(page)
    page.evaluate("game.Game.newGame('again')")
    check(theme(page) == now, 'the same deal again keeps its theme')
    page.keyboard.press('d')
    page.reload()
    at_table(page)
    check(theme(page) == now, 'and so does loading the page again')
    page.click('#btn-menu')
    at_menu(page)
    page.click('#shuffle')
    check(theme(page) == 'seaside', "turned off, the player's own theme is back")
    page.click('#shuffle')
    check(theme(page) == now, "and on again, the deal's")
    page.click('#btn-daily')
    page.click('#dlg-daily [data-deal]')
    page.wait_for_function('game.Game.S?.daily', timeout=60000)
    at_table(page)
    check(theme(page) != now, 'the Daily Deal has another one too')

    page.click('#btn-menu')
    at_menu(page)
    page.click('#btn-themes')
    page.click('#theme-kinds button:nth-child(1)')
    page.click('.tile[data-theme=daylight]')
    check(page.inner_text('#dlg-themes #say') == 'Theme Shuffle turned off' and not page.is_checked('#shuffle'), 'choosing a theme turns it off, and says so')
    page.click('#dlg-themes [data-close]')
    page.evaluate("game.Game.newGame('new')")
    check(theme(page) == 'daylight', 'and that theme stays')
    page.click('#shuffle')
    check(theme(page) != 'daylight', 'turned on in the middle of a game, it shows at once')
    done(page)
    page = open_page(settings={'theme': 'one that is gone'})
    check(theme(page) == 'seaside', "a theme that isn't there any more becomes Seaside")
    done(page)

    # its place in the round is kept while it's off
    deals = '''async (n) => { const seen = []; for (let i = 0; i < n; i++) { await game.Game.newGame('new'); seen.push(document.documentElement.dataset.theme); } return seen; }'''
    page = open_page(settings={'reduceMotion': True})
    page.click('#btn-play')
    at_table(page)
    seen = [theme(page)] + page.evaluate(deals, 19)
    coming = page.evaluate('game.Shuffle.next()')
    page.click('#btn-menu')
    at_menu(page)
    page.click('#shuffle')
    page.click('#btn-play')
    at_table(page)
    played = page.evaluate(deals, 5)
    page.reload()
    at_table(page)
    page.click('#btn-menu')
    at_menu(page)
    page.click('#shuffle')
    check(set(played) == {'seaside'} and theme(page) == coming, 'after deals without it, and a reload, it goes on with the theme that was next')
    seen.append(theme(page))
    seen += page.evaluate(deals, size - len(seen))
    check(len(set(seen)) == size, f'and the round still has all {size} themes, each once')
    done(page)
    own_themes(deals, size)


def own_themes(deals, size):
    """Theme Shuffle, with more than one game: each starts in Seaside, and its cards keep the theme they were dealt in.
    deals: a script that deals so many, and gives their themes. size: how many themes there are for it.
    """

    def to_menu():
        """Go to the menu, unless it's there already."""
        if page.is_visible('#table'):
            page.click('#btn-menu')
        at_menu(page)

    def pick(what):
        """Tap this in the picker, and give the theme that it comes to there."""
        if not page.is_visible('#dlg-games'):
            to_menu()
            page.click('#btn-games')
        page.click(what)
        page.wait_for_timeout(60)
        return theme(page)

    def go(game):
        """To this game's table by the picker. The themes: in the picker, and at the table."""
        there = pick(f'[data-pick={game}]')
        page.click('#games-play')
        at_table(page)
        return [there, theme(page)]

    def switch():
        """Turn it on or off, on the menu, and give the theme then."""
        page.keyboard.press('Escape')
        to_menu()
        page.click('#shuffle')
        return theme(page)

    # a new player, who tries a theme first
    page = open_page(settings={'reduceMotion': True})
    page.evaluate("game.pickTheme('daylight')")
    check([theme(page), switch(), *go('klondike')] == ['daylight'] + ['seaside'] * 3, 'a new player who chose a theme, and turns it on again, starts in Seaside after all')
    # a game that's new, and one that isn't any more
    klondike = page.evaluate(deals, 1)[0]
    page.keyboard.press('d')
    before = cards(page)
    check(klondike != 'seaside' and go('spider') == ['seaside'] * 2, "another game for the first time: in Seaside as soon as it's chosen, and in its first deal")
    spider = page.evaluate(deals, 1)[0]
    check(spider not in ('seaside', klondike), 'its next deal has the next theme')
    check(go('klondike') == [klondike] * 2 and cards(page) == before, 'back at the game from before: it has its own theme again, and already in the picker')
    page.reload()
    at_table(page)
    check(theme(page) == klondike and go('spider') == [spider] * 2, 'and so has the other one, also after loading the page again')
    go('klondike')
    check(pick('[data-kind=spider-2]') == klondike, "but not the theme of cards that go, as they don't suit what's chosen")
    page.click('#games-play')
    at_table(page)
    seen = ['seaside', klondike, spider, theme(page)] + page.evaluate(deals, size - 5)
    spider = seen[-1]
    looks = [pick(f'[data-pick={game}]') for game in ('golf', 'spider', 'golf')]
    page.keyboard.press('Escape')
    page.reload()
    at_menu(page)
    check(looks == ['seaside', spider, 'seaside'] and theme(page) == 'seaside' and go('golf') == ['seaside'] * 2, 'a game that was only chosen, and not dealt, is still new')
    seen += page.evaluate(deals, 1)
    golf = seen[-1]
    check(len(set(seen)) == size, f'none of that takes anything from the round: {size} themes, each once, besides the new games')

    # with it off, and on again
    to_menu()
    page.evaluate("game.pickTheme('daylight')")
    check([theme(page), *go('klondike'), *go('tripeaks'), *go('freecell')] == ['daylight'] * 7, "turned off, every game is in the player's own theme, new ones too")
    freecell, tripeaks = switch(), go('tripeaks')[0]
    check('daylight' not in (freecell, tripeaks) and freecell != tripeaks, 'on again, cards that were dealt without it get a theme')
    check([go(g) for g in ('klondike', 'golf', 'freecell', 'tripeaks')] == [[t] * 2 for t in (klondike, golf, freecell, tripeaks)], 'which they keep, and the others are in theirs')
    check([switch(), pick('[data-pick=yukon]'), switch(), *go('yukon')] == ['daylight'] * 2 + ['seaside'] * 3, 'turned on at a new game, that one is in Seaside')

    # up to v0.1.2 only the last deal's theme was kept, and every game had that one
    go('golf')
    page.keyboard.press('d')
    before = cards(page)
    go('klondike')
    page.evaluate("""() => { const { worn, ...old } = JSON.parse(localStorage['atmospheric.shuffle']); localStorage['atmospheric.shuffle'] = JSON.stringify(old); }""")
    page.reload()
    at_table(page)
    check(theme(page) == klondike and go('golf') == ['seaside'] * 2 and cards(page) == before, 'coming from an older version, the game on the table keeps its theme, and the others are in Seaside, with their cards')
    check(go('klondike') == [klondike] * 2 and go('golf') == ['seaside'] * 2 and page.evaluate(deals, 1) != ['seaside'], 'until their next deal')
    done(page)


# Deals this many games: which of them can be won, and which are easy? (An easy one can be won, even if the
# solver doesn't find out how in time.)
KINDS = '''async (n) => {
  const { solveDeck, blindWin } = await import(new URL('js/solver.js', location.href).href), kinds = [];
  for (let i = 0; i < n; i++) { if (i) await game.Game.newGame('new'); const { deck, draw } = game.Game.S, easy = blindWin(deck, draw); kinds.push([easy || solveDeck(deck, draw, 60000), easy]); }
  return kinds; }'''


def deals():
    """The kinds of deals: winnable ones only, Baby Mode, both off; which ones stay when that changes; and a solver that doesn't answer, or fails."""
    # (keeps what the solver is asked for)
    asked = 'window.asked = []; const post = Worker.prototype.postMessage; Worker.prototype.postMessage = function (m) { asked.push(m.job); return post.call(this, m); };'
    page = open_page(before=lambda p: p.add_init_script(asked))
    page.click('#btn-options')
    switches = page.evaluate("['winnable', 'baby'].map((s) => document.querySelector(`[data-setting=${s}]`).checked)")
    check(switches == [True, False], 'a new player gets winnable deals only, without Baby Mode')
    page.click('#dlg-options [data-close]')
    page.click('#btn-play')
    at_table(page)
    kinds = page.evaluate(KINDS, 12)
    # (about 1 in 30 is easy: if most are, they were standing in for the solver's)
    check(all(can for can, _ in kinds) and sum(easy for _, easy in kinds) < 6, 'all of 12 deals can be won, and they are not just easy ones')

    def switch(name):
        """Turn an option on or off from the table, and come back to a new deal. Was the old one thrown away?"""
        page.click('#btn-menu')
        at_menu(page)
        page.click('#btn-options')
        page.click(f'[data-setting={name}]')
        page.click('#dlg-options [data-close]')
        gone = state(page) is None
        page.evaluate('asked.length = 0')
        page.click('#btn-play')
        at_table(page)
        return gone

    gone = switch('baby')
    check(gone and all(easy for _, easy in page.evaluate(KINDS, 12)), 'Baby Mode: a deal not started yet is thrown away, and all of 12 are easy')
    switch('baby')
    switch('winnable')
    page.evaluate(KINDS, 2)
    check(page.evaluate("!asked.includes('winnable') && !asked.includes('easy')"), 'with both off, the solver has no say in it')
    any = state(page)['deck']
    gone = switch('winnable')
    check(gone and state(page)['deck'] != any and page.evaluate(KINDS, 1)[0][0], 'turned on again, it swaps a deal that was not started yet for one that can be won')
    deck = state(page)['deck']
    check(not switch('winnable') and state(page)['deck'] == deck, 'turned off, it leaves that one alone')

    def choose(kind):
        """Choose something under New game."""
        page.click('#btn-new')
        page.click(f'#dlg-new [data-deal={kind}]')
        page.wait_for_function(f"game.Game.S.dealt === '{kind}'")
        at_table(page)
        return state(page)['deck']

    deck = choose('daily')
    check(not switch('winnable') and not switch('baby') and state(page)['deck'] == deck, 'a Daily Deal that was not started yet stays, whatever is turned on')
    switch('winnable')
    switch('baby')
    page.click('#btn-new')
    page.click('#dlg-new [data-deal=new]')
    page.wait_for_function("game.Game.S.dealt === 'any'")
    at_table(page)
    page.keyboard.press('d')
    deck = choose('again')
    check(not switch('winnable') and state(page)['deck'] == deck, 'and so does the same deal again')
    done(page)

    page = open_game(before=lambda p: p.add_init_script('window.Worker = class { postMessage() {} };'))
    took = page.evaluate("(async () => { const t = performance.now(); await game.Game.newGame('new'); return performance.now() - t; })()")
    kinds = page.evaluate(KINDS, 1)
    check(took < 2000 and kinds == [[True, True]], f'when the solver takes too long, an easy deal stands in ({took:.0f} ms)')
    done(page)

    # (it answers, but never finds anything)
    failing = lambda p: p.add_init_script('''window.Worker = class {
      // every job has the same answer: nothing
      postMessage({ id }) { setTimeout(() => this.onmessage({ data: { id, result: null } }), 5); }
      // (there's no thread to end)
      terminate() {}
    };''')
    sorry = "document.getElementById('say').textContent === 'The Daily Deal can’t be made right now'"
    page = open_game(before=failing)
    check(all(easy for _, easy in page.evaluate(KINDS, 6)), 'when it fails, the game has easy deals of its own')
    at_table(page)
    was = cards(page)
    page.click('#btn-new')
    page.click('#dlg-new [data-deal=daily]')
    page.wait_for_function(sorry)
    at_table(page)
    check(cards(page) == was and not page.evaluate(CHECK), 'but no Daily Deal: it says so, and the game on the table stays')
    page.keyboard.press('d')
    was = cards(page)
    page.click('#btn-menu')
    at_menu(page)
    page.evaluate("document.getElementById('say').textContent = ''")
    page.click('#btn-daily')
    page.click('#dlg-daily [data-deal=daily]')
    page.wait_for_function(sorry)
    at_table(page)
    check(cards(page) == was and state(page)['moves'] == 1 and not page.evaluate(CHECK), 'also when it was asked for on the menu')
    done(page)
    page = open_page(before=failing)
    page.click('#btn-daily')
    page.wait_for_function(sorry)
    at_table(page)
    check(not state(page)['daily'] and page.evaluate(KINDS, 1)[0][0], 'and with no game to go on with, another deal comes instead')
    done(page)


# Looks for mistakes in a handmade deck: a back that isn't the same upside down, and drawings that stick
# out of the card or into the strip at the top, with the rank (they're measured on real cards, in points
# of 88 x 128)
DECK = '''async (id) => {
  const bad = [];
  // the address of one of the game's files
  const at = (f) => new URL(f, location.href).href;
  const { deckHere, waitForDeck } = await import(at('js/decks.js')), { artOf, deckBack, deckColours } = await import(at('js/deck-maker.js')), { faceSvg, ghostSvg } = await import(at('js/card-art.js'));
  await waitForDeck(id, 5000);
  if (!deckHere(id)) return ["it can't be loaded"];
  const theme = game.THEMES.find((t) => t.id === id), art = artOf(id);
  const back = new Image();
  back.src = deckBack(theme, deckColours(theme)).slice(5, -2);
  try { await back.decode(); } catch { return ["its back can't be drawn"]; }
  // the back's dots, when it's turned this far
  const pixels = (deg) => { const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = 176; c.height = 256;
    g.translate(88, 128); g.rotate(deg * Math.PI / 180); g.drawImage(back, -88, -128, 176, 256); return g.getImageData(0, 0, 176, 256).data; };
  const a = pixels(0), b = pixels(180);
  let off = 0;
  for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 60) off++;
  if (off > a.length / 1000) bad.push(`its back isn't the same upside down (${(100 * off / a.length).toFixed(1)}% differs)`);
  const box = document.createElement('div');
  box.style.cssText = 'position: fixed; left: 0; top: 0; width: 880px; height: 1280px';
  document.body.append(box);
  // measure a drawing, all but its first few parts: nothing of it may be higher up than `top`, or near the card's edge
  const look = (what, svg, skip, top) => {
    box.innerHTML = svg;
    const drawing = box.firstChild;
    if (new DOMParser().parseFromString(svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'), 'image/svg+xml').querySelector('parsererror')) bad.push(`${what} is written wrong`);
    [...drawing.children].slice(skip).forEach((part) => part.querySelectorAll('path, circle, ellipse, rect').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.left < 10 || r.right > 870 || r.top < top * 10 || r.bottom > 1270) bad.push(`${what} sticks out: ${[r.left, r.top, r.right, r.bottom].map((v) => (v / 10).toFixed(0))}`);
    }));
  };
  for (const suit of [0, 1, 2, 3]) {
    // (skipping the rank and the suit in the corner, and the panel)
    look(`the ace of ${suit}`, faceSvg(suit * 13, art), 2, 31);
    for (const rank of [10, 11, 12]) {
      // (a card under another in a column shows its top 36: none of the picture may peek out there)
      look(`court card ${rank + 1} of ${suit}`, faceSvg(suit * 13 + rank, art), 3, 36.4);
      // (without its hook or its tail, a J looks like an I and a Q like an O)
      if (rank < 12 && box.firstChild.firstChild.getBoundingClientRect().bottom > 308) bad.push(`its ${'JQ'[rank - 10]} hangs too low: the next card in a column would hide its foot`);
    }
    look(`the ghost of ${suit}`, ghostSvg(suit, art), 1, 8);
  }
  box.remove();
  // (what's worked out again for each card holds up the deal: Lighthouse's stripes once took a second on a slow phone)
  const all = () => { const from = performance.now(); for (let c = 0; c < 52; c++) faceSvg(c, art); return performance.now() - from; };
  const ms = Math.min(all(), all(), all());
  if (ms > 20) bad.push(`its cards take ${ms.toFixed(0)} ms to put together`);
  return [...new Set(bad)];
}'''


def decks():
    """The handmade decks: their drawings, and that nobody sees another deck first."""
    page = open_page()
    for deck in page.evaluate('[...game.HANDMADE]'):
        bad = page.evaluate(DECK, deck)
        check(not bad, f'{deck} {bad or ""}')
    done(page)

    # Seaside's own back starts with a border and a clip path, the automatic one with a pattern
    backs = "window.__backs = []; new MutationObserver(() => { const b = document.documentElement.style.getPropertyValue('--card-back'); if (b && b !== __backs.at(-1)) __backs.push(b); }).observe(document, { attributes: true, subtree: true, attributeFilter: ['style'] })"

    def slowly(ms):
        """Makes the decks come this much later (ms)."""
        return lambda page: (page.add_init_script(backs), page.route('**/decks/*.js', lambda r: (page.wait_for_timeout(ms), r.continue_())))

    page = open_page(before=slowly(60))
    page.wait_for_selector('#menu:not([hidden])')
    seen = page.evaluate("__backs.map(b => b.includes('pattern') ? 'automatic' : 'handmade')")
    check(seen == ['handmade'], f'a deck that comes a little late is waited for {seen}')
    page.unroute_all(behavior='wait')
    done(page)
    page = open_page(before=lambda p: (p.add_init_script(backs), p.route('**/decks/*.js', lambda r: r.abort())))
    page.click('#btn-play')
    at_table(page)
    seen = page.evaluate("__backs.map(b => b.includes('pattern') ? 'automatic' : 'handmade')")
    check(seen == ['automatic'] and not page.evaluate(CHECK), f"without them, the game is played with the automatic ones {seen}")
    page.context.close()


def leaving():
    """Going back to the menu at awkward moments, and other things that could go wrong on the way."""
    page = open_page()
    page.click('#btn-play')
    page.wait_for_function('game.dealing()')
    page.go_back()
    at_menu(page)
    page.go_forward()
    at_table(page)
    s = state(page)
    check([len(t) for t in s['tab']] == [1, 2, 3, 4, 5, 6, 7] and not page.evaluate(CHECK), 'back during the deal, and forward again: it is still dealt')
    page.keyboard.press('d')
    page.wait_for_timeout(300)
    was = cards(page)

    address = page.url
    page.evaluate("(b => { b.click(); b.click(); })(document.getElementById('btn-menu'))")
    at_menu(page)
    check(page.url == address and page.evaluate("history.state === null"), 'Menu pressed twice goes back once')

    page.click('#btn-daily')
    page.click('#dlg-daily [data-deal]')
    page.go_back()
    at_menu(page)
    check(page.inner_text('#btn-play b') == 'Continue' and cards(page) == was, 'back before a Daily Deal is dealt: the old game is kept')
    page.click('#btn-play')
    at_table(page)
    page.wait_for_timeout(1500)
    check(cards(page) == was and not page.evaluate(CHECK), 'and carries on')
    page.click('#btn-menu')
    at_menu(page)
    page.evaluate("document.getElementById('btn-play').click(); history.back()")
    page.wait_for_timeout(1500)
    at_menu(page)
    check(page.evaluate("history.state === null"), 'back while the table is still turning: the menu')
    done(page)

    # while the game is finishing by itself
    page = open_game(game=nearly_won())
    page.click('#btn-finish')
    page.wait_for_function('game.Game.S.found.flat().length > 8')
    page.go_back()
    at_menu(page)
    n = page.evaluate('game.Game.S.found.flat().length')
    page.wait_for_timeout(1200)
    s = state(page)
    check(sum(map(len, s['found'])) == n < 52 and not s['won'] and page.inner_text('#btn-play b') == 'Continue', f'back while it finishes by itself: it stops, at {n} cards')
    page.click('#btn-stats')
    page.click('#btn-reset')
    page.click('#btn-reset-yes')
    page.click('#dlg-stats [data-close]')
    page.click('#btn-play')
    page.click('#btn-finish')
    page.wait_for_selector('#board.winning', timeout=15000)
    won = page.evaluate('[game.Game.stats[3].played, game.Game.stats[3].won]')
    check(won == [1, 1], f'and goes on from there. Statistics reset in between still count it {won}')
    page.click('#btn-menu')
    at_menu(page)
    check(page.inner_text('#btn-play b') == 'Play' and not page.evaluate("document.querySelector('.winning, dialog[open]')"), 'the win show stops on the way to the menu')
    page.click('#btn-play')
    page.wait_for_function('!game.Game.S.won')
    at_table(page)
    check(not page.evaluate(CHECK), 'and Play deals a new game')
    done(page)


def winning():
    """Finishing, the win show and the next game."""
    page = open_game(game=nearly_won())
    page.click('#btn-finish')
    page.wait_for_selector('#board.winning', timeout=15000)
    page.wait_for_timeout(6000)
    shoot(page, '_win')
    page.wait_for_selector('#dlg-won[open]', timeout=20000)
    shoot(page, '_won')
    check(state(page)['won'] and page.evaluate("game.Game.stats[3].won") == 1, 'finishes by itself, wins and counts it')
    page.click('#dlg-won [data-deal=new]')
    page.wait_for_function('!game.Game.S.won')
    at_table(page)
    page.wait_for_timeout(300)
    check(page.evaluate("!document.querySelector('.winning, .card > :nth-child(2)') && game.Game.S.stock.length === 24") and not page.evaluate(CHECK), 'and deals the next game')
    done(page)

    page = open_page(settings={'autoFinish': True, 'reduceMotion': True}, game=nearly_won())
    page.click('#btn-play')
    page.wait_for_selector('#dlg-won[open]', timeout=20000)
    check(state(page)['won'], 'with "finish by itself" on, it needs no tap; with less motion there is no show')
    done(page)

    page = open_game(settings={'reduceMotion': True}, game=nearly_won())
    page.click('#btn-finish')
    page.click('#btn-rules')
    page.wait_for_function('game.Game.S.won', timeout=20000)
    page.wait_for_timeout(1000)
    check(page.is_visible('#dlg-help') and page.is_hidden('#dlg-won'), 'when it is won behind Help, Help stays open')
    page.click('#dlg-help [data-close]')
    page.wait_for_selector('#dlg-won[open]', timeout=5000)
    check(True, 'and the pop-up comes when that is closed')
    done(page)


def loading():
    """The first moments, on a slow line; less motion; and the sound."""
    page = open_page(settings={'theme': 'daylight'})
    # the next visit, in a browser that has kept the settings but no files
    kept = page.context.storage_state()
    page.context.close()
    page = browser.new_context(storage_state=kept).new_page()
    waiting = []
    page.route('**/js/app.js', lambda route: waiting.append(route))  # (kept waiting)
    page.goto(URL, wait_until='commit')
    page.wait_for_function("document.body && getComputedStyle(document.body).backgroundColor === 'rgb(244, 246, 251)'")
    check(page.evaluate("document.getElementById('menu').hidden"), "opens in the theme's own colour, with nothing on it that doesn't work yet")
    for route in waiting:
        route.abort()
    page.unroute_all(behavior='wait')
    page.context.close()

    page = open_page(before=lambda p: p.route('**/backgrounds.js', lambda r: r.abort()), wait=False)
    page.wait_for_selector('#btn-play')
    page.click('#btn-play')
    page.wait_for_selector('#board:not(.empty)')
    check(True, "the game doesn't need the scenes to work")
    page.context.close()

    page = open_page(settings={'reduceMotion': True})

    def moving():
        """How many animations are running."""
        return page.evaluate("document.getAnimations().filter(a => a.playState === 'running').length")

    page.wait_for_timeout(600)
    check(moving() == 0, 'less motion: nothing moves on the menu')
    page.click('#btn-options')
    page.click('[data-setting=reduceMotion]')
    page.wait_for_timeout(600)
    check(moving() > 5, 'until it is turned off')
    page.context.close()
    page = open_page(reduced_motion='reduce')
    page.click('#btn-options')
    check(page.is_checked('[data-setting=reduceMotion]') and page.is_disabled('[data-setting=reduceMotion]') and page.is_visible('#motion-note'), 'and it follows the device')
    done(page)

    got = []
    page = open_page(settings={'sound': True}, before=lambda p: p.on('response', lambda r: r.url.endswith('.wav') and got.append(r.status)))
    page.click('#menu-card')
    page.wait_for_timeout(500)
    page.click('#btn-play')
    at_table(page)
    tap_deck(page)
    page.wait_for_timeout(300)
    check(got == [200], f'the card sound is loaded, once {got}')
    done(page)


FITS = '''() => { const bad = [], m = document.getElementById('menu');
  for (const el of m.querySelectorAll('h1, #menu-card, nav button, #banner')) {
    const r = el.getBoundingClientRect(), name = el.id || el.tagName;
    if (r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight) bad.push(`${name} is off the screen`);
    if (el.id !== 'menu-card' && el.scrollWidth > el.clientWidth + 1) bad.push(`${name}'s text runs over`);
  }
  for (const el of m.querySelectorAll('nav b, nav small'))
    if (el.getBoundingClientRect().height > parseFloat(getComputedStyle(el).fontSize) * 1.8) bad.push(`"${el.textContent}" wraps`);
  const h = m.querySelector('h1').getBoundingClientRect(), c = document.getElementById('menu-card').getBoundingClientRect(), n = m.querySelector('nav').getBoundingClientRect();
  if (h.bottom > c.top + 1) bad.push('the title is over the card');
  if (n.width && c.bottom > n.top + 1 && c.right > n.left + 1) bad.push('the card is over the buttons');
  // the banner is clear of all of them, and its words of its edge, its arrow and what a theme has beside them
  // (the app from Google Play has none)
  const b = document.getElementById('banner');
  if (!b) return bad;
  const at = b.getBoundingClientRect(), beside = [...b.querySelectorAll('.go, .beside > :not(.of-blue)')].map((el) => el.getBoundingClientRect()).filter((r) => r.width);
  const arrow = b.querySelector('.go'), go = arrow.getBoundingClientRect();
  if (go.width && getComputedStyle(arrow).visibility === 'visible' && beside.some((r) => r.left < go.left && r.right > go.left - 5)) bad.push("the arrow isn't clear of what's beside it");
  for (const [what, r] of [['the title', h], ['the card', c], ['the buttons', n]]) if (r.bottom > at.top + 1 && r.right > at.left + 1 && r.left < at.right - 1) bad.push(`the banner is over ${what}`);
  // on a phone on its side it's only a badge: round, large enough for a finger, without words, and clear of the card also when that sways
  const badge = innerHeight <= 500 && innerWidth > innerHeight;
  if (badge && (at.width < 48 || Math.abs(at.width - at.height) > 1 || b.querySelector('span').offsetWidth > 1)) bad.push(`the banner isn't a badge: ${at.width | 0}x${at.height | 0}`);
  if (badge && c.left - c.width * 0.05 < at.right) bad.push('the card sways over the badge');
  for (const el of badge ? [] : b.querySelectorAll('b, small')) { const words = document.createRange(); words.selectNodeContents(el); const r = words.getBoundingClientRect();
    if (r.top < at.top || r.bottom > at.bottom || r.right > Math.min(at.right, ...beside.map((o) => o.left)) - 5) bad.push(`"${el.textContent}" doesn't fit on the banner`);
    if (r.height > parseFloat(getComputedStyle(el).fontSize) * 1.8) bad.push(`"${el.textContent}" wraps on the banner`); }
  return bad; }'''
SHEET_FITS = '''id => { const d = document.getElementById(id), r = d.getBoundingClientRect(), bad = [];
  if (d.scrollWidth > d.clientWidth + 1 || r.left < 0 || r.right > innerWidth + 1 || r.top < 0 || r.bottom > innerHeight + 1) bad.push(`${id} runs over`);
  // (on a phone on its side it covers the buttons, but never the title or the card)
  for (const el of document.querySelectorAll(innerHeight > 500 ? 'h1, #menu-card, nav button, #banner' : 'h1, #menu-card, #banner')) {
    const c = el.getBoundingClientRect();
    if (d.classList.contains('sheet') && c.width && c.bottom > r.top + 1 && c.right > r.left + 1) bad.push(`${id} covers ${el.id || el.tagName}`);
  }
  // (the groups of themes stay below the title, at a fixed height)
  const kinds = d.querySelector('#theme-kinds:not([hidden])');
  if (kinds && d.querySelector('h2').getBoundingClientRect().bottom > kinds.getBoundingClientRect().top + 1) bad.push(`${id}: the groups cover the title`);
  for (const el of d.querySelectorAll('h2, p, #theme-kinds, .row, select, button, th, td')) if (el.scrollWidth > el.clientWidth + 1) bad.push(`${id}: "${el.textContent.trim().slice(0, 20)}" runs over`);
  return bad; }'''

# The options' footer stays at the end of the sheet, wherever that's scrolled to, and covers nothing at its end
FOOTER = '''() => { const d = document.getElementById('dlg-options'), f = d.querySelector('footer'), bad = [];
  // where something is on the screen
  const at = (el) => el.getBoundingClientRect();
  for (const to of [9999, 0]) { d.scrollTo(0, to);
    if (Math.abs(at(f).bottom - at(d).bottom) > 1) bad.push("the options' footer isn't at the end");
    if (to && [...d.querySelectorAll('.row')].some((r) => at(r).bottom > at(f).top + 1)) bad.push("the options' footer covers an option"); }
  for (const el of f.querySelectorAll('span, a, button')) if (at(el).right > at(d).right - 10 || at(el).left < at(d).left + 10) bad.push(`"${el.textContent.trim().slice(0, 20)}" runs over`);
  return bad; }'''

# What the pop-ups say when they're opened, as long as it can be
FILL = '''() => { const { tr } = game;
  // put a text somewhere
  const write = (where, text) => (document.querySelector(where).textContent = text);
  write('#backup-text', tr('backup.text', { date: new Date(2026, 8, 28).toLocaleDateString(document.documentElement.lang, { dateStyle: 'long' }) })); write('#backup-won', tr('backup.won', { there: 1088, here: 1088 }));
  write('#new-note', tr('new.loss')); write('#dlg-new [data-close]', tr('new.keep'));
  write('#won-note', [tr('won.daily'), tr('won.score', { points: 10880, time: '100:00', n: 1089 }), tr('won.count', { game: `${tr('spider.name')}, ${tr('spider.option.4')}`, n: 129, played: 1000 })].join(' ')); }'''

# The short messages, each in its turn, that don't fit over the bar
MESSAGES = '''async () => { const bad = [], say = document.getElementById('say'), bar = document.getElementById('bar').getBoundingClientRect();
  const { default: texts } = await import(new URL('js/i18n/en-US.js', location.href));
  for (const key in texts) for (const n of key.startsWith('say.') ? [1, 2, 14] : []) { say.textContent = game.tr(key, { n });
    const r = say.getBoundingClientRect(), lines = r.height / parseFloat(getComputedStyle(say).lineHeight);
    if (r.left < 6 || r.right > innerWidth - 6 || r.bottom > bar.top || lines > 3 || say.scrollWidth > say.clientWidth + 1) bad.push(`"${say.textContent}" doesn't fit`); }
  return [...new Set(bad)]; }'''


def windows():
    """The menu in windows of all heights: a browser's bars take some of the screen, and on a computer a window can be anything."""
    upright = [(w, h) for w in (256, 340, 375, 412, 600, 1366) for h in range(540, 1121, 20)]
    low = [(w, h) for w in (568, 667, 844, 1366) for h in range(320, 501, 20)]
    for language in LANGUAGES:
        page, bad = open_page(settings={'reduceMotion': True, 'language': language}), []
        # (the banner has something else beside its words in the last four. A third of the sizes will do for those)
        for theme, sizes in [('seaside', upright + low)] + [(t, (upright + low)[::3]) for t in OWN_BANNERS]:
            page.evaluate('id => game.pickTheme(id)', theme)
            for w, h in sizes:
                page.set_viewport_size({'width': w, 'height': h})
                page.wait_for_function('([w, h]) => innerWidth === w && innerHeight === h', arg=[w, h])
                bad += [f'{theme} {w}x{h}: {what}' for what in page.evaluate(FITS)]
                # (the card makes room for the rest, but mustn't get as small as a stamp)
                card = page.evaluate("document.getElementById('menu-card').offsetWidth")
                if card < 64:
                    bad.append(f'{theme} {w}x{h}: the card is only {card} px wide')
        check(not bad, f'the menu fits in windows of {len(upright + low)} sizes in {language}, in every kind of banner {bad[:6] or ""}')
        done(page)


# Stands in for the Android app around the game: Capacitor with the plugins that js/native.js uses, and what
# MainActivity.java puts in the page. __calls is what the game asked of them, and __back() is the phone's Back.
APP = """
  const listeners = {}, calls = (window.__calls = []);
  // note that this was called, and with what
  const said = (name) => (...what) => { calls.push([name, ...what]); return Promise.resolve(); };
  // the phone's Back button
  window.__back = () => listeners.backButton({ canGoBack: true });
  window.AtmosphericWindow = { setBackground: said('window') };
  // (it says that this is an app, and which, and keeps who wants to know about Back)
  window.Capacitor = { isNativePlatform: () => true,
    // (which kind)
    getPlatform: () => 'android', Plugins: {
    // (it keeps the function that wants to know)
    App: { addListener: (what, fn) => (listeners[what] = fn), exitApp: said('exit') },
    SystemBars: { setStyle: said('bars') }, Share: { share: said('share') },
    /** (it says where the file is) */
    Filesystem: { writeFile: (what) => (calls.push(['file', what]), Promise.resolve({ uri: `file:///cache/${what.path}` })) }, Haptics: { impact: said('impact'), notification: said('notification') } } };
"""


def app():
    """The Android app, with a stand-in for the phone: Back, leaving, new versions, the bars and vibration."""
    releases, asked = [], []

    def in_app(page):
        """Put the stand-in in the page, and answer for GitHub."""
        page.add_init_script(APP)

        def answer(route):
            """The releases as they are now, or no answer at all."""
            asked.append(route.request.url)
            route.abort() if releases is None else route.fulfill(json=releases)
        page.route('https://api.github.com/**', answer)

    def release(tag, *files, **more):
        """A release as GitHub names it."""
        return dict(tag_name=tag, html_url=f'https://github.com/x/releases/{tag}', draft=False, prerelease=False, assets=[dict(name=f) for f in files], **more)

    def opened():
        """The pop-ups that are open."""
        return page.evaluate("[...document.querySelectorAll('dialog[open]')].map((d) => d.id)")

    def back():
        """The phone's Back button."""
        page.evaluate('__back()')
        page.wait_for_timeout(250)

    page = open_page(before=in_app, settings={'theme': 'midnight', 'themeShuffle': False})
    here = page.evaluate("document.querySelector('meta[name=version]').content")
    calls = page.evaluate('__calls')
    check(['bars', {'style': 'DARK'}] in calls and [c for c in calls if c[0] == 'window'], f"the bars and the window have the theme's colours {calls[-2:]}")
    page.evaluate("game.pickTheme('daylight')")
    page.wait_for_timeout(400)
    check(page.evaluate("__calls.filter((c) => c[0] === 'bars').at(-1)[1].style") == 'LIGHT', 'and another theme changes them')
    page.wait_for_timeout(2600)
    check(len(asked) == 1 and not opened(), 'it looks for a new version when it starts, and says nothing when there is none')

    page.click('#btn-stats')
    page.click('#btn-reset')
    back()
    check(opened() == ['dlg-stats'], f'Back closes the pop-up on top {opened()}')
    back()
    check(not opened(), 'then the one below it')
    page.click('#btn-options')
    page.click('#dlg-options [data-help]')
    page.wait_for_timeout(300)
    was = opened()
    back()
    check(len(opened()) == len(was) - 1, f'also when that comes earlier in the page {was} {opened()}')
    while opened():
        back()
    page.click('#btn-themes')
    page.click('#theme-hearts')
    page.wait_for_function("document.getElementById('themes-title').textContent === 'Favorites'")
    page.wait_for_timeout(300)
    back()
    page.wait_for_function("document.getElementById('themes-title').textContent === 'Themes'")
    check(opened() == ['dlg-themes'] and page.inner_text('#themes-title') == 'Themes', 'Back in the favorites goes to all of the themes')
    back()
    check(not opened(), 'and closes them the next time')
    page.click('#btn-play')
    at_table(page)
    tap_deck(page)
    page.wait_for_timeout(500)
    check(page.evaluate("__calls.some((c) => c[0] === 'impact')"), 'the cards are felt through the phone')
    back()
    at_menu(page)
    check(not opened(), 'Back at the table goes to the menu')
    back()
    check(opened() == ['dlg-exit'], 'and from there it asks before leaving')
    back()
    check(not opened() and not page.evaluate("__calls.some((c) => c[0] === 'exit')"), 'once more, and the game stays')
    back()
    page.click('#btn-exit')
    check(page.evaluate("__calls.at(-1)[0]") == 'exit', 'Leave closes the app')
    page.click('#dlg-exit [data-close]')

    page.click('#btn-options')
    page.click('#btn-save')
    page.wait_for_function("__calls.at(-1)[0] === 'share'")
    (_, file), (_, shared) = page.evaluate('__calls.slice(-2)')
    check(file['path'].endswith('.txt') and json.loads(file['data'])['app'] == 'atmospheric-solitaire' and shared == {'files': [f"file:///cache/{file['path']}"]}, f"a backup goes to the phone's own list of apps {file['path']}")
    page.click('#btn-update')
    page.wait_for_timeout(300)
    check(page.inner_text('#say') == 'You have the newest version', f"asked, it says that there's nothing new: {page.inner_text('#say')}")
    page.wait_for_timeout(1600)
    releases = None
    page.click('#btn-update')
    page.wait_for_timeout(300)
    check(page.inner_text('#say') == 'Can’t look for updates right now', "or that there's no answer")
    page.wait_for_timeout(1600)
    releases = [release('v99.0.0', 'x-web.zip'), release('v98.0.0', 'x-android.apk') | dict(draft=True), release('v97.0.0', 'x-linux-amd64.deb'), release('v0.10.0', 'x-android.apk'), release('v0.9.0', 'x-android.apk'), release('odd', 'x-android.apk')]
    page.click('#btn-update')
    page.wait_for_selector('#dlg-update[open]')
    check(page.inner_text('#update-text') == f'Version v0.10.0 is out. You have {here}.' and page.get_attribute('#btn-update-open', 'href').endswith('v0.10.0'), f"it finds the newest one that has the app: {page.inner_text('#update-text')}")
    page.errors[:] = [e for e in page.errors if 'ERR_FAILED' not in e and 'Failed to load' not in e and 'api.github.com' not in e]  # (the answer that didn't come)
    done(page)

    for on in (True, False):
        page = open_page(before=in_app, settings={'updateCheck': on})
        page.wait_for_timeout(3200)
        check(opened() == (['dlg-update'] if on else []), f"a new version {'is shown at the start' if on else 'is not looked for when that is switched off'}")
        done(page)
    asked.clear()
    page = open_page(before=lambda p: (in_app(p), from_google_play(p)))
    page.wait_for_timeout(3000)
    page.click('#btn-options')
    check(not asked and not page.is_visible('#updates'), "Google Play's app asks GitHub nothing, and has nothing about updates (`store` tries the rest of it)")
    done(page)
    # (the app is at https://localhost, as Capacitor has it)
    saves = {}
    for where, before in (('the website', lambda p: None), ('the app', in_app)):
        page, files = browser.new_context().new_page(), []
        before(page)
        page.route('https://localhost/**', lambda route: (files.append(route.request.url), route.fulfill(path=ROOT / (route.request.url.split('/', 3)[3] or 'index.html')))[1])
        page.goto('https://localhost/')
        page.wait_for_timeout(7000)
        saves[where] = any('offline.js' in f for f in files)
        page.context.close()
    check(saves == {'the website': True, 'the app': False}, f"only the website saves itself on the device, as the app has its files already {saves}")
    # what players see of it, at every size
    bad = []
    for language in LANGUAGES:
        page = open_page(before=in_app, settings={'updateCheck': False, 'language': language, 'reduceMotion': True})
        for w, h in SIZES:
            page.set_viewport_size({'width': w, 'height': h})
            for dialog, opener in (('dlg-options', "document.getElementById('btn-options').click()"), ('dlg-exit', '__back()'), ('dlg-update', "document.getElementById('btn-update').click()")):
                page.evaluate(opener)
                page.wait_for_selector(f'#{dialog}[open]')
                if dialog == 'dlg-options':
                    page.evaluate("document.getElementById('btn-update').scrollIntoView({ block: 'center' })")
                bad += [f'{language} {w}x{h} {dialog}: {what}' for what in page.evaluate(TOO_SMALL, f'#{dialog}') + page.evaluate("""(id) => {
                  const r = document.getElementById(id).getBoundingClientRect();
                  return r.left < 0 || r.right > innerWidth + 1 || r.top < 0 || r.bottom > innerHeight + 1 ? ['off the screen'] : [];
                }""", dialog)]
                shoot(page, f'app-{language}-{w}x{h}-{dialog}')
                page.evaluate("document.querySelectorAll('dialog[open]').forEach((d) => d.close())")
        done(page)
    check(not bad, f'its pop-ups fit at every size, in every language {bad[:5] or ""}')


def from_google_play(page, games=''):
    """Make it the app from Google Play, as tools/android.py does. games: where the banner leads, once it does (PLAY_GAMES_URL)."""
    script = (ROOT / 'js/native.js').read_text(encoding='utf8').replace('PLAY_BUILD = false', 'PLAY_BUILD = true')
    script = script.replace("PLAY_GAMES_URL = ''", f"PLAY_GAMES_URL = '{games}'")
    page.route(re.compile(r'//[^/]+/js/native\.js$'), lambda route: route.fulfill(body=script, content_type='text/javascript'))


# Every way from the page to another site, shown or not: links, and whatever else could lead there
WAYS_OUT = """() => [...document.body.querySelectorAll('a[href], area[href], form[action], iframe[src], [formaction]')]
  .map((el) => new URL(el.getAttribute('href') ?? el.getAttribute('formaction') ?? el.getAttribute('action') ?? el.getAttribute('src'), location.href))
  .filter((to) => /^https?:$/.test(to.protocol) && to.origin !== location.origin).map((to) => to.href)"""


def ways_out(page):
    """Go through every page and pop-up of the game, and give the links to other sites: { address: where it was found first }."""
    found, seen = {}, set()

    def look(place):
        """Note the links that are in the page now, and which pop-ups are open."""
        page.wait_for_timeout(150)
        for way in page.evaluate(WAYS_OUT):
            found.setdefault(way, []).append(place)
        seen.update(page.evaluate("[...document.querySelectorAll('dialog[open]')].map((d) => d.id)"))

    def close():
        """Close all pop-ups."""
        page.evaluate("document.querySelectorAll('dialog[open]').forEach((d) => d.close())")

    look('menu')
    # (those that are filled in when a button opens them)
    for button in ('btn-games', 'btn-help', 'btn-calendar', 'btn-themes', 'btn-stats', 'btn-options'):
        page.click(f'#{button}')
        look(button)
        if button == 'btn-themes':
            page.click('#theme-hearts')
            look('favorites')
        close()
    page.click('#btn-play')
    at_table(page)
    look('table')
    # and all the others there are, also ones that nobody has thought of here
    for dialog in page.evaluate("[...document.querySelectorAll('dialog')].map((d) => d.id)"):
        if dialog not in seen:
            page.evaluate('(id) => document.getElementById(id).showModal()', dialog)
            look(dialog)
            close()
    missed = set(page.evaluate("[...document.querySelectorAll('dialog')].map((d) => d.id)")) - seen
    check(not missed and len(seen) > 10, f'went through the menu, the table and {len(seen)} pop-ups {missed or ""}')
    return {way: places[0] for way, places in found.items()}


# How many lines the words "Danny Hand" are on (0: they aren't there)
NAME_LINES = """(where) => { const walk = document.createTreeWalker(document.querySelector(where), NodeFilter.SHOW_TEXT);
  for (let node; (node = walk.nextNode()); ) { const at = node.data.search(/Danny\\sHand/); if (at < 0) continue;
    const words = document.createRange(); words.setStart(node, at); words.setEnd(node, at + 10);
    return new Set([...words.getClientRects()].map((r) => Math.round(r.top))).size; }
  return 0; }"""


def store():
    """The app from Google Play: no way to a page with donation links, and how it looks without the menu's banner."""
    ours, privacy = ['https://github.com/dannyhand/AtmosphericSolitaire', 'https://dannyhand.us/', 'https://atmos.cards/'], 'https://atmosolitaire.com/privacy/'

    def android(page):
        """The app from Google Play, with the stand-in for the phone."""
        page.add_init_script(APP)
        from_google_play(page)

    still = {'theme': 'seaside', 'themeShuffle': False, 'updateCheck': False}
    page = open_page(before=android, settings=still)
    found = ways_out(page)
    check(list(found) == [f'{privacy}?store'], f'no page of it leads to another site but the privacy policy {found}')
    done(page)
    # the others stay as they are
    for name, more in (('the website', ''), ('the app from GitHub', APP)):
        page = open_page(before=lambda p: more and p.add_init_script(more), settings=still)
        found = ways_out(page)
        check(sorted(found) == sorted([*ours, privacy]) and not page.evaluate("document.getElementById('version').textContent.includes('Danny')"), f'{name} still has all of its links {list(found)}')
        done(page)

    # the privacy policy, as this app opens it, and as the others do
    page = open_page(wait=False)
    links = {}
    for query in ('?store', ''):
        page.goto(URL.replace('#test', f'privacy/{query}'))
        links[query] = page.evaluate("[...document.querySelectorAll('section')].map((s) => [...s.querySelectorAll('a')].map((a) => a.getAttribute('href')))")
        names = page.evaluate("[...document.querySelectorAll('section')].map((s) => ['dannyhand.us', 'atmosolitaire.com'].every((name) => s.textContent.includes(name)))")
        check(len(names) == 4 and all(names), f'privacy/{query} names the sites in all four languages')
        if query:
            shoot(page, 'store-privacy')
    mail = 'mailto:Lettersphere@moist.biz'
    check(links['?store'] == [['#es', '#fil', '#vi', mail], [mail], [mail], [mail]], f"from this app it leads nowhere but to its languages and the email address {links['?store']}")
    check(links[''] == [['../', '#es', '#fil', '#vi', 'https://dannyhand.us', ours[0], mail]] + [['https://dannyhand.us', ours[0], mail]] * 3, 'and on the website it has its links')
    page.context.close()

    # its menu, options and Help, at every size
    by = {'en-US': 'by', 'es': 'por', 'fil': 'ni', 'vi': 'của'}
    for language in LANGUAGES:
        page, bad = open_page(before=android, settings={**still, 'reduceMotion': True, 'language': language}), []
        version = page.evaluate("document.querySelector('meta[name=version]').content")
        says = page.evaluate("document.getElementById('version').textContent").replace('\u00a0', ' ')
        check(says == f'Atmospheric Solitaire {version} {by[language]} Danny Hand', f'{language}: the options say who made it: {says}')
        for w, h in SIZES:
            page.set_viewport_size({'width': w, 'height': h})
            found = page.evaluate(FITS) + page.evaluate(TOO_SMALL, '#menu')
            shoot(page, f'store-{language}-{w}x{h}-menu')
            page.click('#btn-options')
            found += page.evaluate(SHEET_FITS, 'dlg-options') + page.evaluate(TOO_SMALL, '#dlg-options') + page.evaluate(FOOTER)
            shoot(page, f'store-{language}-{w}x{h}-options')
            lines = [page.evaluate(NAME_LINES, '#version')]
            page.click('#dlg-options [data-close]')
            page.click('#btn-help')
            page.evaluate("document.querySelector('.help-footer').scrollIntoView()")
            lines.append(page.evaluate(NAME_LINES, '.help-footer'))
            shoot(page, f'store-{language}-{w}x{h}-help')
            page.click('#dlg-help [data-close]')
            bad += [f'{w}x{h}: {what}' for what in found + ([] if lines == [1, 1] else [f'the name is on {lines} lines in the options and Help'])]
        check(not bad, f"{language}: the menu without a banner, the options and Help fit at every size, with the name on one line {bad[:6] or ''}")
        done(page)
    # another language, chosen in the game
    page = open_page(before=android, settings=still)
    page.click('#btn-options')
    page.select_option('#languages', 'es')
    page.wait_for_function("document.documentElement.lang === 'es'")
    check(page.evaluate("document.getElementById('version').textContent").endswith('por\u00a0Danny\u00a0Hand'), 'another language changes that too')
    done(page)

    # the menu in windows of all heights, without the banner and with one that leads to Google Play
    games = 'https://play.google.com/store/apps/dev?id=1'
    for name, where in (('without a banner', ''), ('with a banner to Google Play', games)):
        page, bad = open_page(before=lambda p: from_google_play(p, where), settings={**still, 'reduceMotion': True}), []
        check(page.evaluate("document.getElementById('banner')?.href ?? ''") == where, f'{name}, as PLAY_GAMES_URL says')
        for w, h in [(w, h) for w in (256, 340, 412, 1366) for h in range(540, 1121, 40)] + [(w, h) for w in (568, 667, 844) for h in range(320, 501, 40)]:
            page.set_viewport_size({'width': w, 'height': h})
            page.wait_for_function('([w, h]) => innerWidth === w && innerHeight === h', arg=[w, h])
            bad += [f'{w}x{h}: {what}' for what in page.evaluate(FITS)]
        check(not bad, f"the menu fits in windows of all heights {name} {bad[:6] or ''}")
        done(page)


# The themes that everybody has in the app from Google Play. Never take one out: players may have chosen it
OPEN = 'daylight mint coral blossom glacier seaside dusk sage clay lilac lagoon stone midnight graphite plum forest ember noir contrast mono color-safe night-red castle treasure neon'.split()


def unlock():
    """The app from Google Play: its locked themes, and All Themes, with a stand-in for the store."""
    stand_in = (ROOT / 'tools/Claude/store-stand-in.js').read_text(encoding='utf8')

    def with_store(**how):
        """The app, with a store that behaves like this (tools/Claude/store-stand-in.js). store=False: without any."""
        def before(page):
            """Put all of it in the page."""
            page.add_init_script(APP)
            from_google_play(page)
            if how.get('store', True):
                page.add_init_script(f'window.standIn = {json.dumps(how)};' + stand_in)
        return before

    def locks():
        """The themes that have a lock in the selector."""
        return page.evaluate("[...document.querySelectorAll('.tile')].filter((t) => t.querySelector('span.lock')).map((t) => t.dataset.theme)")

    def look(at='meadow'):
        """Open the page of All Themes from a locked theme."""
        if not page.is_visible('#dlg-themes'):
            page.click('#btn-themes')
        page.click(f'[data-theme="{at}"]')
        page.wait_for_selector('#dlg-unlock[open]')
        page.wait_for_timeout(400)

    def note():
        """What the line above the buttons says."""
        return page.evaluate("document.getElementById('unlock-note').textContent")

    def back():
        """The phone's Back button."""
        page.evaluate('__back()')
        page.wait_for_timeout(300)

    def settled():
        """Wait until the store has answered."""
        page.wait_for_timeout(500)
        page.wait_for_function("document.getElementById('unlock-note').textContent !== 'Waiting for Google Play…'")
        page.wait_for_timeout(200)

    owns = "JSON.parse(localStorage['atmospheric.allThemes'] ?? 'false')"
    still = {'theme': 'seaside', 'themeShuffle': False, 'updateCheck': False}

    # the other versions have none of this
    for name, more in (('the website', ''), ('the app from GitHub', APP)):
        files = []
        page = open_page(before=lambda p: (more and p.add_init_script(more), p.on('request', lambda r: files.append(r.url))), settings=still)
        page.click('#btn-themes')
        check(not locks() and not page.is_visible('#all-themes'), f'{name} has no locks')
        page.click('[data-theme="meadow"]')
        page.wait_for_timeout(300)
        check(theme(page) == 'meadow' and not [f for f in files if re.search('purchases|unlock', f)], f'{name}: any theme can be chosen, and nothing of the store is loaded')
        done(page)

    # looking at a locked theme
    page = open_page(before=with_store(), settings=still)
    page.click('#btn-themes')
    page.wait_for_timeout(500)
    everything = page.evaluate("[...document.querySelectorAll('.tile')].map((t) => t.dataset.theme)")
    check(sorted(set(everything) - set(locks())) == sorted(OPEN), f'the same {len(OPEN)} themes are open as ever, and {len(locks())} are locked')
    check(page.inner_text('#all-themes-price') == '$2.99' and str(len(locks())) in page.inner_text('#all-themes'), f"the button in the selector: {page.inner_text('#all-themes')!r}")
    page.evaluate("document.querySelector('[data-theme=meadow]').scrollIntoView({ block: 'center' })")
    page.wait_for_timeout(300)
    where = page.evaluate("document.getElementById('dlg-themes').scrollTop")
    look()
    check(theme(page) == 'meadow' and page.evaluate("getComputedStyle(document.getElementById('dlg-themes')).visibility") == 'hidden', 'a locked theme can be looked at, without the selector in front')
    check('Meadow' in page.inner_text('#unlock-theme') and page.inner_text('#btn-unlock') == 'Unlock All Themes for $2.99', 'the page says which one, and the price')
    check(page.evaluate("JSON.parse(localStorage['atmospheric.settings']).theme") == 'seaside', "but it isn't chosen")
    back()
    check(theme(page) == 'seaside' and page.is_visible('#dlg-themes') and page.evaluate("document.getElementById('dlg-themes').scrollTop") == where, 'Back returns to the own theme, and to the same place in the selector')
    page.click('[data-theme="mint"]')
    page.wait_for_timeout(300)
    check(theme(page) == 'mint' and not page.is_visible('#dlg-unlock'), 'an open theme is chosen at once')
    # any of them, but only open ones
    got = set()
    for _ in range(40):
        page.evaluate("document.getElementById('dlg-themes').open || document.getElementById('btn-themes').click()")
        page.evaluate("document.getElementById('theme-any').click()")
        got.add(theme(page))
    check(got <= set(OPEN) and len(got) > 8, f'the button for any theme only takes open ones {sorted(got - set(OPEN))}')

    # what can happen when buying
    page.evaluate("document.querySelectorAll('dialog[open]').forEach((d) => d.close())")
    look()
    page.click('#btn-restore')
    page.wait_for_timeout(700)
    check(note() == 'There’s nothing to restore on this Google account.', 'restoring without having bought it says so')
    for answer, says in (('cancelled', ''), ('failed', 'The purchase didn’t go through. Try again later.'), ('pending', 'Google Play is still waiting for the payment. The themes will unlock when it’s there.')):
        page.evaluate('(a) => (standIn.answers = a)', answer)
        page.evaluate("document.querySelectorAll('dialog[open]').forEach((d) => d.close())")
        look('tavern')
        page.click('#btn-unlock')
        busy = page.is_disabled('#btn-unlock') and page.is_disabled('#btn-restore') and note() == 'Waiting for Google Play…'
        settled()
        check(busy and note() == says and page.is_enabled('#btn-unlock') == (answer != 'pending') and locks() and not page.evaluate(owns), f'{answer}: nothing is unlocked, and it says {note()!r}')
    page.click('#dlg-unlock [data-close]')
    page.wait_for_timeout(300)
    page.evaluate('standIn.pay()')
    page.wait_for_timeout(300)
    check(not locks() and page.evaluate('standIn.finished') and theme(page) in OPEN and 'Thank you' in page.inner_text('#say'), 'the payment came later: it unlocks everything then, and leaves the theme alone')
    done(page)

    # buying it
    page = open_page(before=with_store(), settings=still)
    page.wait_for_timeout(500)
    look()
    page.click('#btn-unlock')
    page.wait_for_timeout(900)
    check(theme(page) == 'meadow' and page.evaluate("JSON.parse(localStorage['atmospheric.settings']).theme") == 'meadow' and not page.is_visible('#dlg-unlock'), 'bought: the player gets the theme they were looking at')
    check(page.evaluate(owns) and page.evaluate('standIn.finished') and not locks(), "it's kept, the store is told so, and the locks are gone")
    page.evaluate("document.querySelectorAll('dialog[open]').forEach((d) => d.close())")
    page.click('#btn-themes')
    check(not page.is_visible('#all-themes'), 'and so is the button')
    page.click('#dlg-themes [data-close]')
    backup = page.evaluate("import(new URL('js/backup.js', location.href).href).then((m) => JSON.stringify(m.makeBackup()))")
    check('meadow' in backup and 'allThemes' not in backup, "a backup doesn't say that it was bought")
    page.reload()
    page.wait_for_function('window.game')
    page.click('#btn-themes')
    check(not locks() and theme(page) == 'meadow', "the next time it's all still open, also when the store has forgotten about it")
    done(page)

    # another phone, and no store
    page = open_page(before=with_store(owned=True), settings=still)
    page.wait_for_timeout(700)
    check(page.evaluate(owns), 'on another phone it comes back by itself')
    done(page)
    page = open_page(before=with_store(), settings=still)
    page.wait_for_timeout(500)
    look()
    page.evaluate('standIn.owned = true')
    page.click('#btn-restore')
    page.wait_for_timeout(700)
    check(page.evaluate(owns) and theme(page) == 'meadow', 'or with Restore purchase')
    done(page)
    for name, how in (('without a store', dict(store=False)), ('without a price', dict(price=''))):
        page = open_page(before=with_store(**how), settings=still)
        look()
        first = note()
        page.wait_for_function("!document.getElementById('unlock-note').textContent.startsWith('Loading')")
        check((first == 'Loading the price…' or options.browser == 'webkit') and note().startswith('Google Play can’t be reached') and page.is_disabled('#btn-unlock'), f'{name}: it waits a while, then says so {note()!r}')
        page.click('#btn-restore')
        page.wait_for_timeout(700)
        check(note() and locks(), f'{name}: restoring says {note()!r}')
        done(page)

    # a theme from a backup of the website, which is locked here
    page = open_page(before=with_store(), settings={**still, 'theme': 'meadow'})
    check(theme(page) == 'seaside', 'a locked theme that was chosen elsewhere becomes Seaside')
    page.wait_for_timeout(500)
    page.click('#btn-themes')
    page.click('#all-themes')
    check('74' in page.inner_text('#unlock-theme') and theme(page) == 'seaside', 'the button opens the page without a theme')
    page.click('#btn-unlock')
    page.wait_for_timeout(900)
    check(theme(page) == 'meadow', "and it's back once they're open")
    done(page)

    # Theme Shuffle goes through all of them
    deals = """([n]) => import(new URL('js/theme-shuffle.js', location.href).href).then((m) => Array.from({ length: n }, () => (m.deal(), m.shown())))"""
    page = open_page(before=with_store(), settings={**still, 'themeShuffle': True})
    shuffled = page.evaluate(deals, [len(everything) - 4])
    check(sorted(shuffled) == sorted(set(everything) - {'contrast', 'mono', 'color-safe', 'night-red'}), f'Theme Shuffle deals every theme once, locked or not ({len(set(shuffled))})')
    done(page)
    for hearts, expected, says in ((['meadow', 'mint', 'forest'], {'mint', 'forest'}, True), (['mint', 'forest'], {'mint', 'forest'}, False)):
        page = open_page(before=with_store(), settings={**still, 'themeShuffle': True, 'onlyFavorites': True, 'favorites': hearts})
        check(set(page.evaluate(deals, [9])[1:]) == expected, f'with only the favorites {hearts} it leaves out the locked ones')
        page.click('#btn-themes')
        page.click('#theme-hearts')
        page.wait_for_selector('#theme-list.favorites')
        page.wait_for_timeout(500)
        check(page.is_visible('#locked-favorites') == says and not page.is_visible('#all-themes'), f"and {'says so' if says else 'has nothing to say about it'}")
        done(page)
    page = open_page(before=with_store(), settings={**still, 'themeShuffle': True, 'onlyFavorites': True, 'favorites': ['meadow']})
    check(len(set(page.evaluate(deals, [30]))) > 20, 'and with only a locked one it goes through all of them')
    done(page)

    # at every size, in every language
    for language in LANGUAGES:
        page, bad = open_page(before=with_store(price='US$ 2,99'), settings={**still, 'reduceMotion': True, 'language': language, 'favorites': ['meadow']}), []
        page.wait_for_timeout(500)
        for w, h in SIZES:
            page.set_viewport_size({'width': w, 'height': h})
            page.click('#btn-themes')
            page.wait_for_timeout(150)
            found = page.evaluate(SHEET_FITS, 'dlg-themes') + page.evaluate(TOO_SMALL, '#all-themes')
            shoot(page, f'unlock-{language}-{w}x{h}-themes')
            page.click('#theme-hearts')
            page.wait_for_timeout(300)
            found += page.evaluate(SHEET_FITS, 'dlg-themes')
            shoot(page, f'unlock-{language}-{w}x{h}-favorites')
            page.click('#theme-hearts')
            page.wait_for_timeout(300)
            look()
            page.evaluate("document.getElementById('unlock-note').textContent = 'x'.repeat(3)")
            found += page.evaluate(SHEET_FITS, 'dlg-unlock') + page.evaluate(TOO_SMALL, '#dlg-unlock')
            page.evaluate("document.getElementById('unlock-note').textContent = ''")
            shoot(page, f'unlock-{language}-{w}x{h}')
            page.evaluate("document.querySelectorAll('dialog[open]').forEach((d) => d.close())")
            page.wait_for_timeout(100)
            bad += [f'{w}x{h}: {what}' for what in found]
        check(not bad, f'{language}: the button and the page of All Themes fit at every size {bad[:5] or ""}')
        done(page)


# Stands in for the window that the desktop apps have around the game: what desktop/shim.js, which goes in the page with it,
# asks Tauri for
DESKTOP = """
  const asked = (window.__asked = []);
  // note what the app was asked for, and with what
  window.__TAURI__ = { core: { invoke: (...what) => { asked.push(what); return Promise.resolve(what[0] === 'save_file' && !window.__no); } } };
"""
# What a browser on each system calls itself, as far as the shim looks
SYSTEMS = {'windows': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 'macos': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 'linux': 'Mozilla/5.0 (X11; Linux x86_64)'}


def desktop():
    """The desktop apps, with a stand-in for their window: links, full screen, new versions, and what isn't for a computer."""
    files = {'windows': 'x-windows-x64-setup.exe', 'macos': 'x-macos-universal.dmg', 'linux': 'x-linux-amd64.deb'}
    # each system has a newest version of its own here, and one for Android is newer still
    releases = [dict(tag_name=f'v9{n}.0.0', html_url=f'https://github.com/x/releases/v9{n}.0.0', draft=False, prerelease=False, assets=[dict(name=name)])
                for n, name in enumerate([*files.values(), 'x-android.apk'])]
    for n, system in enumerate(files):
        def in_app(page):
            """Put the stand-in and the shim in the page, and answer for GitHub."""
            page.add_init_script(f"Object.defineProperty(navigator, 'userAgent', {{ value: '{SYSTEMS[system]}' }});" + DESKTOP + (ROOT / 'desktop/shim.js').read_text(encoding='utf8'))
            page.route('https://api.github.com/**', lambda route: route.fulfill(json=releases))

        page = open_page((1180, 800), {'theme': 'midnight', 'updateCheck': False}, before=in_app)
        page.click('#banner')
        page.wait_for_timeout(200)
        check(page.evaluate('__asked') == [['open_url', {'url': 'https://atmos.cards/'}]] and len(page.context.pages) == 1, f"{system}: a link opens in the browser, and not in the app {page.evaluate('__asked')}")
        page.keyboard.press('F11')
        check(page.evaluate('__asked.at(-1)[0]') == 'switch_fullscreen', f'{system}: F11 is full screen')
        page.click('#btn-options')
        check(not page.is_visible('[data-setting="vibration"]') and page.is_visible('#btn-update'), f'{system}: the options have no vibration, and can look for a new version')
        page.evaluate('window.__no = true')
        page.click('#btn-save')
        page.wait_for_timeout(200)
        what, file = page.evaluate('__asked.at(-1)')
        check(what == 'save_file' and file['name'].endswith('.json') and json.loads(file['text'])['data'] and not page.evaluate("document.getElementById('say').textContent"), f'{system}: a backup asks where to go, and says nothing when the player closes that')
        page.evaluate('window.__no = false')
        page.click('#btn-save')
        page.wait_for_function("document.getElementById('say').textContent === 'Backup saved'")
        page.click('#btn-update')
        page.wait_for_selector('#dlg-update[open]')
        check(f'v9{n}.0.0' in page.inner_text('#update-text'), f"{system}: it finds the newest one for this system: {page.inner_text('#update-text')}")
        page.click('#btn-update-open')
        check(page.evaluate('__asked.at(-1)') == ['open_url', {'url': f'https://github.com/x/releases/v9{n}.0.0'}], f'{system}: and opens its page in the browser')
        page.evaluate("document.querySelectorAll('dialog[open]').forEach((d) => d.close())")
        page.keyboard.press('?')
        page.wait_for_timeout(300)
        check(('F11' in page.inner_text('.help-keys')) == (system != 'macos'), f'{system}: Help says so where F11 is the app\'s')
        done(page)


def favorites():
    """The themes with a heart: showing only those, and shuffling only those."""
    page = open_page(settings={'reduceMotion': True})
    dealt = """async (n) => { const seen = []; for (let i = 0; i < n; i++) { await game.Game.newGame('new'); seen.push(document.documentElement.dataset.theme); } return seen; }"""
    # the themes that show in the selector
    showing = """[...document.querySelectorAll('.place')].filter((p) => p.checkVisibility()).map((p) => p.firstChild.dataset.theme)"""
    page.click('#btn-themes')
    page.click('#theme-hearts')
    check(page.is_visible('#no-favorites') and not page.is_visible('#only-favorites') and page.evaluate(showing) == [], 'without favorites, it says how to get them')
    page.click('#theme-hearts')
    sizes = page.evaluate("[...new Set([...document.querySelectorAll('.tile')].map((t) => `${t.offsetWidth}x${t.offsetHeight}`))]")
    check(len(sizes) == 1, f'the tiles have their size before they are drawn, so none moves while the player scrolls {sizes[:4]}')
    mine = ['forest', 'reef', 'contrast']
    for t in mine:
        heart = page.get_by_role('button', name=f"Favorite {page.evaluate('(id) => game.tr(`theme.${id}`)', t)}", exact=True)
        heart.scroll_into_view_if_needed()
        page.wait_for_timeout(250)  # (after a jump, Safari's engine takes a moment to put the tiles in their places)
        heart.click()
    check(theme(page) == 'seaside' and page.is_checked('#shuffle'), 'a heart chooses nothing')
    page.click('#theme-hearts')
    check(sorted(page.evaluate(showing)) == sorted(mine) and page.inner_text('#themes-title') == 'Favorites', 'the heart at the top shows only those')
    # is a heart full, and empty without one? Whatever the colours of the theme on the screen
    full = """(ids) => ids.every((id) => { game.pickTheme(id);
      return ['reef', 'lagoon'].map((t) => getComputedStyle(document.querySelector(`.place:has([data-theme=${t}]) .heart path`)).fill).join() === 'rgb(255, 255, 255),none'; })"""
    check(page.evaluate(full, ['daylight', 'forest', 'contrast', 'mono', 'night-red', 'seaside']), 'a heart is white when a theme has one, in light themes and dark ones')
    page.click('#only-favorites')
    page.click('.place:has([data-theme=reef]) .heart')
    check('reef' in page.evaluate(showing), 'one that loses its heart stays until the next time')
    page.click('.place:has([data-theme=reef]) .heart')
    for _ in range(3):
        page.click('#theme-any')
        check(theme(page) in mine, 'the button that picks one keeps to them too')
    check(not page.is_checked('#shuffle'), 'and like any choice, that turns Theme Shuffle off')
    page.click('#only-favorites')
    page.click('#only-favorites')
    check(page.is_checked('#shuffle'), '"Shuffle only these" turns it on')
    page.click('#dlg-themes [data-close]')
    check(page.is_visible('#shuffle-heart'), 'the menu has a heart beside it then')
    page.click('#btn-play')
    at_table(page)
    seen = page.evaluate(dealt, 13)[1:]
    check(set(seen) == set(mine) and all(a != b for a, b in zip(seen, seen[1:])), f'every deal is in one of them, and never the same twice in a row {seen}')
    # (wherever a round begins, three whole ones fit in twelve deals)
    check(min(map(seen.count, mine)) >= 3, 'and all have their turn')
    page.reload()
    at_table(page)
    check(theme(page) == seen[-1] and set(page.evaluate(dealt, 4)) <= set(mine), 'loading the page again changes nothing')
    page.click('#btn-menu')
    at_menu(page)
    done(page)

    # from one to the other, with the slide between them
    page = open_page(settings={'favorites': mine})
    still = "() => [...document.querySelectorAll('#themes-title, #theme-kinds > *, #only-favorites > *, #theme-list')].every((p) => !p.getAnimations().length && getComputedStyle(p).opacity === '1')"
    # what's showing, how far down it is, and how high the sheet is
    now = "() => { const d = document.getElementById('dlg-themes'); return [d.open, document.getElementById('themes-title').textContent, Math.round(d.scrollTop / 4), d.offsetHeight]; }"
    def settled(title):
        """Wait until the slide is over, and this is the title."""
        page.wait_for_timeout(60)  # (it has begun by then)
        page.wait_for_function(f"document.getElementById('themes-title').textContent === '{title}' && ({still})()", timeout=20000)

    page.click('#btn-themes')
    page.click('#theme-kinds button:nth-child(3)')
    page.wait_for_timeout(300)
    before = page.evaluate(now)
    page.click('#theme-hearts')
    check(not page.evaluate(still), 'the favorites slide in')
    settled('Favorites')
    check(page.evaluate(still) and page.evaluate(now) == [True, 'Favorites', 0, before[3]], f'and are there, in a sheet of the same height {page.evaluate(now)}')
    page.keyboard.press('Escape')
    settled('Themes')
    check(page.evaluate(still) and page.evaluate(now) == before, f'Esc goes back to all of the themes, to the same place {before} {page.evaluate(now)}')
    page.evaluate("document.getElementById('theme-hearts').click(); document.getElementById('theme-hearts').click()")
    settled('Themes')
    check(page.evaluate(still) and page.evaluate(now) == before, 'two quick taps on the heart change nothing')
    page.click('#theme-hearts')
    settled('Favorites')
    page.click('.tile[data-theme=reef]')
    page.click('#theme-hearts')
    settled('Themes')
    check(page.evaluate("(([a, b]) => a.top < b.bottom && a.bottom > b.top)([document.querySelector('.tile[data-theme=reef]'), document.getElementById('dlg-themes')].map((el) => el.getBoundingClientRect()))"), 'after choosing one of them, it goes back to that one')
    page.evaluate("document.getElementById('theme-hearts').click(); document.querySelector('#dlg-themes [data-close]').click()")
    page.wait_for_timeout(400)
    page.click('#btn-themes')
    settled('Themes')
    check(page.evaluate(still) and page.evaluate(now)[:2] == [True, 'Themes'] and page.is_visible('#theme-kinds'), 'closed in the middle of it, it opens with all of the themes the next time')
    page.keyboard.press('Escape')
    check(not page.evaluate(now)[0], 'and there Esc closes it')
    done(page)

    page = open_page(settings={'reduceMotion': True, 'favorites': mine, 'onlyFavorites': True})
    page.evaluate("game.Settings.set('favorites', ['reef'])")
    check(set(page.evaluate(dealt, 4)[1:]) == {'reef'}, 'with one favorite, every deal is in that')
    page.evaluate("game.Settings.set('favorites', [])")
    check(len(set(page.evaluate(dealt, 12))) == 12, 'and with none left, in all of the themes again')
    done(page)


def backup():
    """The backup: saved to a file, loaded on another device, and files that aren't right."""
    def kept(page):
        """All that the game remembers, but for what it works out again."""
        return page.evaluate("Object.fromEntries(Object.entries(localStorage).filter(([k]) => !/look|daily$|renewed|loaded/.test(k)).map(([k, v]) => [k, JSON.parse(v)]))")

    def file(data, **more):
        """A backup with this in it."""
        return dict(name='mine.json', mimeType='application/json', buffer=json.dumps(dict(app='atmospheric-solitaire', version='v0.1.6', saved='2026-12-30T10:00:00.000Z', data=data) | more).encode())

    def load(page, chosen):
        """Choose a file in the options."""
        if not page.evaluate("document.getElementById('dlg-options').open"):
            page.click('#btn-options')
        page.set_input_files('#backup-file', chosen)

    def yes(page):
        """Say yes to loading it, and wait for the game to start again."""
        with page.expect_navigation():
            page.click('#btn-backup-yes')
        page.wait_for_function('window.game')

    page = open_page(settings={'reduceMotion': True, 'favorites': ['reef', 'noir'], 'leftHanded': True})
    page.click('#btn-play')
    at_table(page)
    page.keyboard.press('d')
    page.evaluate("Object.assign(game.Game.stats['3'], { played: 30, won: 12, bestTime: 90, bestScore: 700 })")
    page.evaluate("game.Game.choose('spider')")
    page.evaluate("game.Game.newGame('new')")
    at_table(page)
    page.keyboard.press('d')
    page.wait_for_timeout(300)
    page.click('#btn-menu')
    at_menu(page)
    page.click('#btn-options')
    with page.expect_download() as it:
        page.click('#btn-save')
    check(re.fullmatch(r'solitaire-backup-\d{4}-\d\d-\d\d-\d{4}\.json', it.value.suggested_filename), f'it saves a file {it.value.suggested_filename}')
    page.wait_for_timeout(300)
    check(page.inner_text('#say') == 'The backup is in your downloads', 'and says where')
    saved, mine = pathlib.Path(it.value.path()).read_bytes(), kept(page)
    done(page)

    chosen = dict(name='solitaire-backup.txt', mimeType='text/plain', buffer=saved)
    page = open_game(settings={'reduceMotion': True, 'language': 'es'})
    page.keyboard.press('d')
    page.click('#btn-menu')
    at_menu(page)
    was = kept(page)
    load(page, chosen)
    page.wait_for_selector('#dlg-backup[open]')
    check(page.inner_text('#backup-won') == 'Partidas ganadas: 12 en la copia, 0 en este dispositivo.', f"on another device it says what's in it {page.inner_text('#backup-won')}")
    page.click('#dlg-backup [data-close]')
    check(kept(page) == was, 'and changes nothing when the player says no')
    load(page, chosen)
    yes(page)
    now = kept(page)
    # (the language that the player has here stays, as none was chosen there)
    mine['atmospheric.settings'] = {**now['atmospheric.settings'], **mine['atmospheric.settings'], 'language': 'es'}
    # (the notes of games come back as they are)
    same = {k: now.get(k) == v for k, v in mine.items() if v is not None}
    check(all(same.values()), f'and everything is here after a yes: {[k for k, v in same.items() if not v] or "all the same"}')
    check(page.inner_text('#say') == 'Tu copia está cargada', 'it says so')
    page.click('#btn-play')
    at_table(page)
    check(state(page)['game'] == 'spider' and state(page)['moves'] == 1 and page.evaluate('game.Game.canUndo()'), 'the game goes on, and its moves can be taken back')
    done(page)

    # files that aren't right: they're refused, or only what's right in them is taken
    page = open_page()
    was = kept(page)
    for what, wrong in {'a picture': b'\x89PNG\x00\xff', 'nothing': b'', 'a list': b'[]', 'null': b'null', 'something else': b'{"app": "lettersphere", "data": {}}', 'one without data': b'{"app": "atmospheric-solitaire", "data": []}'}.items():
        load(page, dict(name='x.json', mimeType='application/json', buffer=wrong))
        page.wait_for_function("document.getElementById('say').textContent.includes('isn’t a backup')")
        page.wait_for_timeout(1700)
        page.evaluate("document.getElementById('say').textContent = ''")
        check(kept(page) == was and not page.evaluate("document.getElementById('dlg-backup').open"), f'{what} is no backup, and changes nothing')
    good = page.evaluate("""async () => { const { GAMES } = await import(new URL('js/games/index.js', location.href)), { shuffled } = await import(new URL('js/games/kit.js', location.href));
      return GAMES.golf.newState(shuffled(GAMES.golf.pack(null), 5), null); }""")
    odd = [None, 5, 'x', [], {}, [[[]]], {'x': {'y': 1}}, '<img src=x onerror=alert(1)>', '__proto__', 'constructor']
    keys = ['settings', 'stats', 'shuffle', 'game', 'game.spider', 'game.golf']
    inside = {'settings': ['theme', 'game', 'language', 'relatives', 'favorites', 'draw', 'suits', 'sound', 'onlyFavorites'], 'stats': ['1', 'golf', 'daily'], 'shuffle': ['now', 'next', 'seen', 'worn'],
              'game.golf': ['tab', 'stock', 'deck', 'daily', 'notes', 'moves', 'time', 'up', 'paid', 'started', 'option']}
    for value in odd:
        for data in ({k: value for k in keys}, {k: {**(good if k == 'game.golf' else {}), **{i: value for i in names}} for k, names in inside.items()},
                     {'game.golf': {**good, 'started': True, 'notes': value, 'daily': value}, 'settings': {'game': 'golf'}, 'stats': {'daily': {'2026-12-30-golf': value, 'x': 1}, 'golf': {'won': value}}}):
            load(page, file(data))
            page.wait_for_selector('#dlg-backup[open]')
            yes(page)
            page.click('#btn-stats')
            page.click('#dlg-stats [data-close]')
            page.click('#btn-games')
            page.click('#dlg-games [data-close]')
            page.click('#btn-play')
            at_table(page)
            page.keyboard.press('d')
            page.click('#btn-menu')
            at_menu(page)
    check(not page.errors, f'after files with {len(odd) * 3} kinds of nonsense in them, the game still starts and plays {page.errors[:3] or ""}')
    # no room: all stays as it was
    page.reload()
    page.wait_for_function('window.game')
    was = kept(page)
    page.evaluate("""() => { const real = Storage.prototype.setItem; let n = 0;
      // the third thing that's kept is one too many
      Storage.prototype.setItem = function (...a) { if (++n === 3) throw new Error('full'); real.apply(this, a); }; }""")
    load(page, chosen)
    page.wait_for_selector('#dlg-backup[open]')
    page.click('#btn-backup-yes')
    page.wait_for_function("document.getElementById('say').textContent.includes('no room')")
    check(kept(page) == was, "when there's no room for it, everything is as it was")
    done(page)


# A calendar to look at, on the 30th of December: days won in Klondike with 3 cards, and in other games. With those there are
# six days in a row up to the 29th, and seven in October
WON_DAYS = {'daily': {**{f'2026-12-{d}-3': 500 + d for d in (14, 15, 25, 26, 28, 29)}, '2026-12-24-golf': 7, '2026-12-27-spider-1': 8, '2026-12-14-golf': 9,
                      **{f'2026-{d}-golf': 5 for d in ('09-29', '09-30', '10-01', '10-02', '10-03', '10-04', '10-05')}}}


def on_date(date, stats=None, **more):
    """What to give open_page() for a game that thinks it's this date, at noon, with these statistics saved."""
    def before(page):
        """Set the clock, and save them."""
        page.clock.set_fixed_time(f'{date}T12:00:00')
        page.context.add_init_script("if (!sessionStorage.counted) { sessionStorage.counted = 1; localStorage.setItem('atmospheric.stats', '%s'); }" % json.dumps(stats or {}))
    return dict(before=before, **more)


# Fill the calendar with the longest texts it can have. And whether all of it is in view, with days that a finger can tap
FULL_CALENDAR = '''async () => { const { KINDS } = await import('./js/games/index.js'), { titleOf } = await import('./js/games/texts.js'), { tr } = game;
  // write a text in the element with this id
  const put = (id, text) => (document.getElementById(id).textContent = text), title = KINDS.map(({ R, option }) => titleOf(R, option)).sort((a, b) => b.length - a.length)[0];
  put('calendar-game', title); put('calendar-row', tr('calendar.row', { n: 289 })); put('calendar-most', tr('calendar.most', { n: 365 })); put('day-how', tr('calendar.other', { game: title })); put('day-play', tr('calendar.again')); }'''
ALL_DAYS = '''() => { const d = document.getElementById('dlg-calendar'), bad = [], end = d.querySelector('footer').getBoundingClientRect();
  if (d.scrollHeight > d.clientHeight + 1) bad.push(`the calendar is ${d.scrollHeight - d.clientHeight}px too high`);
  for (const el of d.querySelectorAll('#days button')) { const r = el.getBoundingClientRect(); if (r.height < 24 || r.width < 30 || r.bottom > end.top + 1) bad.push(`the calendar's day ${el.textContent} has no room: ${r.width | 0}x${r.height | 0}`); }
  return bad.slice(0, 2); }'''


def calendar():
    """The calendar of the Daily Deals: what it shows, going through the months, and playing an earlier day's."""
    # what something says
    text = lambda what: page.inner_text(what).replace('\u202f', ' ')
    # the selector of a day's button
    day = lambda date: f'#days [data-date="{date}"]'
    # which days are like this, as in ['01', '15']
    dates = lambda what: [d[-2:] for d in page.eval_on_selector_all(f'#days {what}', 'all => all.map((el) => el.dataset.date)')]

    page = open_page(**on_date('2026-12-30', WON_DAYS, locale='en-US'))
    page.click('#btn-calendar')
    check(text('#calendar-title') == 'December 2026' and text('#calendar-game') == 'Klondike, Draw 3' and page.locator('#days button').count() == 31, "it opens at this month, for the chosen game")
    check(dates('.done') == ['14', '15', '25', '26', '28', '29'] and dates('.dotted') == ['24', '27'], "the game's own wins are full, and those of other games have a dot")
    check(dates(':disabled') == ['31'] and dates('[aria-current]') == dates('[aria-pressed=true]') == ['30'], "tomorrow can't be played, and today is chosen")
    check(text('#calendar-row') == '6 days in a row' and text('#calendar-most') == 'Most: 7', 'the days in a row, in any game: today may still be won')
    # (the 1st of December 2026 is a Tuesday)
    under = "(() => { const x = (el) => { const r = el.getBoundingClientRect(); return r.x + r.width / 2 }; const first = x(document.querySelector('#days button')); return [...document.querySelectorAll('#weekdays span')].findIndex((el) => Math.abs(x(el) - first) < 2); })()"
    check(text('#weekdays').split() == list('SMTWTFS') and page.evaluate(under) == 2, 'its first day is under the right day of the week')
    says = []
    for d in (30, 29, 27):
        page.click(day(f'2026-12-{d}'))
        says.append((text('#day-date'), text('#day-how'), text('#day-play')))
    check(says == [('Wed, Dec 30', 'Not won yet', 'Play'), ('Tue, Dec 29', 'Won with 529 points', 'Play again'), ('Sun, Dec 27', 'Won in Spider, 1 suit', 'Play')], f'and it says how each day went {says}')
    check(page.get_attribute(day('2026-12-29'), 'aria-label') == 'Tuesday, December 29, 2026. Won', 'also to a screen reader')

    # through the months, by button and by finger, as far as there are any
    page.click('#month-back')
    check(text('#calendar-title') == 'November 2026' and dates('[aria-pressed=true]') == ['30'] and page.locator('#days button').count() == 30, 'the month before')
    box = page.locator('#days').bounding_box()
    # push the days to one side, from the middle
    def push(by):
        page.mouse.move(box['x'] + box['width'] / 2, box['y'] + 90)
        page.mouse.down()
        page.mouse.move(box['x'] + box['width'] / 2 + by, box['y'] + 95, steps=4)
        page.mouse.up()
    push(90)
    check(text('#calendar-title') == 'October 2026' and dates('.dotted') == ['01', '02', '03', '04', '05'], 'and one more, with a finger')
    push(-90)
    check(text('#calendar-title') == 'November 2026', 'which goes the other way too')
    turns = 0
    while page.is_enabled('#month-back') and turns < 30:
        page.click('#month-back')
        turns += 1
    check(text('#calendar-title') == 'January 2026' and turns == 10, 'they begin with January 2026')
    page.keyboard.press('Escape')
    page.wait_for_function("!document.getElementById('dlg-calendar').open")
    check(not page.evaluate('!!game.Game.S'), 'closing it deals nothing')

    # an earlier day's deal: the one that everybody had, kept as that day's
    page.click('#btn-calendar')
    page.click(day('2026-12-23'))
    page.click('#day-play')
    at_table(page)
    s = state(page)
    check(s['daily'] == '2026-12-23' and s['deck'] == page.evaluate("import('./js/games/deals.js').then(async (d) => (await d.dailyDeal(game.Game.R, 3, '2026-12-23')).deck)"), "an earlier day's deal is dealt")
    check('2026-12-23' not in json.dumps(page.evaluate("localStorage['atmospheric.daily']") or ''), "and today's are still those that are kept ready")
    tap_deck(page)
    page.click('#btn-menu')
    at_menu(page)
    check(text('#btn-play small').startswith('Dec 23'), f"the menu says which day's it is: {text('#btn-play small')}")
    page.click('#btn-calendar')
    page.click(day('2026-12-23'))
    check((text('#day-how'), text('#day-play')) == ('On the table now', 'Continue'), 'and so does the calendar')
    page.click('#day-play')
    at_table(page)
    check(state(page)['deck'] == s['deck'] and state(page)['moves'] == 1, 'which goes on with it')
    page.click('#btn-menu')
    at_menu(page)
    page.click('#btn-calendar')
    page.click(day('2026-12-22'))
    page.click('#day-play')
    check(page.is_visible('#dlg-daily') and state(page)['daily'] == '2026-12-23', 'for another one, it asks first')
    page.click('#dlg-daily [data-deal]')
    page.wait_for_function("game.Game.S?.daily === '2026-12-22'", timeout=60000)
    at_table(page)
    check(True, "and then deals that day's")
    done(page)

    # won: that day is full, and a gap is closed
    page = open_page(game={**nearly_won(), 'daily': '2026-12-30'}, settings={'reduceMotion': True}, **on_date('2026-12-31', {'daily': {'2026-12-28-3': 5, '2026-12-29-3': 5}}, locale='en-US'))
    page.click('#btn-calendar')
    check(text('#calendar-row') == 'Win one to start a row of days' and text('#calendar-most') == 'Most: 2', 'a day missed ends the row')
    page.keyboard.press('Escape')
    page.click('#btn-play')
    at_table(page)
    page.click('#btn-finish')
    page.wait_for_selector('#dlg-won[open]', timeout=60000)
    check('Daily Deal of Dec 30.' in text('#won-note'), f"the win names the day: {text('#won-note')}")
    page.keyboard.press('Escape')
    page.wait_for_function("!document.getElementById('dlg-won').open")
    page.click('#btn-menu')
    at_menu(page)
    page.click('#btn-calendar')
    check(dates('.done') == ['28', '29', '30'] and text('#calendar-row') == '3 days in a row' and text('#calendar-most') == '', 'winning it later closes the gap')
    done(page)

    # Spanish, where the week begins on Monday; the summer and winter time of a place where the clocks change at midnight; a leap year
    page = open_page(settings={'language': 'es'}, **on_date('2028-03-01', {'daily': {'2028-02-28-3': 5, '2028-02-29-3': 5}}, locale='es-ES', timezone_id='America/Santiago'))
    page.click('#btn-calendar')
    check(text('#calendar-title') == 'Marzo de 2028' and text('#weekdays').split() == list('LMXJVSD') and text('#calendar-row') == '2 días seguidos', f"Spanish, from Monday, and over a leap day: {text('#calendar-title')}, {text('#weekdays').split()}, {text('#calendar-row')}")
    bad = []
    for _ in range(26):
        months = page.eval_on_selector_all('#days button', 'all => all.map((el) => [el.dataset.date, el.textContent])')
        if [n for _, n in months] != [str(i + 1) for i in range(len(months))] or any(int(d[-2:]) != int(n) for d, n in months):
            bad.append(months[0][0])
        if page.is_enabled('#month-back'):
            page.click('#month-back')
    check(not bad and text('#calendar-title') == 'Enero de 2026', f'every month has its days {bad or ""}')
    done(page)


def sizes():
    """The menu, the sheets, the pop-ups, the messages and the longest game there can be, at every size in every language."""
    for language, size in itertools.product(LANGUAGES, SIZES):
        name = f'{size[0]}x{size[1]}-{language}'
        page = open_page(size, {'reduceMotion': True, 'language': language}, game=longest('2026-09-30'), **on_date('2026-09-30', {'daily': {'2026-08-30-golf': 5, '2026-08-31-3': 5}}))
        # (the names of the themes that are out of view are measured too)
        page.add_style_tag(content=':is(.view, .heart) { content-visibility: visible !important; }')
        bad = page.evaluate(FITS) + page.evaluate(TOO_SMALL, '#menu')
        # (also where it's only a badge)
        if page.get_by_role('link', name='Lettersphere').count() != 1:
            bad.append('a screen reader has no name for the banner')
        shoot(page, f'_{name}-menu')
        # (the banner has something else beside its words in these)
        for t in OWN_BANNERS:
            page.evaluate('id => game.pickTheme(id)', t)
            bad += [f'{t}: {what}' for what in page.evaluate(FITS)]
        page.evaluate("game.pickTheme('seaside')")
        # the calendar at its fullest: the longest month's name, game's name and texts, and then a month of six weeks
        page.click('#btn-calendar')
        page.evaluate(FULL_CALENDAR)
        shoot(page, f'_{name}-calendar')
        bad += page.evaluate(SHEET_FITS, 'dlg-calendar') + page.evaluate(TOO_SMALL, '#dlg-calendar') + page.evaluate(ALL_DAYS)
        page.click('#month-back')
        shoot(page, f'_{name}-calendar-2')
        bad += page.evaluate(ALL_DAYS)
        page.click('#dlg-calendar [data-close]')
        for what in ('themes', 'stats', 'options'):
            page.click(f'#btn-{what}')
            shoot(page, f'_{name}-{what}')
            bad += page.evaluate(SHEET_FITS, f'dlg-{what}') + page.evaluate(TOO_SMALL, f'#dlg-{what}')
            if what == 'options':
                bad += page.evaluate(FOOTER)
                if size == MAIN and page.evaluate("(d => d.scrollHeight > d.clientHeight + 1)(document.getElementById('dlg-options'))"):
                    bad.append("the options don't all fit without scrolling")
            if what == 'themes':
                # (only the favorites: first there are none, and then there are)
                for hearts in ([], ['reef', 'forest', 'contrast', 'neon']):
                    page.evaluate("(ids) => { game.Settings.set('favorites', ids); game.Settings.set('onlyFavorites', true); }", hearts)
                    page.click('#theme-hearts')
                    shoot(page, f'_{name}-favorites-{len(hearts)}')
                    bad += page.evaluate(SHEET_FITS, 'dlg-themes') + page.evaluate(TOO_SMALL, '#dlg-themes')
                    page.click('#theme-hearts')
            page.click(f'#dlg-{what} [data-close]')
        # (with the heart beside Theme Shuffle)
        page.evaluate("game.showShuffle()")
        bad += page.evaluate(FITS) + page.evaluate(TOO_SMALL, '#menu') + ([] if page.is_visible('#shuffle-heart') else ['no heart beside Theme Shuffle'])
        shoot(page, f'_{name}-menu-heart')
        page.evaluate(FILL)
        for d in ('dlg-new', 'dlg-won', 'dlg-daily', 'dlg-reset', 'dlg-backup'):
            page.evaluate("id => document.getElementById(id).showModal()", d)
            shoot(page, f'_{name}-{d[4:]}')
            bad += page.evaluate(SHEET_FITS, d) + page.evaluate(TOO_SMALL, f'#{d}')
            page.evaluate("id => document.getElementById(id).close()", d)
        for what, looking in (('looking', 'new Promise(() => {})'), ('found', 'Promise.resolve(106)'), ('none', 'Promise.resolve(null)')):
            page.evaluate(f"void game.page.askBack('say.notSure', true, {looking})")
            page.wait_for_timeout(50)
            shoot(page, f'_{name}-back-{what}')
            bad += page.evaluate(SHEET_FITS, 'dlg-back') + page.evaluate(TOO_SMALL, '#dlg-back')
            page.click('#dlg-back [data-close]')
        page.click('#btn-play')
        at_table(page)
        bad += page.evaluate(CHECK)
        bad += page.evaluate('''() => { const bad = [], b = document.getElementById('bar'), n = document.getElementById('numbers').getBoundingClientRect();
          if (b.scrollWidth > b.clientWidth + 1) bad.push('the bar runs over');
          for (const el of b.querySelectorAll('button')) { const r = el.getBoundingClientRect(); if (r.width < 32 || r.height < 30) bad.push(`${el.id} is too small: ${r.width | 0}x${r.height | 0}`);
            if (r.left < n.right - 1 && r.right > n.left + 1) bad.push(`${el.id} is over the numbers`); }
          // (the ranks stand on a line at 14.25 points)
          const t = game.Game.S.tab[6], p = game.board.positions, strip = p[t[7]].y - p[t[6]].y;
          if (strip < 15) bad.push(`the ranks in the longest column are cut off: only ${strip.toFixed(1)} points of a card show`); return bad; }''')
        shoot(page, f'_{name}-longest')
        bad += page.evaluate(MESSAGES)
        check(not bad and not page.errors, f'{name}: the menu, sheets, pop-ups, messages and the longest column fit {bad or ""} {page.errors or ""}')
        page.context.close()

    if options.browser != 'chromium':
        return  # (only there can a phone's notch be made up)
    # (an iPhone, the same on its side, and a small one, where the banner is nearer to the edge)
    for size, notch in (((390, 844), dict(top=47, bottom=34, left=0, right=0)), ((844, 390), dict(top=0, bottom=21, left=47, right=47)), ((812, 375), dict(top=0, bottom=21, left=50, right=50))):
        page = open_page(size, {'reduceMotion': True}, before=lambda p: p.context.new_cdp_session(p).send('Emulation.setSafeAreaInsetsOverride', {'insets': notch}))
        clear = '''(notch) => [...document.querySelectorAll('.screen:not([hidden]) :is(h1, button, label, a, .slot, #bar)')].filter((el) => {
          const r = el.getBoundingClientRect();
          return r.width && (r.top < notch.top - 1 || r.left < notch.left - 1 || r.right > innerWidth - notch.right + 1 || r.bottom > innerHeight - notch.bottom + 1); }).map((el) => el.id || el.className || el.tagName)'''
        bad = page.evaluate(clear, notch)
        page.click('#btn-play')
        at_table(page)
        bad += page.evaluate(clear, notch)
        check(not bad, f"{size[0]}x{size[1]}: clear of a phone's notch and its bottom edge {bad or ''}")
        done(page)


def play():
    """Random taps, drags, undos and reloads at every size, checked against the rules after each one."""
    # a black ten, and a red nine that would fit on it, but it's hidden under a queen
    ten, nine, queen = 35, 8, 50
    page = open_game(game={**nearly_won(), 'tab': [[ten], [nine, queen], [], [], [], [], []], 'up': [c in (ten, queen) for c in range(52)],
                           'stock': [c for c in range(52) if c not in (ten, nine, queen)]}, settings={'reduceMotion': True})
    was = cards(page)
    a, b = (page.evaluate('(c) => { const r = game.board.cardEls[c].getBoundingClientRect(); return [r.x + r.width / 2, r.y + 4]; }', c) for c in (nine, ten))
    page.mouse.click(*a)
    page.wait_for_timeout(500)  # (any sooner, it would be a double tap, which means nothing more)
    page.mouse.move(*a)
    page.mouse.down()
    page.mouse.move(b[0], b[1] + 9, steps=3)
    page.mouse.up()
    check(cards(page) == was, "a hidden card can't be tapped or dragged, not even where it would fit")
    done(page)

    # (every other size draws one card, or has the deck on the left)
    for i, size in enumerate(SIZES):
        settings = {'draw': 1 if i % 2 else 3, 'leftHanded': i % 4 > 1}
        rnd = random.Random(i + 1)
        page = open_game(size, {'reduceMotion': True, **settings})
        bad, made, actions = [], 0, 120
        for n in range(actions):
            what = rnd.random()
            before = state(page)
            spots = page.evaluate("""() => { const { board, positions, U } = game.board, r = board.getBoundingClientRect(), g = game.board.layout(), { S } = game.Game;
              // the middle of the upper edge of what lies here, which always shows
              const mid = p => [r.left + (p.x + 22) * U, r.top + (p.y + 4) * U];
              return { cards: [...S.tab.flat(), ...S.waste.slice(-1), ...S.found.map(f => f.at(-1)).filter(c => c != null)].map(c => mid(positions[c])),
                piles: [...g.found, ...S.tab.map((t, i) => t.length ? positions[t.at(-1)] : g.tab[i])].map(mid), stock: mid(g.stock) }; }""")
            if what < .3:
                page.mouse.click(*spots['stock'])
            elif what < .65 and spots['cards']:
                page.mouse.click(*rnd.choice(spots['cards']))
            elif what < .9 and spots['cards']:
                a, b = rnd.choice(spots['cards']), rnd.choice(spots['piles'])
                page.mouse.move(*a)
                page.mouse.down()
                page.mouse.move(b[0] + 5, b[1] + 9, steps=3)
                page.mouse.up()
            elif what < .97:
                page.keyboard.press('z')
            else:
                page.reload()
                at_table(page)
                if cards(page) != [before['stock'], before['waste'], before['found'], before['tab']]:
                    bad.append('a reload changed the game')
            made += state(page)['moves'] != before['moves']
            bad += page.evaluate(CHECK)
            if bad or state(page)['won']:
                break
        shoot(page, f'_{size[0]}x{size[1]}-board')
        check(not bad and not page.errors and made > actions / 5, f'{size[0]}x{size[1]} {settings}: {made} moves in {n + 1} taps, drags, undos and reloads {bad or ""} {page.errors or ""}')
        page.context.close()


# The themes that are made for seeing well. Lettersphere's blue would be wrong there, so they have banners of their own.
OWN_BANNERS = ['contrast', 'mono', 'color-safe', 'night-red']

# The texts of the page that are hard to tell from what's behind them: their colours are less than 3 to 1 apart
FAINT = '''() => { const pen = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  // a CSS colour in numbers: red, green, blue and how solid it is
  const rgb = (colour) => { pen.clearRect(0, 0, 1, 1); pen.fillStyle = colour; pen.fillRect(0, 0, 1, 1); return [...pen.getImageData(0, 0, 1, 1).data]; };
  // how light a colour is, from 0 to 1, as WCAG has it
  const light = (c) => { const [r, g, b] = c.map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  // the colour behind something (what's nearly solid counts as such: only the scene is behind it. And so does the banner,
  // where it's blue: tools/Claude/readable.py measures what its scenes make of that)
  const behind = (el) => { for (; el; el = el.parentElement) { const css = getComputedStyle(el), blue = el.id === 'banner' && css.backgroundImage.match(/rgba?\\([^)]*\\)/); const c = rgb(blue ? blue[0] : css.backgroundColor); if (blue || c[3] > 225) return c; } return rgb(getComputedStyle(document.body).backgroundColor); };
  const bad = [];
  for (const el of document.querySelectorAll('body :is(h1, h2, h3, h4, b, small, p, a, button, select, label, th, td, li, span)')) {
    if (el.closest('.tile, #theme-list, svg, .face, #say') || !([...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || el.tagName === 'SELECT')) continue;
    const [a, b] = [light(rgb(getComputedStyle(el).color)), light(behind(el))].sort((x, y) => y - x);
    if ((a + 0.05) / (b + 0.05) < 3) bad.push(`"${el.textContent.trim().slice(0, 16)}" ${((a + 0.05) / (b + 0.05)).toFixed(1)}`);
  }
  return [...new Set(bad)].slice(0, 5); }'''


# How the card that's held lies: its angle, and how far the spot that was taken (from its top left corner) is from the finger
HELD = """([x, y, left, top]) => {
  const el = document.querySelector('.card.dragged');
  const m = new DOMMatrix(el.style.transform), b = el.parentNode.getBoundingClientRect();
  const half = [el.offsetWidth / 2, el.offsetHeight / 2]; // (it's turned around its middle)
  const p = m.transformPoint(new DOMPoint(left - half[0], top - half[1]));
  return { angle: Math.atan2(m.b, m.a) * 180 / Math.PI, off: Math.hypot(p.x + half[0] + b.x - x, p.y + half[1] + b.y - y) };
}"""
# Where the last card of the fourth column is, and its size
FOURTH = '(() => { const r = game.board.cardEls[game.Game.S.tab[3].at(-1)].getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; })()'


def sway():
    """A card that's carried hangs from the finger, leans by how fast and which way that goes, and comes to rest."""
    for size in (MAIN, (740, 360), (1280, 800)):
        # (the page's clock only goes on when it's told to, so that a slow computer doesn't matter)
        page = open_game(size, before=lambda p: p.clock.install())
        page.clock.pause_at(page.evaluate('Date.now()') / 1000 + 1)
        lies = {}
        for name, across, by, ms in [('right', .5, (2.4, 0), 304), ('left', .5, (-2.4, 0), 304), ('slowly', .5, (1.2, 0), 896),
                                     ('down, held at its left', .1, (0, 1), 160), ('down, held in the middle', .5, (0, 1), 160)]:
            left, top, wide, high = page.evaluate(FOURTH)
            x, y = round(left + wide * across), round(top + high * .2)  # (some browsers only tell whole pixels)
            spot = [x - left, y - top]
            page.mouse.move(x, y)
            page.mouse.down()
            for step in range(1, ms // 16 + 1):  # a move for each frame
                end = [round(x + by[0] * wide * step * 16 / ms), round(y + by[1] * wide * step * 16 / ms)]
                page.mouse.move(*end)
                page.clock.run_for(16)
            one = lies[name] = page.evaluate(HELD, [*end, *spot])
            page.clock.run_for(100)
            one['later'] = page.evaluate(HELD, [*end, *spot])['angle']
            page.clock.run_for(2500)
            rest = page.evaluate(HELD, [*end, *spot])
            # does it still ask for frames?
            page.evaluate("(window.asked = 0, window.ask ??= window.requestAnimationFrame, window.requestAnimationFrame = (f) => (/swing/.test(f) && asked++, ask(f)), 0)")
            page.clock.run_for(100)
            one['rest'] = rest['angle'] == 0 and rest['off'] < 1 and not page.evaluate('asked')
            page.mouse.up()
            page.clock.run_for(600)
            page.wait_for_function("!game.board.cardEls.some((el) => el.getAnimations().length)")
        lean = {name: round(one['angle'], 1) for name, one in lies.items()}
        where = f'{size[0]}x{size[1]}'
        check(4 < lean['right'] < 14 and -14 < lean['left'] < -4 and .5 < lean['slowly'] < lean['right'] / 2
              and -6 < lean['down, held at its left'] < -1 and abs(lean['down, held in the middle']) < .2,
              f'{where}: a card leans away from where it goes, and more when it goes faster: {lean}')
        check(all(one['off'] < 1 for one in lies.values()), f"{where}: the finger stays at the same spot of it (off by {max(one['off'] for one in lies.values()):.2f} px at most)")
        check(all(one['rest'] and (one['later'] != one['angle'] or 'middle' in name) for name, one in lies.items()),
              f'{where}: it swings out, hangs straight, and then nothing is left to do')
        check(not page.evaluate("[...document.querySelectorAll('.card')].filter((el) => el.style.transform.includes('rotate') || el.classList.contains('dragged')).length"),
              f"{where}: and it lies straight when it's back")
        done(page)
    page = open_game(settings={'reduceMotion': True})
    x, y, *_ = page.evaluate(FOURTH)
    page.mouse.move(x + 20, y + 20)
    page.mouse.down()
    page.mouse.move(x + 110, y + 60, steps=6)
    check(page.evaluate("new DOMMatrix(document.querySelector('.card.dragged').style.transform).b") == 0, 'with less motion it stays straight')
    page.mouse.up()
    done(page)


def reading():
    """Every text of the menu, the pop-ups, the picker and Help, in every theme's colours."""
    # (with some numbers for Global Stats)
    counts = {'started': {'3': 9, 'golf': 2}, 'won': {'3': 4}, 'left': {'3': 3}, 'theme': {'shuffle': 5, 'reef': 3}}
    page = open_page(settings={'reduceMotion': True}, url=URL + '-global', before=lambda p: p.route('**/api/', lambda route: route.fulfill(json={'all': counts})))
    # (what these two themes are for: a colour there is a mistake, and so is any light but red)
    for t, what, wrong in (('mono', 'no colours', lambda c: max(c) - min(c) > 4), ('night-red', 'no light but red', lambda c: max(c[1:]) > c[0] * 0.6 + 6)):
        page.evaluate('id => game.pickTheme(id)', t)
        page.wait_for_timeout(700)
        dots = sum(n for n, c in Image.open(io.BytesIO(page.screenshot())).convert('RGB').getcolors(1 << 24) if wrong(c))
        check(not dots, f'the menu has {what} in {t} ({dots} dots)')
    for what in ('games', 'help', 'stats', 'options', 'calendar'):  # (some of them are only filled when they're opened)
        page.click(f'#btn-{what}')
        if what == 'stats':
            page.click('#btn-global')
            page.wait_for_selector('#global-body ol')
            page.click('#dlg-global [data-close]')
        page.click(f'#dlg-{what} [data-close]')
    page.mouse.move(2, 2)  # (off the buttons, which have another colour under the mouse)
    # (all of them open at once, and the menu's buttons too, which a phone leaves out while a sheet is open:
    # Safari's engine doesn't keep up the colours of what isn't shown)
    page.evaluate("document.querySelectorAll('dialog').forEach((d) => d.showModal())")
    page.add_style_tag(content='.choices { display: grid !important }')
    bad, banners = {}, {}
    for t in page.evaluate('game.THEMES.map(t => t.id)'):
        page.evaluate('id => game.pickTheme(id)', t)
        faint = page.evaluate(FAINT)
        if faint:
            bad[t] = faint
        banners.setdefault(page.evaluate("(({ backgroundImage, backgroundColor }) => `${backgroundImage} ${backgroundColor}`)(getComputedStyle(document.getElementById('banner')))"), []).append(t)
    check(not bad, f"every text can be told from what's behind it, in every theme {bad or ''}")
    blue = {solid: next((banners.pop(look) for look in list(banners) if f'rgba(79, 126, 251, {solid})' in look), []) for solid in ('0.85', '0.7')}
    check(sorted(banners.values()) == sorted([t] for t in OWN_BANNERS), f"the banner is Lettersphere's blue in {sum(map(len, blue.values()))} themes, and has a colour of its own in {', '.join(OWN_BANNERS)} {banners}")
    listed = re.findall(r"data-theme='([\w-]+)'", re.search(r'([^{}]*)\{\s*--solid: 70%', (ROOT / 'css' / 'game.css').read_text(encoding='utf8'))[1])
    check(sorted(listed) == sorted(blue['0.7']), f"more of the scene shows through it in {len(blue['0.7'])} of them, and the list of those in game.css names only themes that there are {set(listed) ^ set(blue['0.7']) or ''}")
    done(page)


def themes():
    """Every theme's scene, on the table, and the glow of a hint. Then its win, with what's painted small for a phone's memory."""
    # (as sharp as a phone: on a computer's ordinary screen themes/js/slim.js does nothing)
    page = open_game(device_scale_factor=2.625)
    page.keyboard.press('d')
    empty, dark, hidden = [], [], []
    for t in page.evaluate('game.THEMES.map(t => t.id)'):
        page.evaluate('id => game.pickTheme(id)', t)
        page.wait_for_timeout(700 if t not in ('castle', 'treasure') else 4000)
        if t not in ('contrast', 'mono', 'color-safe') and not comes(page, "document.getElementById('bg').children.length > 0", 5000):
            empty.append(t)
        # a card and an empty place that glow
        shadows = page.evaluate('''() => { const { board, Game } = game; board.showHint([board.cardEls[Game.S.tab[3].at(-1)]]); board.slotEls.f0.classList.add('pointed');
          return [...document.querySelectorAll('.pointed')].map((el) => getComputedStyle(el, '::after').boxShadow); }''')
        if len(shadows) != 2 or 'none' in shadows:
            dark.append(t)
        if options.pictures:
            page.screenshot(path=options.pictures / f'{t}.png')
        page.evaluate('game.board.endHint()')
        # (slim.js hides a drawing until it has painted it. The win itself begins a moment later)
        page.evaluate('game.page.cheer()')
        page.wait_for_timeout(300)
        if not comes(page, "![...document.querySelectorAll('#bg svg')].some((svg) => svg.style.visibility === 'hidden')", 4000):
            hidden.append(t)
    check(not hidden, f'nothing stays hidden in a win {hidden or ""}')
    check(not dark, f'a hint glows in every theme {dark or ""}')
    check(not empty, f'every theme shows its scene {empty or ""}')
    done(page)


PARTS = [animations, menu, languages, deals, shuffle, decks, leaving, winning, loading, favorites, backup, calendar, app, store, unlock, desktop, sway, reading, sizes, windows, play, themes]

args = argparse.ArgumentParser(description='Plays the game in a browser. TOOLS.md says more.')
args.add_argument('parts', nargs='*', metavar='part', help=', '.join(p.__name__ for p in PARTS) + ' (all of them, without any)')
args.add_argument('--browser', default='chromium', choices=['chromium', 'firefox', 'webkit'])
args.add_argument('--pictures', type=pathlib.Path, metavar='DIR', help='also save pictures here')
args.add_argument('--languages', help='only in these, for what is tried in all of them: their tags, with commas between')
args.add_argument('--sizes', help='only at these, for what is tried at all of them, as in 256x560,740x360')
options = args.parse_args()
LANGUAGES = options.languages.split(',') if options.languages else LANGUAGES
SIZES = [tuple(map(int, size.split('x'))) for size in options.sizes.split(',')] if options.sizes else SIZES
unknown = [n for n in options.parts if n not in [p.__name__ for p in PARTS]]
if unknown:
    args.error(f"no part called {', '.join(unknown)}")
if options.pictures:
    options.pictures.mkdir(parents=True, exist_ok=True)

with sync_playwright() as playwright:
    browser = getattr(playwright, options.browser).launch()
    for part in PARTS:
        if options.parts and part.__name__ not in options.parts:
            continue
        print(f'\n{part.__name__}: {part.__doc__}', flush=True)
        try:
            part()
        except Exception as e:
            check(False, f"{part.__name__} couldn't go on: {str(e).splitlines()[0]}")
    browser.close()

print(f'\n{len(problems)} problems:\n  ' + '\n  '.join(problems) if problems else '\nAll good.')
sys.exit(bool(problems))
