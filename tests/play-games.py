"""Plays the games in js/games/ in a browser, with real taps and drags, from choosing them in the picker to winning.

  python3 tests/play-games.py                    everything (about half an hour)
  python3 tests/play-games.py pairs keeping      only these parts (their names are at the end of this file)
  python3 tests/play-games.py --games golf       only these games, in the parts that go through all of them
  python3 tests/play-games.py --browser webkit   in Safari's engine instead of Chrome's (or firefox)
  python3 tests/play-games.py --pictures DIR     also saves pictures: every game, the picker and Help, at every size

tests/play.py tries the rest of the page, with Klondike. Needs the same: pip install playwright && playwright install
"""
import argparse, datetime, functools, http.server, itertools, json, math, pathlib, random, re, sys, threading, time, traceback
from playwright.sync_api import TimeoutError, sync_playwright
from fits import TOO_SMALL

ROOT = pathlib.Path(__file__).resolve().parent.parent
problems = []

# The sizes everything is checked at, in CSS pixels (the same as in tests/play.py)
MAIN = (412, 883)
SIZES = [(256, 560), (280, 653), (390, 844), MAIN, (740, 360), (768, 1024), (820, 1180), (1024, 768), (1280, 800), (1920, 1080)]
# The languages that the game has, by their tags
LANGUAGES = re.findall(r"'?([\w-]+)'?: '", re.search(r'LANGUAGES = \{(.*?)\}', (ROOT / 'js' / 'i18n.js').read_text(encoding='utf8'))[1])


class Quiet(http.server.SimpleHTTPRequestHandler):
    """Serves the game's files, without printing each request."""

    def log_message(self, *a):
        """Say nothing."""


