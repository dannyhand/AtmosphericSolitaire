#!/usr/bin/env python3
"""Does every tap and every drag do what it should, also when the device is busy with something else? This makes hundreds that
the rules allow, in all the games and at several sizes, each as soon as the one before is done. When one does nothing, or
something else, it shows what the browser saw: where the finger was, which cards lay there and how high, the columns before and
after, and whether the same works a moment later.

    python3 tools/Claude/lost-taps.py                               every game once at three sizes, about ten minutes
    python3 tools/Claude/lost-taps.py russian scorpion --rounds 20  only these, but often
    python3 tools/Claude/lost-taps.py --busy 0                      without other programs that keep the processor busy (there are 2)
    python3 tools/Claude/lost-taps.py --motion                      with all the animations (without them it's quicker)
    python3 tools/Claude/lost-taps.py --browser webkit              in Safari's engine (or firefox)
    python3 tools/Claude/lost-taps.py --version v0.1.3              another version of the game

It's for what tests/play-games.py finds only now and then. That's how it came out that some cards of a new deal lay under the
wrong ones for a fifth of a second.
"""
import argparse, atexit, random, subprocess, sys
from playwright.sync_api import sync_playwright
from game import GAMES, ROOT, old_copy, open_game

# Keep notes of what the finger does: which cards are at that spot then, the top one first, and how high they lie (their z-index)
NOTES = """window.notes = []; for (const kind of ['pointerdown', 'pointerup', 'pointercancel']) addEventListener(kind, (e) => {
  const cards = [...new Set(document.elementsFromPoint(e.clientX, e.clientY).map((el) => el.closest('.card')).filter(Boolean))];
  notes.push({ kind, at: Math.round(e.timeStamp), x: Math.round(e.clientX), y: Math.round(e.clientY), cards: cards.map((el) => [+el.dataset.c, +el.style.zIndex]) });
}, true);"""
# Something to do with a finger that the rules allow, by the number n (0 to 1): { from, to, want, what }. to: none for a tap. want:
# where every card should be after it. (There's none for a tap when the game would ask which card is meant)
MOVE = """async ([n, tap]) => {
  const { after } = await import(new URL('js/games/solver.js', location.href)), { S, R } = game.Game, { board, positions, U, layout } = game.board;
  if (board.querySelector('.picked')) return null;
  const r = board.getBoundingClientRect(), g = layout();
  // the card on top of a pile
  const top = (pile) => pile[pile.length - 1];
  // a spot near the upper left corner of a place, which shows also when other cards lie on it
  const spot = (p) => [r.left + (p.x + 12) * U, r.top + (p.y + 5) * U];
  // where something that goes to this pile will lie, or what it will lie on
  const place = ({ pile, i }) => (pile === 'waste' ? positions[top(S.waste)] : S[pile][i].length ? positions[top(S[pile][i])] : g[pile][i]);
  let all = R.moves(S).filter((m) => !m.draw);
  if (tap) all = all.filter(({ src }) => !(R.choices?.(S, src).length > 1)).map(({ src }) => ({ src, dst: R.autoTarget(S, src) }));
  const move = all[Math.floor(n * all.length)];
  if (!move) return null;
  const T = after(R, S, move), card = R.cardsAt(S, move.src)[0];
  return { card, from: spot(positions[card]), to: tap ? null : spot(place(move.dst)), want: [T.stock, T.waste, T.found, T.tab, T.cell], what: move.dst };
}"""
CARDS = '(() => { const { S } = game.Game; return [S.stock, S.waste, S.found, S.tab, S.cell]; })()'
READY = 'game.Game.S && !game.dealing() && (game.Game.S.won || !game.Game.busy())'

args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('games', nargs='*', metavar='game', help=', '.join(GAMES))
args.add_argument('--rounds', type=int, default=1)
args.add_argument('--busy', type=int, default=2, help='how many other programs run meanwhile')
args.add_argument('--motion', action='store_true')
args.add_argument('--sizes', type=lambda s: [tuple(int(x) for x in size.split('x')) for size in s.split(',')], default=[(280, 653), (412, 883), (820, 1180)])
args.add_argument('--browser', default='chromium', choices=['chromium', 'firefox', 'webkit'])
args.add_argument('--version', help='a branch, tag or commit')
options = args.parse_args()
if unknown := set(options.games) - set(GAMES):
    sys.exit(f"There's no game called {unknown.pop()}. There are {', '.join(GAMES)}")


