#!/usr/bin/env python3
"""Plays whole games like a person does: chosen in the picker, with taps and drags on the screen and all the animations on, from
the deal to the pop-up for the win. It follows the hints, and now and then does what people do on the way: tapping cards that
can't go anywhere, taking moves back, leaving for the menu, turning the phone on its side.

    python3 tools/Claude/play-through.py                                  every kind of game, on an Android phone
    python3 tools/Claude/play-through.py spider-4 golf                    only these
    python3 tools/Claude/play-through.py --size 740x360 --browser webkit  on another screen, in Safari's engine (or firefox)
    python3 tools/Claude/play-through.py --touch                          with a finger instead of a mouse (only in chromium)
    python3 tools/Claude/play-through.py --pictures some-folder           a picture of every 25th move, and of the end

A game takes one or two minutes. tests/play-games.py is quicker, and tries more things, but it hardly ever gets far into a game.
"""
import argparse, math, pathlib, random, sys, time
from playwright.sync_api import sync_playwright
from game import PHONE, open_game

KINDS = ['klondike-1', 'klondike-3', 'spider-1', 'spider-2', 'spider-4', 'freecell', 'yukon', 'tripeaks', 'pyramid', 'golf', 'monte-carlo', 'aces-up']

# The next move of a way to win, as something to do with a finger: { from, to, taps, want }. taps: does a tap make this very move?
# want: where every card should be then. The spots are where a card can be seen: in a column, that's a strip above the next one
NEXT = """async () => {
  const { hintFor } = await import(new URL('js/games/hints.js', location.href)), { after } = await import(new URL('js/games/solver.js', location.href));
  const { S, R } = game.Game, { board, positions, U, layout } = game.board, r = board.getBoundingClientRect(), g = layout();
  // the card on top of a pile
  const top = (pile) => pile[pile.length - 1];
  const { move, wins } = await hintFor(R, S);
  if (!move) return { stuck: true };
  const T = after(R, S, move), want = [T.stock, T.waste, T.found, T.tab, T.cell];
  // the middle of what shows of a card, `strip` points high
  const spot = (p, strip = 64) => [r.left + (p.x + 22) * U, r.top + (p.y + Math.min(strip, 40) / 2) * U];
  if (move.draw) return { wins, want, taps: true, card: null, from: spot(positions[top(S.stock)] ?? g.stock, 40), what: 'the deck' };
  const { src, dst } = move, c = R.cardsAt(S, src)[0];
  const on = src.pile === 'tab' ? S.tab[src.i][S.tab[src.i].indexOf(c) + 1] : undefined;
  const goal = dst.pile === 'waste' ? positions[top(S.waste)] : S[dst.pile][dst.i].length ? positions[top(S[dst.pile][dst.i])] : g[dst.pile][dst.i];
  const auto = R.choices?.(S, src).length > 1 ? null : R.autoTarget(S, src);
  const from = spot(positions[c], on === undefined ? 64 : positions[on].y - positions[c].y);
  // (carried so that the card itself lies over the place)
  const to = [from[0] + (goal.x - positions[c].x) * U, from[1] + (goal.y - positions[c].y) * U];
  return { wins, want, from, to, card: c, taps: !!auto && auto.pile === dst.pile && (auto.i ?? 0) === (dst.i ?? 0), what: `${c % 13 + 1} of suit ${Math.floor((c % 52) / 13)} from ${src.pile} ${src.i ?? ''} to ${dst.pile} ${dst.i ?? ''}` };
}"""
# Is this card under a finger at this spot? (It may still be on its way there.)
UNDER = "([[x, y], c]) => c === null || document.elementFromPoint(x, y)?.closest('.card') === game.board.cardEls[c]"
CARDS = "(() => { const { S } = game.Game; return [S.stock, S.waste, S.found, S.tab, S.cell]; })()"
# What's wrong on the table when all has come to rest: cards that aren't where they belong, or show the wrong side, or can't be seen
WRONG = """async () => {
  const { S, R } = game.Game, { positions, U, cardEls, board, layout } = game.board, bad = [];
  if (!S || S.won || board.classList.contains('winning')) return [];
  const { arrange } = await import(new URL('js/games/arrange.js', location.href)), r = board.getBoundingClientRect(), bar = document.getElementById('bar').getBoundingClientRect();
  for (const { c, x, y, z, up } of arrange(R, S, layout())) { const el = cardEls[c], at = el.getBoundingClientRect(), mid = [at.x + at.width / 2, at.y + at.height / 2];
    if (Math.hypot(mid[0] - r.left - (x + 22) * U, mid[1] - r.top - (y + 32) * U) > 1.5) bad.push(`card ${c} isn't where it belongs`);
    if (el.face.classList.contains('back') === up) bad.push(`card ${c} shows its other side`);
    if (+el.style.zIndex % 400 !== z) bad.push(`card ${c} is too high or too low`);
    if (at.left < -4 || at.right > innerWidth + 4 || at.top < -4 || at.bottom > bar.top + 1) bad.push(`card ${c} is off the screen`); }
  if (document.querySelector('.dragged')) bad.push('a card is still held');
  return [...new Set(bad)].slice(0, 3); }"""