server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT)))
threading.Thread(target=server.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{server.server_port}/index.html#test'


def check(ok, what):
    """Print whether something is as it should be, and remember it if it isn't."""
    print(('ok   ' if ok else 'FAIL ') + what, flush=True)
    if not ok:
        problems.append(what)


# ---------------- opening the page ----------------
def open_page(size=MAIN, settings=None, saved=None, before='', **context):
    """The game, on its menu. saved: more to have in localStorage, like {'game.golf': ...}. before: a script to run first."""
    ctx = browser.new_context(viewport={'width': size[0], 'height': size[1]}, **context)
    kept = {'settings': {'sound': False, 'theme': 'seaside', 'reduceMotion': True, **(settings or {})}, **(saved or {})}
    ctx.add_init_script(
        'if (!sessionStorage.seeded) { sessionStorage.seeded = 1; for (const [k, v] of Object.entries(%s)) localStorage.setItem(`atmospheric.${k}`, JSON.stringify(v)); }'
        % json.dumps(kept))
    ctx.add_init_script(before)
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


STILL = "!document.querySelector('.screen:not([hidden])').getAnimations().length && !document.body.classList.contains('turning')"
READY = f"window.game && game.Game.S && !game.dealing() && !game.board.isClear() && document.getElementById('menu').hidden && {STILL}"


def at_table(page):
    """Wait until the table shows and its cards are dealt."""
    page.wait_for_function(READY, timeout=60000)


def to_menu(page):
    """Go back to the menu, unless that's where we are."""
    if page.is_visible('#btn-menu'):
        page.click('#btn-menu')
    page.wait_for_function(f"document.getElementById('table').hidden && {STILL}")


def pick(page, game, option=None):
    """Choose a game in the picker, and something for it. The picker stays open."""
    if not page.is_visible('#dlg-games'):
        to_menu(page)
        page.click('#btn-games')
    place = f'[data-row={HEADS[game]}]'
    shown = page.get_attribute(f'{place} .game-pick', 'data-pick')
    if game == 'klondike' and shown != game:
        option = option or 3
    if option:
        page.click(f'{place} [data-kind="{option if game == "klondike" else f"{game}-{option}"}"]')
    else:
        # (when its place shows another one that shares it, by its button there)
        page.click(f'[data-pick={game}]' if shown == game else f'[data-kind={game}]')


def deal(page, game, option=None):
    """Choose a game in the picker, and go to the table with it."""
    pick(page, game, option)
    page.click('#games-play')
    at_table(page)


def tap(page, x, y):
    """Tap a card. (Not so soon after the last time that it would be the second half of a double tap.)"""
    ready(page, x, y)
    page.mouse.click(x, y)


def ready(page, x, y):
    """Before touching this spot: wait until that's a tap or a drag by itself, and not the second half of a double tap."""
    when, *spot = getattr(page, 'tapped', (0, 0, 0))
    if math.dist(spot, (x, y)) < 20:
        page.wait_for_timeout(max(0, 500 - (time.time() - when) * 1000))  # (300 would do, on a machine that isn't busy)
    page.tapped = (time.time(), x, y)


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


def get_to(page, want):
    """Do all the cards get to where they should be after a tap or a drag? (A browser may take a moment to pass it on.)"""
    for _ in range(40):
        if cards(page) == want:
            return True
        page.wait_for_timeout(25)
    return False


# Where there's something to tap or to drop on: the cards (also the hidden ones, which must stay), the empty places and the deck
SPOTS = """() => {
  const { board, positions, U, layout } = game.board, { S, R } = game.Game, r = board.getBoundingClientRect(), g = layout();
  // where to tap for a place on the board: this far from its upper left corner, in points
  const spot = (p, dx = 12, dy = 6) => [r.left + (p.x + dx) * U, r.top + (p.y + dy) * U];
  // the card on top of a pile
  const top = (pile) => pile[pile.length - 1];
  const all = [...S.tab.flat(), top(S.waste), ...S.found.map(top), ...S.cell.map(top)].filter((c) => c !== undefined);
  return { cards: all.map((c) => spot(positions[c])),
    piles: [...S.tab.map((t, i) => (t.length ? positions[top(t)] : g.tab[i])), ...(g.found ?? []), ...(g.cell ?? []), ...(S.waste.length ? [positions[top(S.waste)]] : [])].map((p) => spot(p)),
    deck: g.stock && spot(positions[top(S.stock)] ?? g.stock, 20, 30) };
}"""


# A spot near a card's corner, which shows also when others lie on it
CORNER = "(c) => { const r = game.board.cardEls[c].getBoundingClientRect(); return [r.x + r.width * .25, r.y + r.height * .12]; }"


# A move that the rules allow, as something to do with a finger, by the number `n` (0 to 1): { from, to, want }. `to` is
# missing for a tap. want: where every card should be after it.
WISE = """async ([n, tap]) => {
  const { after } = await import(new URL('js/games/solver.js', location.href)), { S, R } = game.Game, { board, positions, U, layout } = game.board, r = board.getBoundingClientRect(), g = layout();
  // where to tap for a place on the board
  const spot = (p) => [r.left + (p.x + 12) * U, r.top + (p.y + 6) * U];
  // the card on top of a pile
  const top = (pile) => pile[pile.length - 1];
  // where something that goes to this pile will lie, or what it will lie on
  const place = ({ pile, i }) => (pile === 'waste' ? positions[top(S.waste)] : S[pile][i].length ? positions[top(S[pile][i])] : g[pile][i]);
  let all = R.moves(S).filter((m) => !m.draw);
  // (a tap makes the move that the game chooses, and none when it asks which. If it has just asked, the pair would
  // lie on the pile the other way around: pairs() looks at that)
  if (tap && board.querySelector('.picked')) return null;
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
                ready(page, *a)
                page.mouse.move(*a)
                page.mouse.down()
                page.mouse.move(b[0], b[1], steps=3)
                page.mouse.up()

            for _ in range(30):
                before, spots, what = state(page), page.evaluate(SPOTS), rnd.random()
                wise = page.evaluate(WISE, [rnd.random(), what < .25]) if what < .5 else None
                if wise:
                    drag(wise['from'], wise['to']) if wise['to'] else tap(page, *wise['from'])
                    if not get_to(page, wise['want']):
                        got = 'nothing' if cards(page) == [before[pile] for pile in ('stock', 'waste', 'found', 'tab', 'cell')] else 'something else'
                        bad.append(f"{wise['what']} by a {'drag' if wise['to'] else 'tap'} did {got}")
                elif what < .65 and spots['deck']:
                    page.mouse.click(*spots['deck'])
                elif what < .75 and spots['cards']:
                    tap(page, *rnd.choice(spots['cards']))
                elif what < .87 and spots['cards']:
                    drag(rnd.choice(spots['cards']), [v + 4 for v in rnd.choice(spots['piles'])])
                elif what < .97:
                    page.keyboard.press('z')
                else:
                    was = cards(page)
                    page.reload()
                    at_table(page)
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
    """Every game played to its end by hints, made on the table: they win, are counted, and the next is dealt."""
    for kind in [k for k in ('klondike:1', 'klondike:3') if 'klondike' in GAMES] + KINDS:
        game, _, option = kind.partition(':')
        page = open_page(settings={'draw' if game == 'klondike' else 'suits': int(option or 1)})
        deal(page, game)
        won = page.evaluate('''async () => {
          const { hintFor } = await import(new URL('js/games/hints.js', location.href)), { Game } = game;
          // go on after so many ms
          const wait = (ms) => new Promise((r) => setTimeout(r, ms));
          while (!Game.S.won && !Game.canFinish()) {
            const { move, wins } = await hintFor(Game.R, Game.S), n = Game.S.moves;
            if (!wins) return `after ${n} moves, no way to win is known any more`;
            move.draw ? Game.drawFromDeck() : Game.move(move.src, move.dst);
            if (Game.S.moves !== n + 1) return `${JSON.stringify(move)} wasn't made`;
            // (a complete run that's leaving the table keeps the game busy for a moment)
            for (let k = 0; k < 400 && Game.busy() && !Game.S.won; k++) await wait(5);
            await wait(3);
          }
          if (!Game.S.won) document.getElementById('btn-finish').click();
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


# Is the game that's kept on the device won, and how many wins do the statistics have?
KEPT = """() => {
  const { R, S } = game.Game;
  // what the device keeps under a name
  const kept = (key) => JSON.parse(localStorage.getItem(`atmospheric.${key}`));
  return [kept(R.id === 'klondike' ? 'game' : `game.${R.id}`).won, kept('stats')[R.option ? (R.id === 'klondike' ? '' : `${R.id}-`) + S.option : R.id].won]; }"""


def finishing():
    """The Finish button, in the games that have one: the win counts with the last card, also when the page is closed right then."""
    hows = ('goes on', 'is closed', 'is left')
    for n, game in enumerate(g for g in GAMES if 'export const finishPlan' in rules(g) or re.search(r'finishPlan[^;]* from ', rules(g))):
        for how in hows if game in ('klondike', 'spider') else [hows[n % 3]]:  # (the others take turns, as each takes a while)
            page = open_page(settings={'reduceMotion': False})
            deal(page, game)
            # every column from king to ace, or in the games with runs the last of them in two parts
            page.evaluate("""() => { const { Game, board } = game, { R, S } = Game, of = R.ghosts === 'crown' ? S.found.length : 0, down = Array.from({ length: 13 }, (_, k) => 12 - k);
              // the runs that all of its cards make, and the columns of red and black in turns
              const runs = Array.from({ length: of }, (_, n) => { const c = R.pack(S.option).sort((a, b) => a - b).slice(n * 13); return down.map((r) => c[r]); });
              const columns = Array.from({ length: S.deck.length / 13 }, (_, n) => down.map((r) => Math.floor(n / 4) * 52 + [[0, 2], [1, 3], [2, 0], [3, 1]][n % 4][r % 2] * 13 + r));
              const tab = of ? [runs[of - 1].slice(0, 6), runs[of - 1].slice(6)] : columns;
              Object.assign(S, { stock: [], waste: [], cell: S.cell.map(() => []), down: S.down.map(() => 0), up: Array(52).fill(true), started: true, moves: 80, tab: S.tab.map((_, i) => tab[i] ?? []),
                found: S.found.map((_, i) => (i < of - 1 ? runs[i].slice().reverse() : [])) });
              if (S.base) S.base = 1;
              Game.statsOf(S).played = 1; board.render(S, { instant: true }); Game.arrive(); }""")
            page.click('#btn-finish')
            # as soon as every card is where it belongs
            won = page.evaluate("""async (how) => { const { R, S } = game.Game; while (!R.isWon(S)) await new Promise((r) => setTimeout(r, 1));
              if (how === 'is left') document.getElementById('btn-menu').click(); return S.won; }""", how)
            kept = page.evaluate(KEPT)
            if how == 'is closed':
                page.reload()
                at_table(page)
            elif how == 'is left':
                page.wait_for_function(f"document.getElementById('table').hidden && {STILL}")
                page.click('#btn-play')
                at_table(page)
            else:
                page.wait_for_selector('#dlg-won[open]', timeout=30000)
            now = state(page)
            fresh = how == 'goes on' or (not now['started'] and not now['won'])
            check(won and kept == [True, 1] and fresh, f"{game}: it finishes by itself, and the win counts when the game {how}")
            done(page)
    if 'spider' in GAMES:
        # the last two runs in two parts each: a move completes one, and Finish is pressed while it leaves
        page = open_page(settings={'reduceMotion': False})
        deal(page, 'spider')
        page.evaluate("""() => { const { Game, board } = game, { S } = Game, runs = Array.from({ length: 8 }, (_, n) => Array.from({ length: 13 }, (_, k) => n * 52 + 38 - k));
          Object.assign(S, { stock: [], waste: [], down: S.down.map(() => 0), started: true, found: S.found.map((_, i) => (i < 6 ? runs[i].slice().reverse() : [])),
            tab: S.tab.map((_, i) => [runs[6].slice(0, 6), runs[6].slice(6), runs[7].slice(0, 5), runs[7].slice(5)][i] ?? []) });
          board.render(S, { instant: true }); Game.arrive(); Game.move({ pile: 'tab', i: 1, j: 0 }, { pile: 'tab', i: 0 }); }""")
        page.wait_for_timeout(100)
        page.click('#btn-finish')
        page.wait_for_timeout(2500)
        check(state(page)['won'], 'spider: Finish works at once too while a run is still leaving')
        done(page)


def aiming():
    """Cards let go not quite where they belong: high up on a long column, or over the wrong foundation. And taps that slip."""
    # the 9 of clubs in the first column, the ace of clubs in the second, and a long third one that ends in the 10 of hearts, or of
    # clubs where that takes the 9
    put = """(suited) => { const { S, R } = game.Game, { board } = game, spider = R.id === 'spider', all = S.deck.slice().sort((a, b) => a - b);
      // a card, by its suit and rank (Spider has only spades here)
      const of = (suit, rank) => (spider ? 26 : suit * 13) + rank - 1;
      // take a card from those that are left
      const take = (c) => all.splice(all.indexOf(c), 1)[0];
      const nine = take(of(3, 9)), ace = take(of(3, 1) + (spider ? 52 : 0)), ten = take(of(suited ? 3 : 1, 10)), long = [];
      for (let n = 0; n < 9; n++) long.push(all.pop());
      const rest = S.tab.map((_, i) => (i === 0 ? [nine] : i === 1 ? [ace] : i === 2 ? [...long, ten] : all.splice(-3)));
      const stock = all.splice(0, { klondike: 24, spider: 50, 'double-klondike': 59, 'forty-thieves': 64 }[R.id] ?? 0);
      rest[3].push(...all);
      Object.assign(S, { tab: rest, down: S.down.map(() => 0), up: Array(52).fill(true), cell: S.cell.map(() => []), waste: [], found: S.found.map(() => []), stock, started: true });
      board.render(S, { instant: true }); return [nine, ace, ten]; }"""
    for game in [g for g in GAMES if g in ('klondike', 'double-klondike', 'spider', 'freecell', 'eight-off', 'yukon', 'russian', 'forty-thieves')]:
        page = open_page()
        deal(page, game)
        nine, ace, ten = page.evaluate(put, game in ('eight-off', 'russian', 'forty-thieves'))

        def carry(card, x, y):
            """Drag a card by its middle, so that it lies at x, y (in points) when it's let go."""
            a = page.evaluate("(c) => { const r = game.board.cardEls[c].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }", card)
            b = page.evaluate("([x, y]) => { const r = game.board.board.getBoundingClientRect(), { U } = game.board; return [r.left + (x + 22) * U, r.top + (y + 32) * U]; }", [x, y])
            page.mouse.move(*a)
            page.mouse.down()
            page.mouse.move(*b, steps=5)
            page.mouse.up()
            page.wait_for_timeout(50)

        start = page.evaluate('game.board.layout().tab[2]')
        carry(nine, start['x'] + 6, start['y'] - 10)
        high = state(page)['tab'][2][-2:] == [ten, nine]
        found = page.evaluate('game.board.layout().found')
        carry(ace, found[0]['x'] + 4, found[0]['y'] + 5)
        done_with = state(page)['found'][3] == [ace] if game != 'spider' else not any(state(page)['found'])
        # but a card that's let go beside everything goes back
        before = cards(page)
        carry(state(page)['tab'][3][-1], start['x'], page.evaluate('game.board.layout().bottom') - 70)
        check(high and done_with and cards(page) == before and not wrong(page), f"{game}: a column takes a card also at its upper end{'' if game == 'spider' else ', and the right foundation one that is let go over another'} {[high, done_with]}")
        done(page)


    # a finger that slips a little in a tap. (When it takes longer, the card was picked up and put down again)
    for game in [g for g in GAMES if g in ('klondike', 'freecell', 'monte-carlo')]:
        page = open_page(settings={'draw': 1})
        deal(page, game)
        page.evaluate("""async () => {
          const { Game } = game;
          // is there a card that goes somewhere when it's tapped?
          const taps = () => Game.S.tab.some((t, i) => t.length && Game.R.autoTarget(Game.S, { pile: 'tab', i, j: t.length - 1 }));
          while (!taps()) await Game.newGame('new'); }""")
        at_table(page)
        c = page.evaluate("(() => { const { S, R } = game.Game; return S.tab.find((t, i) => t.length && R.autoTarget(S, { pile: 'tab', i, j: t.length - 1 })).at(-1); })()")
        did = []
        for wait in (0, 650):
            before = cards(page)
            x, y = page.evaluate("(c) => { const r = game.board.cardEls[c].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }", c)
            ready(page, x, y)
            page.mouse.move(x, y)
            page.mouse.down()
            page.mouse.move(x + 7, y + 6, steps=2)
            page.wait_for_timeout(wait)
            page.mouse.up()
            page.wait_for_timeout(50)
            did.append(cards(page) != before or page.evaluate("!!document.querySelector('.picked')"))
            page.keyboard.press('z')
            page.evaluate("document.querySelector('.picked') && game.Game.leave()")
            did += wrong(page)
        check(did == [True, False], f'{game}: a tap counts when the finger slips a little, and a card that is put down again stays {did}')
        done(page)


def passing():
    """A tap on a card that's on its way: one that's only passing by isn't meant, but the one that lies there; one that's landing is."""
    page = open_page(settings={'reduceMotion': False})
    deal(page, 'klondike')
    # the 9 of clubs goes from the first column to the last one, over the 5 of spades, which could go on the 6 of hearts beside it.
    # And the deck has the ace of clubs next, with the king of spades already beside it
    five = page.evaluate("""() => { const { S } = game.Game, { board } = game, all = S.deck.slice().sort((a, b) => a - b);
      // take a card from those that are left, by its suit and rank
      const take = (suit, rank) => all.splice(all.indexOf(suit * 13 + rank - 1), 1)[0];
      S.tab = [[take(3, 9)], [take(0, 13)], [take(1, 6)], [take(2, 5)], [take(3, 13)], [take(1, 13)], [take(1, 10)]];
      const ace = take(3, 1), king = take(2, 13);
      Object.assign(S, { up: Array(52).fill(true), stock: [...all.splice(0, 20), ace], waste: [king], fan: 1, draw: 1, option: 1, found: [[], [], [], []], started: true }); S.tab[1].unshift(...all); board.render(S, { instant: true });
      return S.tab[3][0]; }""")
    # stop a card on its way at the first moment when it's this near to a spot (in widths of a card)
    halt = """([c, x, near]) => { const el = game.board.cardEls[c]; for (const a of el.getAnimations()) { a.pause(); for (let t = 0; t < 200; t += 4) { a.currentTime = t; const at = el.getBoundingClientRect(); if (Math.abs(at.x + at.width / 2 - x) < at.width * near) break; } } }"""
    x, y = page.evaluate("(c) => { const r = game.board.cardEls[c].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }", five)
    page.evaluate("game.Game.move({ pile: 'tab', i: 0, j: 0 }, { pile: 'tab', i: 6 })")
    page.evaluate(halt, [47, x, .4])
    over = page.evaluate("([x, y]) => +document.elementFromPoint(x, y).closest('.card').dataset.c", [x, y])
    tap(page, x, y)
    page.wait_for_timeout(50)
    tab = state(page)['tab']
    check(over == 47 and tab[2][-1] == five and tab[6][-1] == 47, f'a tap goes through a card that is only passing by {[over, tab[2][-1], tab[6][-1]]}')
    # the ace, just before it lies on the king
    page.evaluate("game.Game.drawFromDeck()")
    x, y = page.evaluate("(() => { const { board, positions, U } = game.board, r = board.getBoundingClientRect(), p = positions[39]; return [r.x + (p.x + 22) * U, r.y + (p.y + 32) * U]; })()")
    page.evaluate(halt, [39, x, .3])
    over = page.evaluate("([x, y]) => +document.elementFromPoint(x, y).closest('.card').dataset.c", [x, y])
    tap(page, x, y)
    page.wait_for_timeout(50)
    check(over == 39 and state(page)['found'][3] == [39], f'but one that is still landing there is the one that is meant {[over, state(page)["found"][3]]}')
    page.evaluate("document.getAnimations().forEach((a) => a.playState === 'paused' && a.play())")
    bad = wrong(page)
    check(not bad, f'and all of them get where they belong {bad or ""}')
    done(page)


def doubling():
    """A double tap, as other games want it, means one card: the one that shows below it stays. The deck takes every tap."""
    for game in [g for g in GAMES if g in ('klondike', 'spider', 'freecell', 'yukon', 'pyramid', 'monte-carlo')]:
        page = open_page(settings={'draw': 1, 'winnable': False})
        deal(page, game)
        # a card that a tap moves, and then the one below it could go too; or one with a choice, which a second tap would put down
        find = """async () => { const { Game } = game, { after } = await import(new URL('js/games/solver.js', location.href));
          // the last card of a column, as where a move begins
          const end = (S, i) => ({ pile: 'tab', i, j: S.tab[i].length - 1 });
          for (let n = 1; n < 6000; n++) { const { S, R } = Game;
            const i = S.tab.findIndex((t, i) => { const src = end(S, i); if (!t.length || !R.cardsAt(S, src).length) return false; if (R.choices) return R.choices(S, src).length > 1;
              const dst = R.autoTarget(S, src), T = dst && after(R, S, { src, dst }); return !!T?.tab[i].length && !!R.autoTarget(T, end(T, i)); });
            if (i >= 0) return S.tab[i].at(-1);
            const m = R.moves(S)[0]; if (!m || n % 60 === 0) await Game.newGame('new'); else m.draw ? Game.drawFromDeck() : Game.move(m.src, m.dst); await new Promise((r) => setTimeout(r, 5)); } }"""
        c = page.evaluate(find)
        bad = wrong(page)
        moves = state(page)['moves']
        x, y = page.evaluate(CORNER, c)
        ready(page, x, y)
        page.mouse.dblclick(x, y)
        page.wait_for_timeout(50)
        if game in ('pyramid', 'monte-carlo'):
            check(page.evaluate("+document.querySelector('.picked')?.dataset.c") == c and not bad, f'{game}: a card that is tapped twice at once is picked, and not put down again {bad or ""}')
        else:
            once = state(page)['moves'] == moves + 1
            bad += wrong(page)
            tap(page, x, y)
            page.wait_for_timeout(50)
            check(once and state(page)['moves'] == moves + 2 and not bad, f'{game}: a double tap moves one card, and another tap the next {[once, state(page)["moves"] - moves]} {bad or ""}')
        if game == 'freecell':
            # one beside the card, and right after it one that hits: that's no double tap
            c = page.evaluate(find)
            wrong(page)
            before = state(page)['moves']
            left, y = page.evaluate("(c) => { const r = game.board.cardEls[c].getBoundingClientRect(); return [r.x, r.bottom - 6]; }", c)
            ready(page, left, y)
            page.mouse.click(left - 1, y)
            page.mouse.click(left + 5, y)
            page.wait_for_timeout(50)
            check(state(page)['moves'] == before + 1, f"{game}: but a tap counts right after one that missed the card {state(page)['moves'] - before}")
        if game == 'klondike':
            page.evaluate("game.Game.newGame('new')")
            at_table(page)
            x, y = page.evaluate(SPOTS)['deck']
            for _ in range(5):
                page.mouse.click(x, y)
            page.wait_for_timeout(50)
            check(len(state(page)['waste']) == 5, f"{game}: but five quick taps on the deck draw five cards {len(state(page)['waste'])}")
        done(page)


def holding():
    """A card that's held while the table changes: a move taken back with another finger, a phone turned on its side, or another game."""
    # the last card that can be picked up
    find = """() => { const { S, R } = game.Game, { cardEls } = game.board, i = S.tab.findLastIndex((t, i) => t.length && R.cardsAt(S, { pile: 'tab', i, j: t.length - 1 }).length);
      const r = cardEls[S.tab[i].at(-1)].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height * .6]; }"""
    for game in [g for g in GAMES if g in ('klondike', 'golf', 'freecell', 'aces-up', 'spider', 'canfield', 'black-hole')]:
        page = open_page(settings={'reduceMotion': False})
        deal(page, game)
        before = cards(page)
        bad = []
        for how in ('held', 'dragged'):
            # a move, and then a card is held, wherever there is one that can be picked up
            page.evaluate("(() => { const { Game } = game, m = Game.R.moves(Game.S)[0]; m.draw ? Game.drawFromDeck() : Game.move(m.src, m.dst); })()")
            page.wait_for_function('!game.Game.busy()')
            page.wait_for_timeout(300)
            x, y = page.evaluate(find)
            page.mouse.move(x, y)
            page.mouse.down()
            if how == 'dragged':
                page.mouse.move(x - 60, y + 90, steps=4)
            page.keyboard.press('z')
            if how == 'dragged':
                page.mouse.move(x - 90, y + 40, steps=3)
            page.mouse.up()
            page.wait_for_timeout(50)
            if cards(page) != before:
                bad.append(f'{how}: letting go moved something')
            bad += [f'{how}: {b}' for b in wrong(page)]
        # and while the screen turns
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(x - 40, y + 60, steps=3)
        page.set_viewport_size({'width': MAIN[1], 'height': MAIN[0]})
        page.wait_for_timeout(200)
        page.mouse.up()
        page.wait_for_timeout(50)
        bad += [f'turned: {b}' for b in wrong(page)] + ([] if cards(page) == before else ['turned: letting go moved something'])
        check(not bad, f'{game}: a card that is held goes back when a move is taken back meanwhile {bad or ""}')
        # and while the player gets to the menu with another finger, where that game makes way for a new one
        x, y = page.evaluate(find)
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(x - 40, y + 60, steps=3)
        page.evaluate('history.back()')
        page.wait_for_function("!document.getElementById('menu').hidden")
        page.evaluate("game.Game.dealNext('new')")
        page.mouse.up()
        to_menu(page)
        page.click('#btn-play')
        at_table(page)
        bad = wrong(page)
        check(not bad and cards(page) != before, f'{game}: and one that is held while its game is thrown away leaves the next one alone {bad or ""}')
        done(page)


# look() goes along the way of every card that has just left, 10 ms at a time, however slow the machine is: `over` counts the
# cards that they pass over, and `under` says which ones they pass under. (Those that left together, as high as each other,
# may be on one pile.)
WATCH = """() => {
  const known = new WeakSet(), { board } = game.board;
  Object.assign(window, { over: 0, under: [],
    // (it's explained above. what: the move that sent them on their way)
    look: (what) => {
    const all = game.board.cardEls.filter(Boolean), going = new Map(), passed = new Set();
    for (const el of all) for (const way of el.getAnimations()) if (way.transitionProperty === 'transform' && !known.has(way)) known.add(way) && going.set(el, way);
    const others = all.filter((el) => !going.has(el)).map((el) => ({ el, at: el.getBoundingClientRect(), z: +el.style.zIndex }));
    for (const [el, way] of going) {
      const { delay, duration } = way.effect.getComputedTiming(), now = way.currentTime;
      for (let t = 0; t < duration; t += 10) {
        way.currentTime = delay + t;
        const at = el.getBoundingClientRect(), z = +el.style.zIndex;
        for (const o of others) if ((z < 400 || Math.floor(z / 400) !== Math.floor(o.z / 400)) && Math.min(at.right, o.at.right) - Math.max(at.left, o.at.left) > 4 && Math.min(at.bottom, o.at.bottom) - Math.max(at.top, o.at.top) > 4) passed.add(z > o.z ? o.el : `${what}: card ${el.dataset.c} goes under card ${o.el.dataset.c}`);
      }
      way.currentTime = now;
    }
    for (const it of passed) typeof it === 'string' ? under.push(it) : over++;
  } });
  board.addEventListener('pointerdown', (e) => (window.finger = e.pointerId));
  board.addEventListener('pointerup', () => look('let go'));
}"""
# The last card of every column, if it can be picked up, and the spot beside all the piles from where it passes the most
# others on its way back: a list of { from, to }, from left to right
FAR = """() => {
  const { S, R } = game.Game, { board, positions, U, layout } = game.board, r = board.getBoundingClientRect(), g = layout();
  // where a finger holds a card that lies here
  const spot = (p) => [r.left + (p.x + 22) * U, r.top + (p.y + 40) * U];
  // is there a card on both of these places at once, with at least this much of it?
  const meet = (a, b, by) => Math.abs(a.x - b.x) < 44 - by && Math.abs(a.y - b.y) < 64 - by;
  return S.tab.flatMap((t, i) => {
    let best = { passes: 0 };
    if (!t.length || !R.cardsAt(S, { pile: 'tab', i, j: t.length - 1 }).length) return [];
    const c = t.at(-1), from = positions[c], others = Object.keys(positions).filter((k) => +k !== c).map((k) => positions[k]);
    const all = [from, ...others, ...g.tab, ...(g.found ?? []), ...(g.cell ?? [])];
    for (let x = 0; x <= g.width - 44; x += 11)
      for (let y = g.tab[0].y; y <= g.bottom - 64; y += 16) {
        // (not right beside another one: some browsers know the mouse's place only in whole px)
        if (all.some((p) => meet(p, { x, y }, -4))) continue;
        const passes = others.filter((p) => [.2, .4, .6, .8].some((k) => meet(p, { x: x + (from.x - x) * k, y: y + (from.y - y) * k }, 8))).length;
        if (passes > best.passes) best = { passes, from: spot(from), to: spot({ x, y }) };
      }
    return best.passes ? [best] : [];
  }).sort((a, b) => a.from[0] - b.from[0]);
}"""


# Is there a card under one that it lies on, right after a new deal? (With less motion, when every card is in its place at once)
UNDER = """async () => {
  const { Game } = game, bad = [];
  // how high a card lies
  const high = (c) => +game.board.cardEls[c].style.zIndex;
  for (let n = 0; n < 12; n++) {
    await Game.newGame('new');
    for (const t of Game.S.tab) t.forEach((c, j) => j && high(c) < high(t[j - 1]) && bad.push(`card ${c} is under card ${t[j - 1]}`));
  }
  return bad.slice(0, 4);
}"""


def flying():
    """Cards on their way go over all the others: one that's let go where it can't stay, moved, drawn or taken back."""
    for game in GAMES:
        page = open_page(settings={'winnable': False})
        deal(page, game)
        bad = page.evaluate(UNDER)
        check(not bad, f'{game}: with less motion, every card of a new deal lies on the ones below it at once {bad or ""}')
        done(page)
    for n, game in enumerate(GAMES):
        rnd = random.Random(n)
        page = open_page(settings={'reduceMotion': False})
        deal(page, game)
        page.evaluate(WATCH)

        def carry(a, b):
            """Take a card from one point of the screen to another, and hold it there."""
            page.mouse.move(*a)
            page.mouse.down()
            page.mouse.move(*b, steps=4)

        def seen(back=False):
            """How many cards were passed over since the last time, and what was wrong with that, once all lie still again.
            back: has everything gone back to where it was before?"""
            page.wait_for_timeout(300)
            bad = wrong(page)
            try:
                page.wait_for_function('game.board.cardEls.every((el) => +el.style.zIndex < 400)', timeout=5000)
            except TimeoutError:
                bad.append('a card stays too high')
            over, under = page.evaluate('(() => { const all = [over, under]; over = 0; under = []; return all; })()')
            bad += under[:3]
            if back and not over:
                bad.append('it passed over nothing')
            if back and cards(page) != before:
                bad.append("it didn't go back")
            return over, bad

        # let go beside everything
        before, bad, times = cards(page), [], []
        far = page.evaluate(FAR)
        for one in far if len(far) <= 10 else rnd.sample(far, 7):
            carry(one['from'], one['to'])
            page.mouse.up()
            over, more = seen(back=True)
            times.append(over)
            bad += more
        check(times and not bad, f"{game}: a card that can't stay where it's let go goes back over the others: over {', '.join(map(str, times))} {bad or ''}")
        # let go nearly where it was, and when something else ends the drag
        far = far[0]
        x, y = far['from']
        carry((x, y), (x + 13, y))
        page.wait_for_timeout(550)  # (or it would be a tap)
        page.mouse.up()
        bad = seen()[1]
        carry((x, y), far['to'])
        page.evaluate("board.dispatchEvent(new PointerEvent('pointercancel', { pointerId: finger })); look('cut short')")
        page.mouse.up()
        bad += seen(back=True)[1]
        page.evaluate("(() => { const { Game } = game, m = Game.R.moves(Game.S)[0]; m.draw ? Game.drawFromDeck() : Game.move(m.src, m.dst); look('move'); })()")
        bad += seen()[1]
        far = page.evaluate(FAR)[0]
        carry(far['from'], far['to'])
        page.evaluate("game.Game.undo(); look('undo while another is held')")
        page.mouse.up()
        bad += seen(back=True)[1]
        check(not bad, f"{game}: and so does one that was hardly moved, or that's held when the drag is cut short {bad or ''}")
        # and whatever there is to do, often before the last one has landed
        for _ in range(24):
            page.evaluate("""([n, undo]) => { const { Game } = game, { S, R } = Game, all = R.moves(S), m = all[Math.floor(n * all.length)];
              if (Game.busy() || (!undo && !m)) return;
              undo ? Game.undo() : m.draw ? Game.drawFromDeck() : Game.move(m.src, m.dst); look(undo ? 'undo' : m.draw ? 'draw' : 'move'); }""", [rnd.random(), rnd.random() < .2])
            page.wait_for_timeout(rnd.choice([30, 80, 300]))
        if game == 'klondike':
            # the deck turned over, and the next cards drawn while that's still going on
            for _ in range(len(state(page)['stock']) + 2):
                page.evaluate("game.Game.drawFromDeck(); look('draw')")
        over, bad = seen()
        check(over and not bad, f'{game}: and so do cards that are moved, drawn and taken back, one right after the other: over {over} others {bad or ""}')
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
        check(page.evaluate(KEPT) == [True, 1], f'{game}: the win is kept as soon as the last move is made')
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

        def tap_on(card):
            """Tap a card."""
            tap(page, *page.evaluate(CORNER, card))

        def marked():
            """The picked card, and the ones it can go with."""
            return page.evaluate("['.picked', '.mate'].map((s) => [...document.querySelectorAll(s)].map((el) => +el.dataset.c))")

        moves = state(page)['moves']
        tap_on(c)
        picked, mates = marked()
        check(picked == [c] and len(mates) > 1 and state(page)['moves'] == moves, f'{game}: a card that goes with {len(mates)} others waits for a choice')
        tap_on(c)
        check(marked() == [[], []], f'{game}: tapped again, it is put down')
        tap_on(c)
        tap_on(mates[-1])
        page.wait_for_timeout(50)
        gone = state(page)['found'][0][-2:]
        check(sorted(gone) == sorted([c, mates[-1]]) and marked() == [[], []], f'{game}: and it goes with the one that is chosen')
        page.keyboard.press('z')
        check(state(page)['moves'] == moves and not wrong(page), f'{game}: undo brings both back')
        if game == 'pyramid':
            # the last pair there is, with a deck that goes round for ever: it says that nothing is left, but only once
            page.evaluate("""() => { const { S } = game.Game, all = S.deck.slice().sort((a, b) => a - b);
              // take a card from those that are left
              const take = (c) => all.splice(all.indexOf(c), 1)[0];
              const [a, b, c] = [4, 7, 17].map(take), deck = [take(8), take(21)];
              S.tab = S.tab.map((_, i) => (i === 0 ? [c] : i === 1 ? [a] : i === 2 ? [b] : [])); S.stock = deck; S.waste = []; S.found = [all]; game.board.render(S, { instant: true });
              window.heard = []; const say = document.getElementById('say'); new MutationObserver(() => heard.push(say.textContent)).observe(say, { childList: true }); }""")
            tap_on(4)
            for _ in range(5):
                page.keyboard.press('d')
            page.wait_for_function("!document.getElementById('say').getAnimations().length")
            check(page.evaluate('heard') == ['No moves left'] and len(state(page)['tab'][0]) == 1, f"{game}: when no pair is left, it says so once, while the deck still goes round {page.evaluate('heard')}")
        if game == 'monte-carlo':
            # with the deck used up, its place still closes the gaps, and shows that
            looks = """() => { const el = game.board.slotEls.stock; return [!!el.querySelector('svg'), el.classList.contains('spent')]; }"""
            page.evaluate("""() => { const { S } = game.Game, all = S.deck.slice().sort((a, b) => a - b); S.stock = []; S.found = [all.slice(5)];
              S.tab = S.tab.map((_, i) => (i > 2 && i < 8 ? [all[i - 3]] : [])); game.board.render(S, { instant: true }); }""")
            gaps = page.evaluate(looks)
            page.mouse.click(*page.evaluate(SPOTS)['deck'])
            page.wait_for_timeout(50)
            closed = [len(t) for t in state(page)['tab'][:6]]
            check(gaps == [True, False] and closed == [1, 1, 1, 1, 1, 0] and page.evaluate(looks) == [True, True] and not wrong(page), f'{game}: the empty deck closes the gaps too, and shows it for as long as there are any {gaps} {closed}')
        done(page)


def spider():
    """What's Spider's own: a deck that waits for full columns, and runs that leave the table, also when the player leaves."""
    page = open_page(settings={'reduceMotion': False})
    deal(page, 'spider')

    def nearly(more=''):
        """A run in the first column that needs only its ace, which is at the end of the second."""
        page.evaluate('''() => { const { S } = game.Game;
          // all the cards of a rank
          const of = (r) => S.deck.filter((c) => c %% 13 === r - 1);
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
    to_menu(page)
    page.click('#btn-play')
    at_table(page)
    bad = wrong(page)
    check(not bad and len(state(page)['found'][0]) == 13, f'leaving while a run is on its way: it is there when the player comes back {bad or ""}')

    # whatever the player does next doesn't have to wait until the run has left
    for what in ('undo', 'the deck', 'a card'):
        ace = nearly()
        was = cards(page)
        tap(page, ace['x'] + 10, ace['y'] + 8)
        page.wait_for_timeout(120)
        one = state(page)
        if what == 'a card':
            # one that a tap moves
            tap(page, *page.evaluate(CORNER, page.evaluate("(() => { const { S, R } = game.Game, ends = S.tab.map((t, i) => ({ pile: 'tab', i, j: t.length - 1 })); return S.tab[ends.find((src) => src.j >= 0 && R.autoTarget(S, src)).i].at(-1); })()")))
        else:
            page.keyboard.press({'undo': 'z', 'the deck': 'd'}[what])
        page.wait_for_timeout(50)
        two = state(page)
        came = {'undo': cards(page) == was, 'the deck': len(two['stock']) == 40, 'a card': two['tab'] != one['tab']}[what] and two['moves'] == one['moves'] + (-1 if what == 'undo' else 1)
        bad = wrong(page)
        check(len(one['found'][0]) == 13 and came and not bad, f'{what} works at once while a run is still leaving {bad or ""}')
    nearly('S.tab[9] = [...S.tab[9], ...S.tab[1]]; S.tab[1] = []; S.down[1] = 0; S.down[9] = S.tab[9].length - 1;')
    was = cards(page)
    page.keyboard.press('d')
    check(cards(page) == was and page.wait_for_function("document.getElementById('say').textContent === 'Fill the empty columns first'"), 'the deck waits until no column is empty, and says so')
    nearly()
    page.keyboard.press('d')
    check(not wrong(page) and len(state(page)['stock']) == 40, 'and gives each of them a card')
    done(page)


def canfield():
    """What's Canfield's own: foundations that begin with any rank, as their ghosts say, and a pile whose cards fill the columns."""
    page = open_page(settings={'reduceMotion': False})
    deal(page, 'canfield')
    # What the empty foundations show: the drawing of a rank, which must be the same as on the cards of that rank, or none
    ghosts = """() => { const { S } = game.Game, { cardEls, slotEls } = game.board, base = S.base ?? 1;
      // how a rank is drawn in the corner
      const rank = (el) => el.querySelector('g > path:not([class])')?.getAttribute('d');
      return S.found.flatMap((f, i) => (f.length ? [] : [rank(slotEls[`f${i}`]) === rank(cardEls[S.deck.find((c) => c % 13 === base - 1)].face)])); }"""
    ranks = set()
    bad = []
    for _ in range(6):
        ranks.add(state(page)['base'])
        if state(page)['base'] > 1 and page.evaluate(ghosts) != [True] * 3:
            bad.append(f"{state(page)['base']}: {page.evaluate(ghosts)}")
        page.evaluate("game.Game.newGame('new')")
        at_table(page)
    check(len(ranks) > 1 and not bad, f'the ghosts show the rank that the foundations begin with, in every deal {sorted(ranks)} {bad or ""}')
    # a 6 of hearts that goes on the 7 of clubs, so that its column gets the last card of the pile
    page.evaluate("""() => { const { S } = game.Game, all = S.deck.slice().sort((a, b) => a - b);
      // take a card from those that are left, by its suit and rank
      const take = (suit, rank) => all.splice(all.indexOf(suit * 13 + rank - 1), 1)[0];
      const first = take(0, 10);
      S.tab = [[take(1, 6)], [take(3, 7)], [take(2, 13)], [take(3, 1)], all.splice(0, 13)];
      Object.assign(S, { down: [0, 0, 0, 0, 12], found: [[first], [], [], []], base: 10, stock: all, waste: [], fan: 0, started: true }); game.board.render(S, { instant: true }); }""")
    was = cards(page)
    last, next = state(page)['tab'][4][-1], state(page)['tab'][4][-2]
    tap(page, *page.evaluate(CORNER, 18))
    bad = wrong(page)
    now = state(page)
    check(now['tab'][0] == [last] and now['tab'][1] == [45, 18] and now['tab'][4][-1] == next and now['down'][4] == 11 and not bad, f'an empty column gets the last card of the pile, and the next one turns up {bad or ""}')
    page.keyboard.press('z')
    check(cards(page) == was and not wrong(page), 'which one undo takes back')
    check(page.locator('.t-slot').count() == 4, 'only the columns have a place that shows when they are empty')
    deal(page, 'klondike')
    check(page.evaluate("[0, 1, 2, 3].every((i) => !game.board.slotEls[`f${i}`].querySelector('g > path:not([class])'))"), 'and Klondike has its aces again')
    done(page)


def hole():
    """What's Black Hole's own: the hole around its pile, in the theme's colours, whose light turns only when there's to be motion."""
    # how far the middle of the hole is from that of its pile (in px), and how many of its lights are turning
    look = """() => { const { slotEls, cardEls } = game.board, { S } = game.Game, middle = (r) => [r.x + r.width / 2, r.y + r.height / 2];
      const [a, b] = [slotEls.hole, cardEls[S.waste.at(-1)]].map((el) => middle(el.getBoundingClientRect()));
      return [Math.hypot(a[0] - b[0], a[1] - b[1]) < 1.5, slotEls.hole.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length]; }"""
    for still in (False, True):
        page = open_page(settings={'reduceMotion': still})
        deal(page, 'black-hole')
        first = page.evaluate(look)
        # the first card that can go there, with a tap
        page.evaluate("""async () => { while (!game.Game.R.moves(game.Game.S).length) await game.Game.newGame('new'); }""")
        at_table(page)
        c = page.evaluate("(() => { const { S, R } = game.Game, [{ src }] = R.moves(S); return S.tab[src.i].at(-1); })()")
        tap(page, *page.evaluate(CORNER, c))
        bad = wrong(page)
        s = state(page)
        check(first == [True, 0 if still else 1] and s['waste'] == [26, c] and s['score'] == 10 and page.evaluate(look) == first and not bad,
              f"a tapped card goes into the hole, {'which keeps still with less motion' if still else 'around which the light turns'} {first} {bad or ''}")
        deal(page, 'golf')
        check(page.evaluate("!document.querySelector('.hole-slot')"), 'and no other game has one')
        done(page)


def keeping():
    """Changing games: each keeps its place, its choices and its statistics; and the picker and the menu say so."""
    page = open_page()
    check(page.inner_text('#btn-games small') == 'Klondike' and page.inner_text('#btn-play small') == 'Draw 3', 'a new player starts with Klondike, Draw 3')
    deal(page, 'golf')
    page.keyboard.press('d')
    golf = cards(page)
    deal(page, 'freecell')
    page.evaluate("(() => { const { Game } = game; const m = Game.R.moves(Game.S)[0]; Game.move(m.src, m.dst); })()")
    freecell = cards(page)
    to_menu(page)
    check(page.inner_text('#btn-play b') == 'Continue' and page.inner_text('#btn-games small') == 'FreeCell', 'the menu offers to go on with a game, and says which')
    page.click('#btn-games')

    def said(game):
        """What the picker says about a game."""
        return page.inner_text(f'[data-pick={game}] small')

    check(said('freecell').startswith('In progress: 0:') and said('golf').startswith('In progress: 0:') and said('yukon') == 'Klondike without a deck', 'the picker says which ones are in progress')
    pick(page, 'golf')
    check(page.inner_text('#games-play b') == 'Continue' and page.get_attribute('[data-pick=golf]', 'aria-pressed') == 'true' and page.locator('[data-pick][aria-pressed=true]').count() == 1, 'and offers to go on with one that was left')
    page.click('#games-play')
    at_table(page)
    check(cards(page) == golf and not wrong(page), 'which is just as it was')
    page.reload()
    at_table(page)
    check(cards(page) == golf, 'also when the page is loaded again')
    page.keyboard.press('z')
    back = state(page)
    check(back['moves'] == 0 and len(back['waste']) == 1 and page.is_disabled('#btn-undo') and not wrong(page), 'and its moves can still be taken back')
    page.keyboard.press('d')
    deal(page, 'freecell')
    check(cards(page) == freecell and page.is_enabled('#btn-undo') and not wrong(page), 'and the other one is still there too')
    page.keyboard.press('z')
    check(state(page)['moves'] == 0 and not wrong(page), 'with its moves to take back')
    page.evaluate("(() => { const { Game } = game; const m = Game.R.moves(Game.S)[0]; Game.move(m.src, m.dst); })()")
    deal(page, 'spider', 4)
    s = state(page)
    check(s['option'] == 4 and len({c % 52 for c in s['deck']}) == 52, 'four suits chosen, four suits dealt')
    deal(page, 'spider', 1)
    check(len({c % 52 for c in state(page)['deck']}) == 13, 'a deal not started yet is thrown away for one suit')
    page.keyboard.press('d')
    pick(page, 'spider', 2)
    check(page.inner_text('#games-note') == 'From the next deal on: 2 suits' and said('spider').startswith('In progress: 1 suit, 0:'), 'a game that was started keeps its one suit, and the picker says so')
    # choosing something for another game chooses that one too
    page.click('[data-kind="1"]')
    check(page.evaluate('game.Game.R.id') == 'klondike' and page.is_hidden('#games-note') and page.inner_text('#games-play small') == 'Draw 1', 'Draw 1 chooses Klondike too')
    # a game that shares its place with another one
    page.click('[data-kind=double-klondike]')

    def place():
        """What Klondike's place says: its game, and which button is pressed."""
        return [page.inner_text('[data-row=klondike] b >> nth=0'), page.inner_text('[data-row=klondike] .game-options [aria-pressed=true]'), page.get_attribute('[data-row=klondike] .game-help', 'data-help')]

    double = ['Double Klondike', 'Double', 'double-klondike']
    first = place()
    deal(page, 'double-klondike')
    page.keyboard.press('d')
    was = cards(page)
    deal(page, 'freecell')
    pick(page, 'golf')
    second = place()
    check(first == second == double and said('double-klondike').startswith('In progress: 0:'), f'a game that shares a place has it until another one is chosen there {[first, second]}')
    page.reload()
    page.wait_for_function('window.game')
    if page.is_visible('#btn-menu'):
        to_menu(page)
    page.click('#btn-games')
    third = place()
    page.click('[data-pick=double-klondike]')
    page.click('#games-play')
    at_table(page)
    check(third == double and cards(page) == was and not wrong(page), 'also after loading the page again, with its cards as they were')
    pick(page, 'klondike', 1)
    check(place() == ['Klondike', 'Draw 1', 'klondike'] and said('klondike') == 'The classic', 'and then Klondike is there again, which was not started')
    page.keyboard.press('Escape')
    check(page.is_hidden('#dlg-games') and page.inner_text('#btn-games small') == 'Klondike', 'Escape closes the picker')
    page.click('#btn-daily')
    page.wait_for_function('game.Game.S?.daily && ' + READY, timeout=60000)
    check(state(page)['game'] == 'klondike' and state(page)['option'] == 1, "the menu's Daily Deal is the chosen game's")
    deal(page, 'spider')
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
    check(old.inner_text('#btn-play') == 'Continue\nDraw 3, 0:00', 'a game of Klondike from before there were others waits on the menu')
    old.click('#btn-play')
    at_table(old)
    check(state(old)['tab'] == kept['tab'] and not wrong(old), 'and goes on')
    done(old)
    old = open_page(settings={'game': 'golf'}, saved={'game': kept})
    old.click('#btn-games')
    check(old.inner_text('[data-pick=klondike] small') == 'In progress: Draw 3, 0:00', 'and the picker knows it while another one is chosen')
    done(old)
    # one that's damaged, or that another version of the game kept in another way
    old = open_page(saved={'game': {**kept, 'waste': None}, 'game.golf': {'tab': 'gone'}, 'shuffle': {'seen': 5}, 'daily': 'x', 'stats': [3]})
    old.click('#btn-games')
    golf = old.inner_text('[data-pick=golf] small')
    old.click('#games-play')
    at_table(old)
    check(not state(old)['started'] and 'In progress' not in golf and not wrong(old), 'one that is damaged makes way for a new deal, and does no harm')
    done(old)
    # the options change while deals of two games are waiting, and only one of them was started
    page = open_page(settings={'winnable': False})
    deal(page, 'yukon')
    deal(page, 'golf')
    page.keyboard.press('d')
    golf = cards(page)
    to_menu(page)
    page.click('#btn-options')
    page.click('[data-setting=winnable]')
    page.click('#dlg-options [data-close]')
    page.click('#btn-play')
    at_table(page)
    same = cards(page) == golf
    deal(page, 'yukon')
    check(same and state(page)['dealt'] == 'winnable', 'with Winnable deals only turned on, a deal of another game that was not started yet is swapped too, but not a game')
    done(page)


def statistics():
    """The statistics: those of the chosen game, with a column for each choice there is for it, at every size in every language."""
    played = {'played': 1088, 'won': 1000, 'streak': 120, 'bestStreak': 654, 'bestTime': 6000, 'bestMoves': 1088, 'bestScore': 10880}
    kept = {kind: played for kinds in SHARED.values() for kind, _ in kinds} | {'daily': {'2026-12-01-1': 5, '2026-12-01-spider-1': 5, '2026-12-02-spider-1': 5}}
    for language, size in itertools.product(LANGUAGES, SIZES):
        page = open_page(size, {'language': language}, saved={'stats': kept})
        name = f'{size[0]}x{size[1]}-{language}'
        bad = []
        for game in GAMES:
            pick(page, game)
            page.click('#dlg-games [data-close]')
            page.click('#btn-stats')
            shared = SHARED[HEADS[game]]
            head, *rows = page.evaluate("[...document.querySelectorAll('#stats tr')].map((tr) => [...tr.children].map((el) => el.textContent))")
            columns = [page.evaluate('(key) => game.tr(key)', key) for _, key in shared] if len(shared) > 1 else ['']
            if head != [page.evaluate('(key) => game.tr(key)', f'{HEADS[game]}.name'), *columns] or any(len(r) != len(head) for r in rows) or rows[0][1:] != ['1088'] * len(columns):
                bad.append(f'{game}: {head} {rows[0]}')
            if game in ('klondike', 'spider') and rows[-1][1] != {'klondike': '1', 'spider': '2'}[game]:
                bad.append(f'{game}: {rows[-1]}')
            if page.evaluate("[...document.querySelectorAll('#dlg-stats, #stats :is(th, td)')].some((el) => el.scrollWidth > el.clientWidth + 1)"):
                bad.append(f'{game}: something is cut off')
            shoot(page, f'statistics-{game}-{name}')
            page.click('#dlg-stats [data-close]')
        check(not bad and not page.errors, f'{name}: the statistics of every game {bad or ""} {page.errors or ""}')
        page.context.close()


# The next hint: what glows for it, whether it's from a way to win, what to do with a finger (a tap on `from`, when there's
# no `to`), and where every card should be then
HINT = """async () => {
  const { hintFor } = await import(new URL('js/games/hints.js', location.href)), { after } = await import(new URL('js/games/solver.js', location.href));
  const { S, R } = game.Game, { board, positions, U, layout, cardEls, slotEls } = game.board, r = board.getBoundingClientRect(), g = layout();
  // where to tap for a place on the board: this far from its upper left corner, in points
  const spot = (p, dx = 12, dy = 6) => [r.left + (p.x + dx) * U, r.top + (p.y + dy) * U];
  // the card on top of a pile
  const top = (pile) => pile[pile.length - 1];
  // where something that goes to this pile will lie, or what it will lie on
  const place = ({ pile, i }) => (pile === 'waste' ? positions[top(S.waste)] : S[pile][i].length ? positions[top(S[pile][i])] : g[pile][i]);
  const { move, wins } = await hintFor(R, S);
  if (!move) return { wins };
  const T = after(R, S, move), glow = move.draw ? [top(S.stock)] : R.cardsAt(S, move.src);
  // does all of it glow?
  const glows = () => glow.every((c) => (c === undefined ? slotEls.stock : cardEls[c]).classList.contains('pointed'));
  // (on a busy machine, it may take a moment)
  for (let n = 0; n < 40 && !glows(); n++) await new Promise((r) => setTimeout(r, 25));
  return { wins, glows: glows(), what: JSON.stringify(move),
    from: move.draw ? spot(positions[top(S.stock)] ?? g.stock, 20, 30) : spot(positions[glow[0]]), to: move.draw ? null : spot(place(move.dst)), want: [T.stock, T.waste, T.found, T.tab, T.cell] };
}"""
# Counts how often the solver is asked for a hint
ASKED = "window.asked = 0; { const post = Worker.prototype.postMessage; Worker.prototype.postMessage = function (m) { asked += m.job[0] === 'hint'; return post.call(this, m); }; }"
STUCK = 41  # the seed of a deal of Yukon in which hints come to an end
# Puts a deck on the table, by its seed, as if it had just been dealt
PUT = """async (seed) => { const { shuffled } = await import(new URL('js/games/kit.js', location.href)), { Game, board } = game, { R, S } = Game;
  Object.assign(S, R.newState(shuffled(R.pack(S.option), seed), S.option)); board.render(S, { instant: true }); }"""


def ask_hint(page):
    """Ask for a hint, and wait until it's there, or the pop-up that comes when there's no sure way to win any more."""
    page.evaluate("document.querySelectorAll('.flash').forEach((el) => el.classList.remove('flash')); window.hinting = true; game.Game.hint().then(() => { window.hinting = false; window.flashed = [...document.querySelectorAll('#bar .flash')].map((el) => el.id); }); 0")
    page.wait_for_function("!hinting || document.getElementById('dlg-back').open")


def way_back(page):
    """What that pop-up says once it has looked, as a list: its title, the text, and the buttons there are."""
    page.wait_for_function("!document.getElementById('btn-back').disabled", timeout=60000)
    return page.evaluate("['#back-title', '#back-note', '#dlg-back button'].flatMap((q) => [...document.querySelectorAll(q)]).filter((el) => !el.hidden).map((el) => el.textContent)")


def follow(page, hint):
    """Do what a hint says (from HINT), with a finger: drag the cards there, or tap the deck."""
    page.mouse.move(*hint['from'])
    page.mouse.down()
    if hint['to']:
        page.mouse.move(*hint['to'], steps=3)
    page.mouse.up()
    page.wait_for_function('!game.Game.busy()')


def hints():
    """Hints: the next move of a way to win glows, and it's looked for only once. A word when no win is sure, and when nothing helps."""
    for game in GAMES:
        page = open_page(before=ASKED)
        deal(page, game)
        bad = []
        for n in range(9):
            page.click('#btn-hint')
            page.wait_for_selector('.pointed', timeout=20000)
            hint = page.evaluate(HINT)
            if not hint['glows'] or not hint['wins']:
                bad.append(f'hint {n + 1}: {hint}')
            follow(page, hint)
            if cards(page) != hint['want']:
                bad.append(f"{hint['what']} didn't do what it should")
        check(not bad and page.evaluate('asked') == 1, f'{game}: nine hints glow one after another, on the way to a win that was looked for once {bad or ""}')
        done(page)
    # the same card twice in a row: the second glow isn't put out with the first
    page = open_page()
    deal(page, 'klondike')
    glows = page.evaluate("""async () => { const { flash, cardEls } = game.board, el = cardEls[game.Game.S.tab[3].at(-1)];
      // go on after so many ms
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      // does it glow?
      const now = () => el.classList.contains('flash');
      flash(el); await wait(800); flash(el); await wait(600); const still = now(); await wait(900); return [still, now()]; }""")
    check(glows == [True, False], f'a card that glows again a moment later glows as long as any {glows}')
    done(page)

    # how long a hint stays: until a card is picked up or the deck is used, and not only for a moment
    lit = "[...document.querySelectorAll('#board .pointed')].length"
    # how bright it is now, of all that glows
    bright = "[...document.querySelectorAll('#board .pointed')].map((el) => +getComputedStyle(el, '::after').opacity)"

    def hinted(page):
        """Ask for a hint, and wait until its goal is lit too. How many things are."""
        page.click('#btn-hint')
        page.wait_for_selector('#board .pointed', timeout=20000)
        page.wait_for_timeout(300)
        return page.evaluate(lit)

    page = open_page(settings={'draw': 1, 'reduceMotion': False})
    deal(page, 'klondike')
    for n in range(30):  # (to a hint that moves a card)
        hinted(page)
        hint = page.evaluate(HINT)
        if hint['to']:
            break
        follow(page, hint)
    page.wait_for_timeout(100)
    hinted(page)
    seen = page.evaluate(f"""async () => {{ const seen = [], from = performance.now();
      // look at it at every frame for 9 seconds
      while (performance.now() - from < 9000) {{ seen.push([performance.now() - from, Math.min(...{bright})]); await new Promise((r) => requestAnimationFrame(r)); }}
      return seen; }}""")
    dark = [round(t) for t, light in seen if light < 0.4]
    check(dark and max(t for t in dark if t < 4000) < 2600 and min(t for t in dark if t > 4000) > 6200, f'a hint flashes for two seconds, stays lit for five, and flashes again {dark[0]} to {max(t for t in dark if t < 4000)}, then from {min(t for t in dark if t > 4000)}')
    n = page.evaluate(lit)
    # a tap on a card that can't be picked up, or beside the cards
    page.mouse.click(5, page.viewport_size['height'] * 0.75)
    check(n > 1 and page.evaluate(lit) == n, f'it stays when the table is touched beside the cards: {n} things are lit')
    page.mouse.move(*hint['from'])
    page.mouse.down()
    check(page.evaluate(lit) == 0, 'and goes out when a card is picked up')
    page.mouse.move(hint['from'][0] + 60, hint['from'][1] + 150)
    page.mouse.up()
    for what, how in {'the deck is used': lambda: page.keyboard.press('d'), 'a move is taken back': lambda: page.keyboard.press('z'), 'the player goes to the menu': lambda: page.click('#btn-menu')}.items():
        page.wait_for_function('!game.Game.busy()')
        n = hinted(page)
        how()
        page.wait_for_timeout(400)
        check(n > 0 and page.evaluate(lit) == 0, f'or when {what}')
    done(page)
    page = open_page(settings={'draw': 1, 'reduceMotion': True})
    deal(page, 'klondike')
    hinted(page)
    check(page.evaluate(bright) and min(page.evaluate(bright)) == 1 and not page.evaluate("document.getAnimations().filter((a) => a.playState === 'running').length"), 'with less motion it is only lit')
    done(page)

    def listen(page):
        """Keep all that the game says from now on."""
        page.evaluate("window.heard = []; const say = document.getElementById('say'); new MutationObserver(() => heard.push(say.textContent)).observe(say, { childList: true })")

    def heard(page):
        """What it has said since the last time, once it has no more to say."""
        page.wait_for_function("!document.getElementById('say').getAnimations().length")
        return page.evaluate('heard.splice(0)')

    def sure(notes):
        """The same without the note that it's thinking, which comes up on a slow machine."""
        return [n for n in notes if n != 'Thinking…']

    def lit():
        """The buttons that glowed when the hint came."""
        return page.evaluate('flashed')

    # a deal of Klondike that can't be won, as far as anyone knows
    page = open_page(settings={'draw': 1})
    deal(page, 'klondike')
    page.evaluate(PUT, 28)
    listen(page)
    ask_hint(page)
    notes = [sure(heard(page))]
    for _ in range(3):
        follow(page, page.evaluate(HINT))
        ask_hint(page)
    notes.append(sure(heard(page)))
    page.keyboard.press('z')
    ask_hint(page)
    asks = way_back(page)
    page.click('#btn-back-hint')
    page.wait_for_selector('.pointed')
    notes.append(sure(heard(page)))
    page.keyboard.press('z')
    ask_hint(page)
    notes.append(sure(heard(page)))
    check(notes == [['No sure win from here'], [], [], ['No sure win from here']], f'without a sure win, the first hint says so, and the first after an undo {notes}')
    check(asks == ['No sure win from here', 'No way to win was found before this either.', 'Show a hint anyway', 'Keep playing'],
          f"it looks for a way back then, and asks no more when there's none {asks}")
    done(page)

    # a deal of Yukon that ends without a useful move
    page = open_page()
    deal(page, 'yukon')
    page.evaluate(PUT, STUCK)
    page.evaluate("""async () => { const { hintFor } = await import(new URL('js/games/hints.js', location.href)), { Game } = game;
      for (let n = 0; n < 500; n++) { const { move } = await hintFor(Game.R, Game.S); if (!move) return; Game.move(move.src, move.dst); await new Promise((r) => setTimeout(r)); } }""")
    listen(page)
    ask_hint(page)
    asks = way_back(page)
    check(asks[0] == 'No useful moves left' and 'Show a hint anyway' not in asks and not heard(page), f'when nothing helps any more, it says so, and looks for a way back {asks}')
    page.click('#dlg-back [data-close]')
    # (the same game kept by a version that didn't note its moves)
    kept = state(page)
    done(page)
    page = open_page(settings={'game': 'yukon'}, saved={'game.yukon': kept})
    page.click('#btn-play')
    at_table(page)
    listen(page)
    ask_hint(page)
    check(lit() == ['btn-new'] and heard(page) == ['No useful moves left'], 'or at New game, when there is nothing to take back')
    done(page)

    page = open_page()
    deal(page, 'golf')
    # two cards left that nothing in the deck can reach
    page.evaluate("""() => { const { S } = game.Game, all = S.deck.slice().sort((a, b) => a - b);
      // take a card from those that are left
      const take = (c) => all.splice(all.indexOf(c), 1)[0];
      S.tab = [[take(0)], [take(13)], [], [], [], [], []]; S.stock = [take(5), take(18)]; S.waste = all; S.started = true; game.board.render(S, { instant: true }); game.Game.drawFromDeck(); }""")
    listen(page)
    ask_hint(page)
    asks = way_back(page)
    check(asks == ['This can’t be won any more', 'No way to win was found before this either.', 'Keep playing'], f"a game that can't be won any more: the hint says so {asks}")
    page.click('#dlg-back [data-close]')
    ask_hint(page)
    check(lit() == ['btn-undo'] and heard(page) == ['This can’t be won any more'], 'and after that it only says it, and points at Undo')
    page.keyboard.press('d')
    page.wait_for_function("document.getElementById('say').textContent === 'No moves left'")
    check(True, 'and with no moves left, it says that by itself')
    done(page)

    # a solver that takes a second, and a pop-up that's opened meanwhile
    slow = "{ const post = Worker.prototype.postMessage; Worker.prototype.postMessage = function (m) { setTimeout(() => post.call(this, m), m.job[0] === 'hint' ? 1000 : 0); }; }"
    page = open_page(before=slow)
    deal(page, 'spider')
    listen(page)
    page.click('#btn-hint')
    page.wait_for_selector('.pointed')
    check(heard(page) == ['Thinking…'], 'when a hint takes long, it says that it is thinking')
    page.keyboard.press('d')
    page.wait_for_timeout(300)
    listen(page)
    page.click('#btn-hint')
    page.click('#btn-new')
    page.wait_for_timeout(1800)
    late = [page.locator('.pointed').count(), heard(page)]
    page.click('#dlg-new [data-close]')
    page.click('#btn-hint')
    page.wait_for_selector('.pointed', timeout=600)
    check(late == [0, []], f'a hint that comes when a pop-up is open waits until it is asked for again {late}')
    page.keyboard.press('d')
    page.wait_for_timeout(300)
    page.click('#btn-hint')
    page.keyboard.press('z')
    page.wait_for_timeout(1500)
    check(page.locator('.pointed').count() == 0 and not heard(page), 'and one that comes when the player has gone on is not shown')
    done(page)


# Makes moves by chance from a deal that can be won, until no way to win is found any more. Gives how many there were.
LOSE = """async (seed) => {
  const { doJob } = await import(new URL('js/games/jobs.js', location.href)), { Game } = game;
  // numbers that are the same every time
  const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (let n = 1; n < 300; n++) {
    const all = Game.R.moves(Game.S).filter((m) => m.src || !Game.R.whyNotDraw(Game.S));
    if (!all.length || Game.S.won) break;
    const m = all[Math.floor(random() * all.length)];
    if (m.draw) Game.drawFromDeck(); else Game.move(m.src, m.dst);
    while (Game.busy() && !Game.S.won) await new Promise((r) => setTimeout(r, 5));
    if (Game.S.won) break;
    if (n % 4 === 0 && !doJob('hint', Game.R.id, Game.S).wins) return n;
  }
  return 0; }"""


def wayback():
    """When a game can't be won any more as far as anyone knows, a hint offers to go back to where it could. And a way to win is kept."""
    went = 0
    for game in GAMES:
        page = open_page(before=ASKED)
        deal(page, game)
        for seed in range(1, 6):
            n = page.evaluate(LOSE, seed)
            if n:
                break
            page.evaluate('game.Game.newGame()')
            page.wait_for_function('!game.Game.busy()')
        if not n:
            print(f'     {game}: no game was lost, so there was nothing to try')
            done(page)
            continue
        ask_hint(page)
        asks = way_back(page)
        before = page.evaluate('[game.Game.S.moves, game.Game.stats && JSON.stringify(game.Game.statsOf(game.Game.S))]')
        page.click('#btn-back')
        page.wait_for_selector('.pointed', timeout=20000)
        after = page.evaluate('[game.Game.S.moves, JSON.stringify(game.Game.statsOf(game.Game.S))]')
        back = before[0] - after[0]
        ok = back > 0 and asks[1:3] == ([f'You could still win {back} moves ago.', f'Take back {back} moves'] if back > 1 else ['You could still win one move ago.', 'Take back one move'])
        hint = page.evaluate(HINT)
        check(ok and hint['wins'] and hint['glows'] and before[1] == after[1], f'{game}: lost after {n} moves, it goes back {back} of them, and shows the way to win from there')
        went += 1
        # closed, and opened again: the hint knows the way without looking for it
        page.evaluate("dispatchEvent(new Event('pagehide'))")
        page.reload()
        at_table(page)
        page.click('#btn-hint')
        page.wait_for_selector('.pointed', timeout=20000)
        again = page.evaluate(HINT)
        check(again['want'] == hint['want'] and again['wins'] and page.evaluate('asked') == 0, f'{game}: and it still knows that way when the game is opened again')
        done(page)
    check(went > len(GAMES) / 2, f'that was tried in {went} of the games')

    # a tap on a card that the hint showed goes where the hint says, also when the card would have gone somewhere else by itself
    page = open_page(settings={'draw': 1})
    deal(page, 'klondike')
    tapped = other = 0
    for _ in range(300):
        if tapped > 5 and other:
            break
        if page.evaluate('game.Game.S.won || game.Game.canFinish()'):
            page.evaluate('game.Game.newGame()')
            page.wait_for_function('!game.Game.busy()')
        page.click('#btn-hint')
        page.wait_for_selector('.pointed', timeout=20000)
        hint = page.evaluate(HINT)
        if hint['to']:
            elsewhere = page.evaluate("(m) => { const { R, S } = game.Game, a = R.autoTarget(S, m.src); return !a || a.pile !== m.dst.pile || (a.i ?? 0) !== m.dst.i; }", json.loads(hint['what']))
            other += elsewhere
            tapped += 1
        page.wait_for_timeout(450)  # (two taps in a row may be a double tap)
        page.mouse.click(*hint['from'])
        page.wait_for_function('!game.Game.busy()')
        if cards(page) != hint['want']:
            check(False, f"a tap does what the hint says: {hint['what']}")
            break
    check(tapped > 5 and other, f'{tapped} taps on a card that glows do what the hint says, and {other} of them would have gone elsewhere')
    done(page)


# What's wrong with the picker as it is on the screen now
PICKER_FITS = '''() => {
  // where something is on the screen
  const seen = (el) => el.getBoundingClientRect();
  const bad = [], list = seen(document.getElementById('game-list')), page = document.getElementById('dlg-games');
  for (const el of page.querySelectorAll('h2, button, p, b, small')) { const r = seen(el); if (!r.width) continue;
    const what = `"${el.textContent.trim().slice(0, 14)}"`;
    if (r.left < 0 || r.right > innerWidth + 1) bad.push(`${what} is off the side`);
    if (!el.closest('#game-list') && (r.top < 0 || r.bottom > innerHeight + 1)) bad.push(`${what} is off the screen`);
    if (el.scrollWidth > el.clientWidth + 1 && el.tagName !== 'B') bad.push(`${what} runs over`);
    if (el.tagName === 'BUTTON' && (r.height < 34 || r.width < 34)) bad.push(`${what} is too small`); }
  // the texts and the "?" of a game lie beside each other, and its choices under them
  for (const row of page.querySelectorAll('.game-row')) { const [text, help, options] = ['.game-pick span', '.game-help b', '.game-options'].map((s) => row.querySelector(s) && seen(row.querySelector(s)));
    const inside = [...row.querySelectorAll('.game-pick span > *')].map((el) => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect(); });
    if (inside.some((r) => r.right > help.left + 1 && r.bottom > help.top && r.top < help.bottom)) bad.push(`${row.dataset.row}: its text runs into the "?"`);
    if (options && options.top < Math.max(text.bottom, help.bottom) - 1) bad.push(`${row.dataset.row}: its choices lie over its text`); }
  const parts = ['#dlg-games > header', '#game-list', '#dlg-games > footer'].map((s) => seen(document.querySelector(s)));
  parts.forEach((a, i) => parts.slice(i + 1).forEach((b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1 && bad.push('two parts lie over each other')));
  return [...new Set(bad)]; }'''


def picker():
    """The picker at every size in every language, also with a game in progress in each of its rows, and long texts everywhere."""
    long = {'started': True, 'won': False, 'daily': str(datetime.date.today()), 'time': 6000, 'moves': 1089, 'score': 1088}
    for language, size in itertools.product(LANGUAGES, SIZES):
        name = f'{size[0]}x{size[1]}-{language}'
        page = open_page(size, {'language': language})
        # a game of each kind, saved as if it had taken very long
        kept = page.evaluate("""async (more) => { const { GAMES } = await import(new URL('js/games/index.js', location.href));
          return Object.fromEntries(Object.values(GAMES).map((R) => { const option = R.option?.values.at(-1) ?? null;
            return [R.id === 'klondike' ? 'game' : `game.${R.id}`, { ...R.newState(R.pack(option), option), ...more }]; })); }""", long)
        page.click('#btn-games')
        bad = page.evaluate(PICKER_FITS) + page.evaluate(TOO_SMALL, '#dlg-games')
        shoot(page, f'picker-{name}')
        page.context.close()
        page = open_page(size, {'language': language}, saved=kept)
        page.click('#btn-games')
        busy = page.evaluate("game.tr('games.inProgress', { what: `${game.tr('common.daily')}, 100:00` })")
        for game in GAMES:
            pick(page, game)
            bad += [f'{game}: {b}' for b in page.evaluate(PICKER_FITS) + page.evaluate(TOO_SMALL, '#dlg-games')]
            if page.text_content('#btn-games small') != page.evaluate('(key) => game.tr(key)', f'{game}.name') or page.inner_text(f'[data-pick={game}] small') != busy:
                bad.append(f'{game}: it says something else')
        page.click('[data-kind="1"]')
        bad += page.evaluate(PICKER_FITS)
        shoot(page, f'picker-busy-{name}')
        page.click('#dlg-games [data-close]')
        for game in GAMES:  # (its place on the menu)
            page.evaluate('(id) => game.Game.choose(id)', game)
            page.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
            bad += page.evaluate("[...document.querySelectorAll('#menu nav :is(button, b, small)')].filter((el) => el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline').map((el) => `on the menu, ${el.textContent} runs over`)")
        check(not bad and not page.errors, f'{name}: the picker fits {bad or ""} {page.errors or ""}')
        page.context.close()


# Which section is at the top of Help, how far off it is, which button is lit, and whether that can be seen
READING = """() => { const body = document.getElementById('help-body'), top = body.getBoundingClientRect().top, lit = document.querySelectorAll('#help-jump [aria-current=true]');
  const first = [...body.querySelectorAll('section')].reduce((a, b) => (Math.abs(b.getBoundingClientRect().top - top) < Math.abs(a.getBoundingClientRect().top - top) ? b : a));
  const r = lit[0]?.getBoundingClientRect();
  return { at: first.id.replace('help-', ''), off: Math.round(first.getBoundingClientRect().top - top), lit: [...lit].map((b) => b.dataset.jump).join(), seen: !!r && r.left >= -1 && r.right <= innerWidth + 1 }; }"""


def helping():
    """Help: the overview first, then the basics and every game's rules. It opens at the game that's asked for, at every size in every language."""
    order = ['overview', 'basics', *ALL, 'deals']
    for language, size in itertools.product(LANGUAGES, SIZES):
        name = f'{size[0]}x{size[1]}-{language}'
        page = open_page(size, {'language': language})
        bad = []

        def at(section, how):
            """Is this section at the top, with its button lit?"""
            r = page.evaluate(READING)
            if r != {'at': section, 'off': 0, 'lit': section, 'seen': True}:
                bad.append(f'{how}: {r}')

        # from the picker, at the game whose "?" was pressed
        page.click('#btn-games')
        for game in [g for g in GAMES if HEADS[g] == g]:
            page.click(f'[data-help={game}]')
            at(game, f'the "?" of {game}')
            page.click('#dlg-help [data-close]')
            if not page.is_visible('#dlg-games'):
                bad.append('closing Help closed the picker too')
        # from the menu, at the chosen game
        for game in GAMES:
            pick(page, game)
            page.click('#dlg-games [data-close]')
            page.click('#btn-help')
            at(game, f'the "?" on the menu, with {game} chosen')
            page.click('#dlg-help [data-close]')
        page.click('#btn-help')
        shoot(page, f'help-{GAMES[-1]}-{name}')
        sections = page.evaluate("[...document.querySelectorAll('#help-body section')].map((s) => s.id.replace('help-', ''))")
        jumps = page.evaluate("[...document.querySelectorAll('#help-jump button')].map((b) => b.dataset.jump)")
        if not sections == jumps == order:
            bad.append(f'its sections are {sections}, and its buttons {jumps}')
        # nothing is cut off, in any section
        bad += page.evaluate("""[...document.querySelectorAll('#dlg-help, #help-body, #help-body *')].filter((el) => !el.closest('svg') && el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline').map((el) => `${el.tagName} "${el.textContent.slice(0, 20)}" runs over`)""")
        bad += page.evaluate("[...document.querySelectorAll('#help-body :is(h3, h4, li, p, b)')].filter((el) => !el.textContent.trim() || /undefined|null|NaN/.test(el.textContent)).map((el) => `${el.tagName} says \"${el.textContent}\"`)")
        # the buttons at the top, and the games in the overview
        for section in order[:-1]:
            page.click(f'#help-jump [data-jump={section}]')
            at(section, f'the button for {section}')
        page.click('#help-jump [data-jump=deals]')
        if page.evaluate(READING)['lit'] != 'deals':
            bad.append('the last button')
        page.evaluate("document.getElementById('help-body').scrollTo(0, 1e6)")
        if not page.evaluate("(() => { const r = document.querySelector('.help-footer').getBoundingClientRect(), last = document.getElementById('help-deals').getBoundingClientRect(); return r.top >= last.bottom && r.bottom <= innerHeight; })()"):
            bad.append("the note at the end can't be seen there")
        page.click('#help-jump [data-jump=overview]')
        shoot(page, f'help-{name}')
        for game in GAMES:
            page.click(f'#help-overview [data-jump={game}]')
            at(game, f'{game} in the overview')
            page.click('#help-jump [data-jump=overview]')
        # scrolled by hand, the lit button follows
        for section in order:
            page.evaluate("(id) => { const s = document.getElementById(`help-${id}`); document.getElementById('help-body').scrollTo(0, s.offsetTop + 60); }", section)
            page.wait_for_function("(id) => document.querySelector('#help-jump [aria-current=true]').dataset.jump === id", arg=section, timeout=3000)
        check(not bad and not page.errors, f'{name}: Help opens where it should, and all of it fits {bad or ""} {page.errors or ""}')
        page.context.close()

    page = open_page(settings={'reduceMotion': False, 'game': 'tripeaks'})
    page.keyboard.press('?')
    check(page.evaluate(READING)['at'] == 'tripeaks', 'the ? key opens it too')
    page.click('#help-jump [data-jump=deals]')
    lit = {page.evaluate(READING)['lit'] for _ in range(12)}
    page.wait_for_function("(() => { const b = document.getElementById('help-body'); return b.scrollTop + b.clientHeight >= b.scrollHeight - 2; })()", timeout=5000)
    check(lit == {'deals'} and page.evaluate(READING)['lit'] == 'deals', f'it scrolls to a section with only that button lit on the way {lit}')
    page.keyboard.press('Escape')
    check(page.is_hidden('#dlg-help'), 'Escape closes it')
    done(page)

    # at the table: the "?" in the bar
    page, bad = open_page(), []
    for game in GAMES:
        deal(page, game)
        page.click('#btn-rules')
        if page.evaluate(READING)['at'] != game:
            bad.append(f'{game}: {page.evaluate(READING)}')
        page.click('#dlg-help [data-close]')
        bad += [f'{game}: {b}' for b in wrong(page)]
    check(not bad, f'at the table, it opens at the game that is played {bad or ""}')
    deal(page, 'golf')
    page.keyboard.press('d')
    page.keyboard.press('?')
    time = state(page)['time']
    page.wait_for_timeout(2300)
    check(page.is_visible('#dlg-help') and state(page)['time'] == time, 'with the ? key too, and the clock waits')
    page.keyboard.press('Escape')
    page.wait_for_timeout(1300)
    check(state(page)['time'] > time, 'until it is closed')
    done(page)


def notch():
    """The table, the picker and Help on phones that keep a part of the screen for themselves."""
    if options.browser != 'chromium':
        return print('(only Chromium can make up a notch)')
    for size, notch in (((390, 844), dict(top=47, bottom=34, left=0, right=0)), ((844, 390), dict(top=0, bottom=21, left=47, right=47))):
        page = open_page(size)
        page.context.new_cdp_session(page).send('Emulation.setSafeAreaInsetsOverride', {'insets': notch})
        clear = '''([what, notch]) => [...document.querySelectorAll(what)].filter((el) => { const r = el.getBoundingClientRect();
              return r.width && getComputedStyle(el).visibility !== 'hidden' && (r.top < notch.top - 2 || r.left < notch.left - 1 || r.right > innerWidth - notch.right + 1 || r.bottom > innerHeight - notch.bottom + 1); }).map((el) => el.id || el.className || el.tagName)'''
        bad = []
        page.click('#btn-games')
        bad += page.evaluate(clear, ['#dlg-games > header, #dlg-games > footer, #dlg-games [data-close], .game-row:first-child', notch])
        page.click('[data-help=klondike]')
        bad += page.evaluate(clear, ['#dlg-help > header *, #help-jump [aria-current=true], #help-klondike > header', notch])
        page.click('#dlg-help [data-close]')
        page.click('#dlg-games [data-close]')
        for game in GAMES:
            deal(page, game)
            page.evaluate('game.board.sizeBoard()')
            bad += [f'{game}: {b}' for b in page.evaluate(clear, ['#board .card, #board .slot, #bar', notch])][:1]
        check(not bad, f"{size[0]}x{size[1]}: clear of a phone's notch and its bottom edge {bad or ''}")
        done(page)


PARTS = [picker, helping, statistics, notch, play, aiming, passing, doubling, holding, flying, pairs, spider, canfield, hole, keeping, hints, wayback, solving, finishing, winning]
# every game in js/games/index.js, by its id
FOLDER = ROOT / 'js' / 'games'
ALL = [re.search(r"export const id = '([\w-]+)'", (FOLDER / file).read_text(encoding='utf8'))[1]
       for file in re.findall(r"import \* as \w+ from '\./([\w-]+\.js)'", (FOLDER / 'index.js').read_text(encoding='utf8'))]


def rules(game):
    """A game's own file, as text."""
    return (FOLDER / f'{game}.js').read_text(encoding='utf8')


# the game whose place in the picker each of them has: its own, or that of the one it's a relative of
HEADS = {id: kin[1] if (kin := re.search(r"export const kin = '([\w-]+)'", rules(id))) else id for id in ALL}


def shared(head):
    """What there is to choose in the place of a game: a list of (what it's kept under, the key of its name)."""
    all = []
    for id in [g for g in ALL if HEADS[g] == head]:
        values = re.search(r'export const option = .*values: \[([\d, ]+)\]', rules(id))
        for value in values[1].split(', ') if values else ['']:
            kind = value if id == 'klondike' else '-'.join(filter(None, [id, value]))
            all.append((kind, f'{id}.option.{value}' if value else f'{id}.choice' if id != head else f'{id}.name'))
    return all


SHARED = {head: shared(head) for head in HEADS.values()}

args = argparse.ArgumentParser(description='Plays the games in js/games/ in a browser. TOOLS.md says more.')
args.add_argument('parts', nargs='*', metavar='part', help=', '.join(p.__name__ for p in PARTS) + ' (all of them, without any)')
args.add_argument('--games', default=','.join(ALL), help='only these, with commas between')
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
GAMES = options.games.split(',')
# their names
NAMES = {id: re.search(rf"'{id}\.name': '([^']+)'", (ROOT / 'js' / 'i18n' / 'en-US.js').read_text(encoding='utf8'))[1] for id in ALL}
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
            check(False, f"{part.__name__} couldn't go on (line {[f.lineno for f in traceback.extract_tb(e.__traceback__) if f.filename == __file__][-1]}): {str(e).splitlines()[0]}")
    browser.close()

print(f'\n{len(problems)} problems:\n  ' + '\n  '.join(problems) if problems else '\nAll good.')
sys.exit(bool(problems))