def name(card):
    """A card's name, such as 10♥."""
    return f"{'A 2 3 4 5 6 7 8 9 10 J Q K'.split()[card % 13]}{'♦♥♠♣'[card % 52 // 13]}"


def names(piles):
    """The columns, with the names of their cards."""
    return ' | '.join(' '.join(map(name, pile)) for pile in piles)


def make(page, move):
    """Make a move with the mouse. Does everything get to where it should be?"""
    page.mouse.move(*move['from'])
    page.mouse.down()
    if move['to']:
        page.mouse.move(*move['to'], steps=3)
    page.mouse.up()
    for _ in range(60):
        if page.evaluate(CARDS) == move['want']:
            return True
        page.wait_for_timeout(25)
    return False


def explain(page, move, before):
    """Print what there is to know about a move that didn't do what it should."""
    where = f"{move['what']['pile']} {move['what'].get('i', 0)}"
    now = page.evaluate(CARDS)
    print(f"     a {'drag' if move['to'] else 'tap'} of {name(move['card'])} to {where} did {'nothing' if now == before else 'something else'}")
    for note in page.evaluate('notes.slice(-2)'):
        cards = ', '.join(f'{name(c)} ({z})' for c, z in note['cards'])
        print(f"     {note['kind']} at {note['x']}, {note['y']} after {note['at']} ms. There from the top: {cards or 'nothing'}")
    print(f'     the columns before: {names(before[3])}\n     and after:          {names(now[3])}')
    if now == before:
        page.wait_for_timeout(700)
        print(f"     the same once more: {'works now' if make(page, move) else 'nothing again'}")


def play(page, game):
    """Play a game by chance, from three deals. Returns how many moves there were, and how many went wrong."""
    count = wrong = 0
    last = None  # where the last tap was: another one there within 300 ms would be the second half of a double tap
    for _ in range(3):
        page.wait_for_function(READY, timeout=60000)
        page.evaluate("game.Game.newGame('new')")
        page.wait_for_function(READY, timeout=60000)
        for _ in range(14):
            if random.random() < .15:
                page.keyboard.press('z')
            page.wait_for_function(READY, timeout=60000)
            move = page.evaluate(MOVE, [random.random(), random.random() < .5])
            if not move:
                # (then the deck has to be used, or a card was picked that goes with more than one)
                page.evaluate("game.Game.R.drawCards && game.Game.drawFromDeck()")
                continue
            before = page.evaluate(CARDS)
            if last and abs(last[0] - move['from'][0]) + abs(last[1] - move['from'][1]) < 30:
                page.wait_for_timeout(500)
            last = move['from']
            count += 1
            if not make(page, move):
                wrong += 1
                explain(page, move, before)
    return count, wrong


for _ in range(options.busy):
    atexit.register(subprocess.Popen([sys.executable, '-c', 'while True: pass']).kill)
root = old_copy(options.version) if options.version else ROOT
problems = 0
with sync_playwright() as playwright:
    browser = getattr(playwright, options.browser).launch()
    for _ in range(options.rounds):
        for size in options.sizes:
            for game in options.games or GAMES:
                # (which deals can be won doesn't matter here, and it would take time to find out)
                settings = {'game': game, 'winnable': False, 'reduceMotion': not options.motion}
                page = open_game(browser, root=root, size=size, settings=settings, before=lambda page: page.add_init_script(NOTES))
                page.click('#btn-play')
                count, wrong = play(page, game)
                problems += wrong
                print(f"{'FAIL' if wrong else 'ok  '} {game} at {size[0]}x{size[1]}: {count} taps and drags, {wrong} went wrong", flush=True)
                page.context.close()
    browser.close()
sys.exit(bool(problems))