class Hand:
    """A hand on the screen: a mouse, or a finger."""

    def __init__(self, page, touch):
        """For this page."""
        self.page, self.cdp = page, page.context.new_cdp_session(page) if touch else None
        self.last = (0, 0), 0  # where it was last, and when

    def finger(self, kind, *at):
        """What a finger does: touchStart, touchMove or touchEnd."""
        self.cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [{'x': x, 'y': y} for x, y in at]})

    def wait(self, x, y):
        """Before touching a spot again: not so soon that the game would take it for a double tap."""
        spot, when = self.last
        if math.dist(spot, (x, y)) < 20:
            self.page.wait_for_timeout(max(0, 500 - (time.time() - when) * 1000))
        self.last = (x, y), time.time()

    def tap(self, x, y):
        """Tap."""
        self.wait(x, y)
        if not self.cdp:
            return self.page.mouse.click(x, y)
        self.finger('touchStart', (x, y))
        self.finger('touchEnd')

    def drag(self, a, b, steps=8):
        """Carry something from a to b, about as fast as people do."""
        self.wait(*a)
        way = [(a[0] + (b[0] - a[0]) * k / steps, a[1] + (b[1] - a[1]) * k / steps) for k in range(1, steps + 1)]
        if self.cdp:
            self.finger('touchStart', a)
        else:
            self.page.mouse.move(*a)
            self.page.mouse.down()
        for x, y in way:
            self.finger('touchMove', (x, y)) if self.cdp else self.page.mouse.move(x, y)
            time.sleep(.012)
        self.finger('touchEnd') if self.cdp else self.page.mouse.up()


