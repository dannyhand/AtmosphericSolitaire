"""Plays the games in js/games/ in a browser, on the page for trying them (games.html), with real taps and drags.

  python3 tests/play-games.py                    everything (about ten minutes)
  python3 tests/play-games.py pairs keeping      only these parts (their names are at the end of this file)
  python3 tests/play-games.py --games golf       only these games, in the parts that go through all of them
  python3 tests/play-games.py --browser webkit   in Safari's engine instead of Chrome's (or firefox)
  python3 tests/play-games.py --pictures DIR     also saves pictures: every game, at every size

What tests/play.py is for the real game. Needs the same: pip install playwright && playwright install
"""
import argparse, functools, http.server, json, pathlib, random, re, sys, threading
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
problems = []

# The sizes everything is checked at, in CSS pixels (the same as in tests/play.py)
MAIN = (412, 883)
SIZES = [(256, 560), (280, 653), (390, 844), MAIN, (740, 360), (768, 1024), (820, 1180), (1024, 768), (1280, 800), (1920, 1080)]


class Quiet(http.server.SimpleHTTPRequestHandler):
    """Serves the game's files, without printing each request."""

    def log_message(self, *a):
        """Say nothing."""


server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT)))
threading.Thread(target=server.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{server.server_port}/games.html#test'


def check(ok, what):
    """Print whether something is as it should be, and remember it if it isn't."""
    print(('ok   ' if ok else 'FAIL ') + what, flush=True)
    if not ok:
        problems.append(what)


# ---------------- opening the page ----------------
def open_page(size=MAIN, settings=None, saved=None, **context):
    """The page with the games to choose from. saved: more to have in localStorage, like {'game.golf': ...}."""
    ctx = browser.new_context(viewport={'width': size[0], 'height': size[1]}, **context)
    kept = {'settings': {'sound': False, 'theme': 'seaside', 'reduceMotion': True, **(settings or {})}, **(saved or {})}
    ctx.add_init_script(
        'if (!sessionStorage.seeded) { sessionStorage.seeded = 1; for (const [k, v] of Object.entries(%s)) localStorage.setItem(`atmospheric.${k}`, JSON.stringify(v)); }'
        % json.dumps(kept))
    page = ctx.new_page()
    page.errors = []
    page.on('pageerror', lambda e: page.errors.append(str(e)))
    page.on('console', lambda m: m.type == 'error' and page.errors.append(m.text))
    page.goto(URL)
    page.wait_for_function('window.game')
    return page


def done(page):
    """The end of a page: nothing may have gone wrong on it."""
    check(not page.errors, f'no errors {page.errors or ""}')
    page.context.close()


READY = "game.Game.S && !game.dealing() && !game.board.isClear()"


def deal(page, game, option=None):
    """Choose a game with the picker, and go to the table with it."""
    if page.is_visible('#btn-menu'):
        page.click('#btn-menu')
    page.click(f'[data-pick={game}]')
    if option:
        page.evaluate('(o) => game.Game.chooseOption(o)', option)
    page.click('.game-buttons .main')
    page.wait_for_function(READY, timeout=60000)


def state(page):
    """The game (see js/games/kit.js)."""
    return page.evaluate('game.Game.S')


def cards(page):
    """Where every card is."""
    s = state(page)
    return [s[pile] for pile in ('stock', 'waste', 'found', 'tab', 'cell')]


def shoot(page, name):
    """Save a picture, if they're asked for."""
    if options.pictures:
        page.wait_for_timeout(300)
        page.screenshot(path=options.pictures / f'{name}.png')


# What must be true of a game on the screen: every card is there once, where the game says, showing the right side,
# on the screen, clear of the bar, and with none but the cards on it in front of it
CHECK = """async () => {
  const { S, R } = game.Game, { positions, U, cardEls, board, layout } = game.board, bad = [];
  const { arrange } = await import(new URL('js/games/arrange.js', location.href));
  const inPlay = [S.stock, S.waste, ...S.found, ...S.tab, ...S.cell].flat();
  if (new Set(inPlay).size !== S.deck.length || inPlay.length !== S.deck.length) bad.push('cards lost or doubled');
  if (document.querySelectorAll('#board .card').length !== S.deck.length) bad.push('too many or too few cards on the table');
  const r = board.getBoundingClientRect(), bar = document.getElementById('bar').getBoundingClientRect();
  for (const { c, x, y, z, up } of arrange(R, S, layout())) {
    const el = cardEls[c], at = el.getBoundingClientRect(), mid = [at.x + at.width / 2, at.y + at.height / 2];
    const want = [r.left + (x + 22) * U, r.top + (y + 32) * U];
    if (Math.hypot(mid[0] - want[0], mid[1] - want[1]) > 1.5) bad.push(`card ${c} isn't where it should be`);
    if (el.face.classList.contains('back') === up) bad.push(`card ${c} shows its other side`);
    if (+el.style.zIndex % 400 !== z) bad.push(`card ${c} is too high or too low`);
    if (at.left < -4 || at.right > innerWidth + 4) bad.push(`card ${c} is off the side`);
    if (at.top < -4 || at.bottom > bar.top + 1) bad.push(`card ${c} is off the end`);
  }
  if (document.querySelector('.dragged')) bad.push('a card is still held');
  return [...new Set(bad)].slice(0, 4);
}"""


def wrong(page):
    """What's wrong on the table, once everything on it has come to rest: nothing, if all is well."""
    page.wait_for_function('game.Game.S.won || !game.Game.busy()')
    for _ in range(100):  # (the cards may still be on their way, for longer on a slow machine)
        bad = page.evaluate(CHECK)
        if not bad:
            break
        page.wait_for_timeout(50)
    return bad


# Where there's something to tap or to drop on: the cards that show, the empty places and the deck
SPOTS = """() => {
  const { board, positions, U, layout } = game.board, { S, R } = game.Game, r = board.getBoundingClientRect(), g = layout();
  const spot = (p, dx = 12, dy = 6) => [r.left + (p.x + dx) * U, r.top + (p.y + dy) * U];
  const top = (pile) => pile[pile.length - 1];
  const show = [...S.tab.flatMap((t, i) => t.slice(R.hidden?.(S, i) ?? S.down[i])), top(S.waste), ...S.found.map(top), ...S.cell.map(top)].filter((c) => c !== undefined);
  return { cards: show.map((c) => spot(positions[c])),
    piles: [...S.tab.map((t, i) => (t.length ? positions[top(t)] : g.tab[i])), ...(g.found ?? []), ...(g.cell ?? []), ...(S.waste.length ? [positions[top(S.waste)]] : [])].map((p) => spot(p)),
    deck: g.stock && spot(positions[top(S.stock)] ?? g.stock, 20, 30) };
}"""


# A move that the rules allow, as something to do with a finger, by the number `n` (0 to 1): { from, to, want }. `to` is
# missing for a tap. want: where every card should be after it.
WISE = """async ([n, tap]) => {
  const { after } = await import(new URL('js/games/solver.js', location.href)), { S, R } = game.Game, { board, positions, U, layout } = game.board, r = board.getBoundingClientRect(), g = layout();
  const spot = (p) => [r.left + (p.x + 12) * U, r.top + (p.y + 6) * U], top = (pile) => pile[pile.length - 1];
  const place = ({ pile, i }) => (pile === 'waste' ? positions[top(S.waste)] : S[pile][i].length ? positions[top(S[pile][i])] : g[pile][i]);
  let all = R.moves(S).filter((m) => !m.draw);
  // (a tap makes the move that the game chooses, and none when it asks which)
  if (tap) all = all.filter(({ src }) => !(R.choices?.(S, src).length > 1)).map(({ src }) => ({ src, dst: R.autoTarget(S, src) }));
  if (!all.length) return null;
  const m = all[Math.floor(n * all.length)], T = after(R, S, m), card = R.cardsAt(S, m.src)[0];
  return { from: spot(positions[card]), to: tap ? null : spot(place(m.dst)), want: [T.stock, T.waste, T.found, T.tab, T.cell], what: JSON.stringify(m) };
}"""


# ---------------- the parts ----------------
def play():
    """Taps, drags, undos and reloads in every game at every size, checked after each one against the rules."""
    for i, size in enumerate(SIZES):
        page = open_page(size, {'leftHanded': i % 2 == 1})
        count = 0
        for n, game in enumerate(GAMES):
            rnd = random.Random(i * 100 + n)
            deal(page, game, rnd.choice([1, 2, 4]) if game == 'spider' else None)
            bad = wrong(page)

            def drag(a, b):
                """Carry a card from one point of the screen to another."""
                page.mouse.move(*a)
                page.mouse.down()
                page.mouse.move(b[0], b[1], steps=3)
                page.mouse.up()

            for _ in range(45):
                before, spots, what = state(page), page.evaluate(SPOTS), rnd.random()
                wise = page.evaluate(WISE, [rnd.random(), what < .25]) if what < .5 else None
                if wise:
                    drag(wise['from'], wise['to']) if wise['to'] else page.mouse.click(*wise['from'])
                    if cards(page) != wise['want']:
                        bad.append(f"{wise['what']} by a {'drag' if wise['to'] else 'tap'} didn't do what it should")
                elif what < .65 and spots['deck']:
                    page.mouse.click(*spots['deck'])
                elif what < .75 and spots['cards']:
                    page.mouse.click(*rnd.choice(spots['cards']))
                elif what < .87 and spots['cards']:
                    drag(rnd.choice(spots['cards']), [v + 4 for v in rnd.choice(spots['piles'])])
                elif what < .97:
                    page.keyboard.press('z')
                else:
                    was = cards(page)
                    page.reload()
                    page.wait_for_function('window.game')
                    page.click('.game-buttons .main')
                    page.wait_for_function(READY)
                    if cards(page) != was:
                        bad.append('a reload changed the game')
                bad += wrong(page)
                now = state(page)
                count += now['moves'] != before['moves']
                if bad or now['won']:
                    break
            shoot(page, f'{game}-{size[0]}x{size[1]}')
            page.evaluate("document.querySelectorAll('dialog[open]').forEach((d) => d.close())")
            if bad:
                check(False, f'{size[0]}x{size[1]} {game}: {bad}')
        check(not page.errors, f'{size[0]}x{size[1]}: {len(GAMES)} games, {count} moves by taps and drags, with undos and reloads {page.errors or ""}')
        page.context.close()


def solving():
    """Every game played to its end by the solver's moves, made on the table: they win, are counted, and the next is dealt."""
    for kind in KINDS:
        game, _, option = kind.partition(':')
        page = open_page(settings={'suits': int(option or 1)})
        deal(page, game)
        won = page.evaluate('''async () => {
          const { solve } = await import(new URL('js/games/solver.js', location.href)), { Game } = game, wait = (ms) => new Promise((r) => setTimeout(r, ms));
          const path = solve(Game.R, Game.S, 60000);
          if (!path) return 'no way was found';
          for (const m of path) {
            // (a complete run that's leaving the table keeps the game busy for a moment)
            for (let k = 0; k < 400 && Game.busy(); k++) await wait(5);
            const n = Game.S.moves;
            m.draw ? Game.drawFromDeck() : Game.move(m.src, m.dst);
            if (Game.S.moves !== n + 1) return `${JSON.stringify(m)} wasn't made`;
            await wait(3);
          }
          await wait(30);
          if (!Game.S.won) { if (!Game.canFinish()) return "it isn't won, and it can't be finished"; document.getElementById('btn-finish').click(); }
          for (let n = 0; n < 200 && !Game.S.won; n++) await wait(50);
          return Game.S.won; }''')
        check(won is True, f'{kind}: the deal can be won {won if won is not True else ""}')
        if won is not True:
            page.context.close()
            continue
        page.wait_for_selector('#dlg-won[open]', timeout=10000)
        text, stats = page.inner_text('#won-note'), page.evaluate('game.Game.statsOf(game.Game.S)')
        check(stats['played'] == stats['won'] == stats['streak'] == 1 and '1 won of 1' in text, f'{kind}: and counts: {text}')
        page.click('#dlg-won [data-deal=new]')
        page.wait_for_function('!game.Game.S.won && ' + READY, timeout=60000)
        bad = wrong(page)
        check(not bad, f'{kind}: then the next one is dealt {bad or ""}')
        done(page)


def winning():
    """The win show, with cards from wherever they lie at the end."""
    for game in GAMES:
        page = open_page(settings={'reduceMotion': False})
        deal(page, game)
        # straight to the last move of a way to win (Klondike's solver is another one: there it's a king that's left)
        page.evaluate('''async () => { const { solve, after } = await import(new URL('js/games/solver.js', location.href)), { Game, board } = game, { R, S } = Game;
          let path = [{ src: { pile: 'tab', i: 0, j: 0 }, dst: { pile: 'found', i: 3 } }], T = S;
          if (R.jobs) Object.assign(S, { stock: [], tab: [[51], [], [], [], [], [], []], up: Array(52).fill(true), found: [0, 13, 26, 39].map((c) => Array.from({ length: c === 39 ? 12 : 13 }, (_, k) => c + k)) });
          else {
            path = solve(R, S, 60000);
            for (const m of path) T = after(R, T, m);
            for (const m of R.finishPlan?.(T) ?? []) { T = after(R, T, m); path.push(m); }
            T = S; for (const m of path.slice(0, -1)) T = after(R, T, m);
            for (const pile of ['tab', 'down', 'stock', 'waste', 'found', 'cell']) S[pile] = T[pile];
          }
          S.started = true;
          board.render(S, { instant: true });
          const last = path.at(-1); last.draw ? Game.drawFromDeck() : Game.move(last.src, last.dst); }''')
        page.wait_for_selector('#board.winning', timeout=8000)
        page.wait_for_timeout(3500)
        shown = page.evaluate("[...document.querySelectorAll('#board .card')].filter((el) => !el.classList.contains('rest')).length")
        shoot(page, f'{game}-win')
        page.wait_for_selector('#dlg-won[open]', timeout=20000)
        check(shown == 52, f'{game}: its win show, with {shown} cards')
        page.click('#dlg-won [data-deal=new]')
        page.wait_for_function('!game.Game.S.won && ' + READY, timeout=60000)
        bad = wrong(page)
        check(not bad and page.evaluate("!document.querySelector('.winning, .rest, .card > :nth-child(2)')"), f'{game}: and the next deal {bad or ""}')
        done(page)


def pairs():
    """Pyramid and Monte Carlo: picking the first card of a pair when it goes with more than one."""
    for game in ('pyramid', 'monte-carlo'):
        page = open_page()
        deal(page, game)
        # play on until there's a card with a choice (in another game when this one takes too long, as it may be stuck)
        c = page.evaluate("""async () => { const { Game } = game; for (let n = 1; n < 4000; n++) { const { S, R } = Game;
            const src = [...S.tab.keys()].map((i) => ({ pile: 'tab', i, j: 0 })).find((s) => R.choices(S, s).length > 1); if (src) return S.tab[src.i][0];
            const m = R.moves(S)[0]; if (!m || n % 60 === 0) await Game.newGame('new'); else m.draw ? Game.drawFromDeck() : Game.move(m.src, m.dst); await new Promise((r) => setTimeout(r, 5)); } }""")

        def tap(card):
            """Tap a card."""
            page.mouse.click(*page.evaluate("(c) => { const r = game.board.cardEls[c].getBoundingClientRect(); return [r.x + r.width * .25, r.y + r.height * .12]; }", card))

        def marked():
            """The picked card, and the ones it can go with."""
            return page.evaluate("['.picked', '.mate'].map((s) => [...document.querySelectorAll(s)].map((el) => +el.dataset.c))")

        moves = state(page)['moves']
        tap(c)
        picked, mates = marked()
        check(picked == [c] and len(mates) > 1 and state(page)['moves'] == moves, f'{game}: a card that goes with {len(mates)} others waits for a choice')
        tap(c)
        check(marked() == [[], []], f'{game}: tapped again, it is put down')
        tap(c)
        tap(mates[-1])
        page.wait_for_timeout(50)
        gone = state(page)['found'][0][-2:]
        check(sorted(gone) == sorted([c, mates[-1]]) and marked() == [[], []], f'{game}: and it goes with the one that is chosen')
        page.keyboard.press('z')
        check(state(page)['moves'] == moves and not wrong(page), f'{game}: undo brings both back')
        done(page)


def spider():
    """What's Spider's own: a deck that waits for full columns, and runs that leave the table, also when the player leaves."""
    page = open_page(settings={'reduceMotion': False})
    deal(page, 'spider')

    def nearly(more=''):
        """A run in the first column that needs only its ace, which is at the end of the second."""
        page.evaluate('''() => { const { S } = game.Game, of = (r) => S.deck.filter((c) => c %% 13 === r - 1);
          const run = Array.from({ length: 13 }, (_, k) => of(13 - k)[0]), rest = S.deck.filter((c) => !run.includes(c));
          S.found = [[], [], [], [], [], [], [], []]; S.stock = rest.splice(0, 50);
          S.tab = [[rest.pop(), ...run.slice(0, 12)], [rest.pop(), run[12]], ...[2, 3, 4, 5, 6, 7, 8, 9].map((i) => rest.splice(0, i === 9 ? 99 : 4))];
          S.down = S.tab.map((t, i) => (i === 0 ? 1 : t.length - 1)); %s
          game.board.render(S, { instant: true }); }''' % more)
        return page.evaluate("game.board.cardEls[game.Game.S.tab[1].at(-1)]?.getBoundingClientRect().toJSON()")

    ace = nearly()
    page.mouse.click(ace['x'] + 10, ace['y'] + 8)
    s = state(page)
    check([len(f) for f in s['found']][:2] == [13, 0] and s['score'] == 140, f"a tapped ace completes the run: 13 cards leave, and two hidden ones turn up ({s['score']} points)")
    page.wait_for_function("document.getElementById('say').textContent === '7 runs to go'")
    bad = wrong(page)
    check(not bad, f'they are where they belong afterwards {bad or ""}')
    page.keyboard.press('z')
    check(not wrong(page) and len(state(page)['tab'][0]) == 13, 'one undo brings the whole run back')

    ace = nearly()
    page.mouse.click(ace['x'] + 10, ace['y'] + 8)
    page.wait_for_timeout(120)
    page.click('#btn-menu')
    page.click('.game-buttons .main')
    bad = wrong(page)
    check(not bad and len(state(page)['found'][0]) == 13, f'leaving while a run is on its way: it is there when the player comes back {bad or ""}')

    nearly('S.tab[9] = [...S.tab[9], ...S.tab[1]]; S.tab[1] = []; S.down[1] = 0; S.down[9] = S.tab[9].length - 1;')
    was = cards(page)
    page.keyboard.press('d')
    check(cards(page) == was and page.wait_for_function("document.getElementById('say').textContent === 'Fill the empty columns first'"), 'the deck waits until no column is empty, and says so')
    nearly()
    page.keyboard.press('d')
    check(not wrong(page) and len(state(page)['stock']) == 40, 'and gives each of them a card')
    done(page)


def keeping():
    """Changing games: each keeps its place, its choices and its statistics; and the picker says so."""
    page = open_page()
    deal(page, 'golf')
    page.keyboard.press('d')
    golf = cards(page)
    deal(page, 'freecell')
    page.evaluate("(() => { const { Game } = game; const m = Game.R.moves(Game.S)[0]; Game.move(m.src, m.dst); })()")
    freecell = cards(page)
    page.click('#btn-menu')
    check(page.inner_text('.game-buttons .main') == 'Continue' and 'FreeCell: 0:0' in page.inner_text('#choice p'), 'the picker offers to go on with a game')
    page.click('[data-pick=golf]')
    check(page.inner_text('.game-buttons .main') == 'Continue', 'and with another one that was left')
    page.click('.game-buttons .main')
    page.wait_for_function(READY)
    check(cards(page) == golf and not wrong(page), 'which is just as it was')
    page.reload()
    page.wait_for_function('window.game')
    check(page.get_attribute('[data-pick=golf]', 'aria-pressed') == 'true', 'after a reload the same game is chosen')
    deal(page, 'freecell')
    check(cards(page) == freecell and not wrong(page), 'and the other one is still there too')
    page.click('#btn-menu')
    page.click('[data-pick=spider]')
    page.click('.game-options button:nth-child(3)')
    page.click('.game-buttons .main')
    page.wait_for_function(READY, timeout=60000)
    s = state(page)
    check(s['option'] == 4 and len({c % 52 for c in s['deck']}) == 52, 'four suits chosen, four suits dealt')
    page.click('#btn-menu')
    page.click('.game-options button:nth-child(1)')
    page.click('.game-buttons .main')
    page.wait_for_function(READY, timeout=60000)
    check(len({c % 52 for c in state(page)['deck']}) == 13, 'a deal not started yet is thrown away for one suit')
    page.click('#btn-new')
    page.click('#dlg-new [data-deal=daily]')
    page.wait_for_function('game.Game.S.daily && ' + READY, timeout=60000)
    daily = state(page)['deck']
    page.keyboard.press('d')
    page.wait_for_timeout(100)
    page.click('#btn-new')
    page.click('#dlg-new [data-deal=again]')
    page.wait_for_function('!game.Game.S.started && ' + READY)
    check(state(page)['deck'] == daily and state(page)['daily'], 'a Daily Deal, and the same one again')
    # a game of Klondike from before there were others
    kept = page.evaluate("""async () => { const R = await import(new URL('js/rules.js', location.href));
        const S = R.newState(R.newDeck(), 3); R.drawCards(S); return { ...S, started: true, moves: 1 }; }""")
    done(page)
    old = open_page(saved={'game': kept})
    old.click('.game-buttons .main')
    old.wait_for_function(READY)
    check(state(old)['tab'] == kept['tab'] and not wrong(old), 'a game of Klondike from before there were others goes on')
    done(old)


def hints():
    """Hints: a move that can be made, and a word when there's no way to win any more."""
    for game in GAMES:
        page = open_page()
        deal(page, game)
        page.click('#btn-hint')
        page.wait_for_selector('.flash', timeout=20000)
        check(True, f'{game}: a hint glows')
        done(page)
    page = open_page()
    deal(page, 'golf')
    # two cards left that nothing in the deck can reach
    page.evaluate("""() => { const { S } = game.Game, all = S.deck.slice().sort((a, b) => a - b), take = (c) => all.splice(all.indexOf(c), 1)[0];
      S.tab = [[take(0)], [take(13)], [], [], [], [], []]; S.stock = [take(5), take(18)]; S.waste = all; S.started = true; game.board.render(S, { instant: true }); game.Game.drawFromDeck(); }""")
    page.click('#btn-hint')
    page.wait_for_function("document.getElementById('say').textContent === 'This can’t be won any more'")
    check(page.locator('#btn-undo.flash').count() == 1, "a game that can't be won any more: the hint says so, and points at Undo")
    page.keyboard.press('d')
    page.wait_for_function("document.getElementById('say').textContent === 'No moves left'")
    check(True, 'and with no moves left, it says that by itself')
    done(page)


FITS = '''() => { const bad = [];
  for (const el of document.querySelectorAll('#pick :is(h1, button, section, p, h2)')) { const r = el.getBoundingClientRect(); if (!r.width) continue;
    if (r.left < 0 || r.right > innerWidth + 1 || r.top < 0 || r.bottom > innerHeight + 1) bad.push(`"${el.textContent.trim().slice(0, 14)}" is off the screen`);
    if (el.tagName === 'BUTTON' && el.scrollWidth > el.clientWidth + 1) bad.push(`"${el.textContent.trim()}" runs over`);
    if (el.tagName === 'BUTTON' && (r.height < 34 || r.width < 34)) bad.push(`"${el.textContent.trim()}" is too small`); }
  const parts = [...document.querySelectorAll('#pick > *')].map((el) => el.getBoundingClientRect());
  parts.forEach((a, i) => parts.slice(i + 1).forEach((b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1 && bad.push('two parts lie over each other')));
  return [...new Set(bad)]; }'''


def picker():
    """The picker, and every game's rules, at every size."""
    for size in SIZES:
        page = open_page(size)
        bad = []
        for game in GAMES:
            page.click(f'[data-pick={game}]')
            bad += [f'{game}: {b}' for b in page.evaluate(FITS)]
            page.click('.game-buttons button:first-child')
            r = page.evaluate("(() => { const d = document.getElementById('dlg-how'), r = d.getBoundingClientRect(); return [d.scrollWidth <= d.clientWidth + 1, r.top >= 0 && r.bottom <= innerHeight, d.querySelectorAll('li').length]; })()")
            if r[:2] != [True, True] or r[2] < 2:
                bad.append(f"{game}: its rules don't fit")
            page.click('#dlg-how [data-close]')
        shoot(page, f'picker-{size[0]}x{size[1]}')
        check(not bad and not page.errors, f'{size[0]}x{size[1]}: the picker and the rules fit {bad or ""} {page.errors or ""}')
        page.context.close()
    if options.browser != 'chromium':
        return  # (only there can a phone's notch be made up)
    for size, notch in (((390, 844), dict(top=47, bottom=34, left=0, right=0)), ((844, 390), dict(top=0, bottom=21, left=47, right=47))):
        page = open_page(size)
        page.context.new_cdp_session(page).send('Emulation.setSafeAreaInsetsOverride', {'insets': notch})
        bad = []
        for game in GAMES:
            deal(page, game)
            page.evaluate('game.board.sizeBoard()')
            bad += page.evaluate('''([game, notch]) => [...document.querySelectorAll('#board .card, #board .slot, #bar')].some((el) => { const r = el.getBoundingClientRect();
              return r.width && getComputedStyle(el).visibility !== 'hidden' && (r.top < notch.top - 2 || r.left < notch.left - 1 || r.right > innerWidth - notch.right + 1 || r.bottom > innerHeight - notch.bottom + 1); }) ? [game] : []''', [game, notch])
        check(not bad, f"{size[0]}x{size[1]}: clear of a phone's notch and its bottom edge {bad or ''}")
        done(page)


PARTS = [picker, play, pairs, spider, keeping, hints, solving, winning]
# every game in js/games/index.js, by its id
FOLDER = ROOT / 'js' / 'games'
ALL = [re.search(r"export const id = '([\w-]+)'", (FOLDER / file).read_text(encoding='utf8'))[1]
       for file in re.findall(r"import \* as \w+ from '\./([\w-]+\.js)'", (FOLDER / 'index.js').read_text(encoding='utf8'))]

args = argparse.ArgumentParser(description='Plays the games in js/games/ in a browser. TOOLS.md says more.')
args.add_argument('parts', nargs='*', metavar='part', help=', '.join(p.__name__ for p in PARTS) + ' (all of them, without any)')
args.add_argument('--games', default=','.join(ALL), help='only these, with commas between')
args.add_argument('--browser', default='chromium', choices=['chromium', 'firefox', 'webkit'])
args.add_argument('--pictures', type=pathlib.Path, metavar='DIR', help='also save pictures here')
options = args.parse_args()
unknown = [n for n in options.parts if n not in [p.__name__ for p in PARTS]]
if unknown:
    args.error(f"no part called {', '.join(unknown)}")
GAMES = options.games.split(',')
# (Klondike's solver is another one, which tests/play.py tries out)
KINDS = [k for g in GAMES if g != 'klondike' for k in (['spider:1', 'spider:2', 'spider:4'] if g == 'spider' else [g])]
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
