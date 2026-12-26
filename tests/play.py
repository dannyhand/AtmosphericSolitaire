"""Plays the game in a browser, with real taps and drags.

  python3 tests/play.py              everything (about two minutes)
  python3 tests/play.py --pictures DIR   also saves a picture of each theme

Needs Playwright and its Chromium: pip install playwright && playwright install chromium
"""
import functools, http.server, json, pathlib, random, sys, threading
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
PICTURES = pathlib.Path(sys.argv[sys.argv.index('--pictures') + 1]) if '--pictures' in sys.argv else None


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT)))
threading.Thread(target=server.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{server.server_port}/#test'
problems = []


def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok:
        problems.append(what)


def open_game(browser, size, settings=None, game=None, touch=False):
    ctx = browser.new_context(viewport={'width': size[0], 'height': size[1]}, has_touch=touch)
    saved = {'atmospheric.settings': {'sound': False, **(settings or {})}}
    if game:
        saved['atmospheric.game'] = game
    ctx.add_init_script(
        'if (!sessionStorage.seeded) { sessionStorage.seeded = 1; for (const [k, v] of Object.entries(%s)) localStorage.setItem(k, JSON.stringify(v)); }'
        % json.dumps(saved))
    page = ctx.new_page()
    page.errors = []
    page.on('pageerror', lambda e: page.errors.append(str(e)))
    page.on('console', lambda m: m.type == 'error' and page.errors.append(m.text))
    page.goto(URL)
    settled(page)
    return page


def settled(page):
    page.wait_for_function('window.game && game.Game.S && !game.dealing()')


def state(page):
    return page.evaluate('game.Game.S')


# what must be true of a game, and of where its cards are on the screen
CHECK = """() => {
  const { S } = game.Game, { positions, U, layout } = game.board, bad = [];
  const seen = [S.stock, S.waste, ...S.found, ...S.tab].flat();
  if (new Set(seen).size !== 52 || seen.length !== 52) bad.push('cards lost or doubled');
  const red = c => c < 26, rank = c => c % 13;
  S.found.forEach((f, i) => f.forEach((c, k) => c !== i * 13 + k && bad.push('foundation out of order')));
  for (const t of S.tab) t.forEach((c, k) => {
    if (k === t.length - 1 && !S.up[c]) bad.push('last card hidden');
    if (k && S.up[t[k - 1]] && !(S.up[c] && red(c) !== red(t[k - 1]) && rank(c) === rank(t[k - 1]) - 1)) bad.push('column out of order');
  });
  const r = game.board.board.getBoundingClientRect(), bar = document.getElementById('bar').getBoundingClientRect();
  for (const [c, p] of Object.entries(positions)) {
    if (r.left + p.x * U < -1 || r.left + (p.x + 44) * U > innerWidth + 1) bad.push('card off the side');
    if (r.top + (p.y + 64) * U > innerHeight + 1) bad.push('card off the bottom');
  }
  for (const t of S.tab) t.forEach(c => (positions[c].y + 64) * U > bar.top + 1 && bad.push('card under the bar'));
  return [...new Set(bad)];
}"""


def fuzz(browser, size, settings, actions, seed):
    rnd = random.Random(seed)
    page = open_game(browser, size, {'reduceMotion': True, **settings})
    bad, made = [], 0
    for n in range(actions):
        what = rnd.random()
        before = state(page)
        spots = page.evaluate("""() => { const { board, positions, U } = game.board, r = board.getBoundingClientRect(), g = game.board.layout(), { S } = game.Game;
          const mid = p => [r.left + (p.x + 22) * U, r.top + (p.y + 4) * U];
          return { cards: [...S.tab.flat().filter(c => S.up[c]), ...S.waste.slice(-1), ...S.found.map(f => f.at(-1)).filter(c => c != null)].map(c => mid(positions[c])),
            piles: [...g.found, ...S.tab.map((t, i) => t.length ? positions[t.at(-1)] : { x: g.tabX(i), y: g.tabY })].map(mid), stock: mid(g.stock) }; }""")
        if what < .3:
            page.mouse.click(*spots['stock'])
        elif what < .65 and spots['cards']:
            page.mouse.click(*rnd.choice(spots['cards']))
        elif what < .9 and spots['cards']:
            a, b = rnd.choice(spots['cards']), rnd.choice(spots['piles'])
            page.mouse.move(*a); page.mouse.down(); page.mouse.move(b[0] + 5, b[1] + 9, steps=3); page.mouse.up()
        elif what < .97:
            page.keyboard.press('z')
        else:
            page.reload(); settled(page)
            now = state(page)
            if [now['tab'], now['waste'], now['found']] != [before['tab'], before['waste'], before['found']]:
                bad.append('a reload changed the game')
        made += state(page)['moves'] != before['moves']
        bad += page.evaluate(CHECK)
        if bad or state(page)['won']:
            break
    check(not bad and not page.errors and made > actions / 5,
          f'{size[0]}x{size[1]} {settings}: {made} moves in {n + 1} taps, drags, undos and reloads {bad} {page.errors}')
    page.context.close()


def nearly_won():
    """Every card in the columns face up, the foundations empty."""
    tab = [[] for _ in range(7)]
    for r in range(12, -1, -1):
        for s, (even, odd) in enumerate([(0, 2), (2, 0), (1, 3), (3, 1)]):
            tab[s].append((even if r % 2 == 0 else odd) * 13 + r)
    return dict(stock=[], waste=[], found=[[], [], [], []], tab=tab, up=[True] * 52, fan=0, draw=3, daily=None,
                deck=list(range(52)), seed=1, moves=60, time=100, score=100, paid={}, started=True, won=False)


with sync_playwright() as p:
    browser = p.chromium.launch()

    # ---- the animations ----
    page = open_game(browser, (390, 760))
    first = state(page)
    tilts = lambda: page.evaluate("game.Game.S.waste.map(c => /rotate\\(([-.\\d]+)/.exec(game.board.cardEls[c].style.transform)?.[1])")
    page.mouse.click(*page.evaluate("(() => { const r = game.board.slotEls.stock.getBoundingClientRect(); return [r.x + 9, r.y + 9] })()"))
    turning = page.evaluate("game.Game.S.waste.map(c => game.board.cardEls[c].face.getAnimations().length)")
    page.wait_for_timeout(400)
    t = tilts()
    check(turning == [1, 1, 1], f'drawn cards turn over {turning}')
    check(len({*t}) == 3 and all(abs(float(x)) <= 4.5 for x in t), f'and lie loosely {t}')
    check(page.evaluate("game.Game.S.waste.every(c => game.board.cardEls[c].face.className === 'face')"), 'face up afterwards')
    page.keyboard.press('z')
    page.wait_for_timeout(400)
    s = state(page)
    check([s['stock'], s['tab']] == [first['stock'], first['tab']], 'undo puts them back')
    page.click('#btn-hint')
    page.wait_for_selector('.flash', timeout=20000)
    check(True, 'a hint glows')

    # ---- the pop-ups ----
    page.keyboard.press('n')
    page.click('#dlg-new [data-deal=again]')
    page.wait_for_timeout(100); settled(page)
    s = state(page)
    check(s['tab'] == first['tab'] and not s['started'], 'the same deal can be started again')
    page.click('#btn-new'); page.click('#dlg-new [data-deal=daily]')
    page.wait_for_function('game.Game.S.daily', timeout=60000)
    settled(page)
    check(True, 'the Daily Deal')
    page.click('#btn-new'); page.click('#dlg-new [data-deal=new]')
    page.wait_for_function('!game.Game.S.daily'); settled(page)
    page.click('#btn-options')
    page.select_option('#draw', '1')
    page.wait_for_function('game.Game.S.draw === 1'); settled(page)
    page.select_option('#theme', 'lagoon')
    page.click('#theme-next')
    check(page.evaluate("document.documentElement.dataset.theme") == 'stone', 'options: Draw 1 and the theme')
    page.click('#dlg-options [data-close]')
    page.reload(); settled(page)
    check(page.evaluate("[game.Settings.get('draw'), document.documentElement.dataset.theme]") == [1, 'stone'], 'are remembered')
    check(not page.errors, f'no errors {page.errors}')
    page.context.close()

    # ---- winning ----
    page = open_game(browser, (390, 760), game=nearly_won())
    page.click('#btn-finish')
    page.wait_for_selector('#board.winning', timeout=15000)
    page.wait_for_timeout(6000)
    if PICTURES:
        PICTURES.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=PICTURES / '_win.png')
    page.wait_for_selector('#dlg-won[open]', timeout=20000)
    if PICTURES:
        page.screenshot(path=PICTURES / '_won.png')
    check(state(page)['won'] and page.evaluate("game.Game.stats[3].won") == 1, 'finishes by itself, wins and counts it')
    page.click('#dlg-won [data-deal=new]')
    page.wait_for_timeout(200); settled(page); page.wait_for_timeout(500)
    check(page.evaluate("!document.querySelector('.winning, .flying') && game.Game.S.stock.length === 24") and not page.evaluate(CHECK) and not page.errors,
          f'and deals the next game {page.errors}')
    page.context.close()

    # ---- random play, at many sizes ----
    for i, (size, settings) in enumerate([((390, 760), {'draw': 1}), ((390, 760), {'draw': 3, 'leftHanded': True}),
                                          ((280, 653), {'draw': 1}), ((740, 360), {'draw': 3}), ((740, 360), {'draw': 1, 'leftHanded': True}),
                                          ((820, 1180), {'draw': 1}), ((1440, 900), {'draw': 3})]):
        fuzz(browser, size, settings, 150, i + 1)

    # ---- every theme ----
    page = open_game(browser, (390, 760))
    page.keyboard.press('d')
    empty = []
    for t in page.evaluate('game.THEMES.map(t => t.id)'):
        page.evaluate('id => game.pickTheme(id)', t)
        page.wait_for_timeout(700 if t not in ('castle', 'treasure') else 4000)
        if not page.evaluate("document.getElementById('bg').children.length") and t not in ('contrast', 'mono', 'color-safe'):
            empty.append(t)
        if PICTURES:
            page.screenshot(path=PICTURES / f'{t}.png')
    check(not empty and not page.errors, f'every theme shows its scene {empty} {page.errors}')
    browser.close()

print(f'\n{len(problems)} problems' if problems else '\nAll good.')
sys.exit(bool(problems))