def play(browser, kind):
    """Play one game to its end. Returns what went wrong."""
    game, _, option = kind.rpartition('-') if kind[-1].isdigit() else (kind, '', '')
    problems, rnd = [], random.Random(options.seed)
    page = open_game(browser, size=options.size, settings={'themeShuffle': True}, **({'has_touch': True} if options.touch else {}))
    page.on('pageerror', lambda e: problems.append(f'an error: {e}'))
    hand = Hand(page, options.touch)
    page.click('#btn-games')
    page.click(f'[data-pick={game}]')
    if option:
        page.click(f'[data-row={game}] [data-value="{option}"]')
    page.click('#games-play')

    def at_table():
        """Wait until the cards lie there."""
        page.wait_for_function("game.Game.S && !game.dealing() && !game.board.isClear() && document.getElementById('menu').hidden && !document.body.classList.contains('turning')", timeout=60000)

    def rest():
        """Wait until every card has come to rest, and note what's wrong then."""
        bad = []
        for _ in range(60):
            bad = page.evaluate(WRONG)
            if not bad:
                return
            page.wait_for_timeout(50)
        problems.append(f'after {n} moves: {bad}')

    def turn(width, height):
        """Turn the phone, and wait until the game has noticed."""
        page.set_viewport_size({'width': width, 'height': height})
        page.wait_for_function('([w, h]) => innerWidth === w && innerHeight === h', arg=[width, height])
        page.evaluate('new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))')
        page.wait_for_timeout(200)
        rest()

    def picture(name):
        """Save one, if they're asked for."""
        if options.pictures:
            options.pictures.mkdir(parents=True, exist_ok=True)
            page.screenshot(path=options.pictures / f'{kind}-{name}.png')

    at_table()
    n, began, extras = 0, time.time(), {}
    while not page.evaluate('game.Game.S.won') and len(problems) < 4:
        page.wait_for_function('game.Game.S.won || !game.Game.busy()')
        if page.evaluate('game.Game.S.won'):
            break
        # what people do in between
        extra = rnd.random()
        if extra < .04:
            what, before = 'a card that stays', page.evaluate(CARDS)
            spots = page.evaluate("""() => { const { S, R } = game.Game, { cardEls } = game.board; return S.tab.flatMap((t, i) => t.flatMap((c, j) => {
              const src = { pile: 'tab', i, j }, r = cardEls[c].getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + 4;
              return R.cardsAt(S, src).length || document.elementFromPoint(x, y)?.closest('.card') !== cardEls[c] || (R.choices && S.tab.some((_, k) => R.legal(S, { pile: 'tab', i: k, j: 0 }, src))) ? [] : [[x, y]]; })); }""")
            if spots:
                hand.tap(*rnd.choice(spots))
                page.wait_for_timeout(60)
                if page.evaluate(CARDS) != before:
                    problems.append(f'after {n} moves, a card moved that may not')
        elif extra < .08 and page.is_enabled('#btn-undo'):
            what = 'undo'
            page.click('#btn-undo')
        elif extra < .095:
            what = 'the menu and back'
            page.click('#btn-menu')
            page.wait_for_function("document.getElementById('table').hidden && !document.body.classList.contains('turning')")
            page.click('#btn-play')
            at_table()
        elif extra < .11:
            what = 'the phone on its side, and back'
            wide, high = options.size
            turn(high, wide)
            picture(f'{n:03d}-turned')
            turn(wide, high)
        elif extra < .13:
            what = 'a hint'
            page.click('#btn-hint')
        else:
            what = None
        if what:
            extras[what] = extras.get(what, 0) + 1
            page.wait_for_function('game.Game.S.won || !game.Game.busy()')
        step = page.evaluate(NEXT)
        if step.get('stuck'):
            problems.append(f'after {n} moves, there is no way on')
            break
        if not step['wins']:
            problems.append(f'after {n} moves, no way to win is known')
        # (nobody taps a card before it's there. On a large screen, without a graphics chip, that can take a while)
        for _ in range(200):
            if page.evaluate(UNDER, [step['from'], step['card']]):
                break
            page.wait_for_timeout(20)
        else:
            there = page.evaluate("([x, y]) => { const el = document.elementFromPoint(x, y); return el?.closest('.card')?.ariaLabel ?? el?.outerHTML.slice(0, 80); }", step['from'])
            problems.append(f"after {n} moves, {step['what']} can't be reached with a finger: there's {there}")
            picture(f'{n:03d}-covered')
        before = page.evaluate(CARDS)
        tap = step['taps'] and (not step.get('to') or rnd.random() < .7)
        hand.tap(*step['from']) if tap else hand.drag(step['from'], step['to'])
        for _ in range(40):
            if page.evaluate(CARDS) == step['want'] or page.evaluate('game.Game.S.won'):
                break
            page.wait_for_timeout(20)
        else:
            problems.append(f"after {n} moves, {step['what']} by a {'tap' if tap else 'drag'} did {'nothing' if page.evaluate(CARDS) == before else 'something else'}")
            picture(f'{n:03d}-wrong')
        n += 1
        if page.evaluate('game.Game.canFinish()') and rnd.random() < .5:
            page.click('#btn-finish')
            page.wait_for_function('game.Game.S.won', timeout=60000)
            break
        if n % 7 == 0:
            rest()
        if n % 25 == 0:
            picture(f'{n:03d}')
        page.wait_for_timeout(rnd.choice([180, 220, 300, 500]))  # (nobody is quicker than that)
    if not problems:
        try:
            page.wait_for_selector('#dlg-won[open]', timeout=40000)
            said = page.inner_text('#won-note')
            picture('won')
            page.click('#dlg-won [data-deal=new]')
            page.wait_for_function('!game.Game.S.won')
            at_table()
            n = 0
            rest()
        except Exception as e:
            problems.append(f'at the end: {str(e).splitlines()[0]}')
    print(f"{'ok  ' if not problems else 'FAIL'} {kind:12s} {time.time() - began:4.0f} s  {said if not problems else ''}  {extras}", flush=True)
    for problem in problems[:4]:
        print('      ', problem, flush=True)
    page.context.close()
    return problems


def a_size(text):
    """A size like 412x883."""
    return tuple(map(int, text.split('x')))


args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('kinds', nargs='*', metavar='kind', help=', '.join(KINDS) + ' (all of them, without any)')
args.add_argument('--size', type=a_size, default=PHONE, help='such as 412x883')
args.add_argument('--browser', default='chromium', choices=['chromium', 'firefox', 'webkit'])
args.add_argument('--touch', action='store_true', help='with a finger')
args.add_argument('--seed', type=int, default=1, help='another number does other things in between')
args.add_argument('--pictures', type=pathlib.Path, metavar='DIR', help='save pictures here')
options = args.parse_args()
unknown = [k for k in options.kinds if k not in KINDS]
if unknown:
    args.error(f"there's no {', '.join(unknown)}")
if options.touch and options.browser != 'chromium':
    args.error('only chromium has a finger')
with sync_playwright() as playwright:
    chosen = getattr(playwright, options.browser).launch()
    failed = [kind for kind in options.kinds or KINDS if play(chosen, kind)]
    chosen.close()
print(f"\n{'All of them were won.' if not failed else 'Something went wrong in ' + ', '.join(failed)}")
sys.exit(bool(failed))
