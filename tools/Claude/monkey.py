#!/usr/bin/env python3
"""Lets a monkey at the game: it taps, drags, presses every button and key, goes back and forward, turns the phone, plays on
for a while and loads the page again, all by chance and faster than anybody would. Every now and then it stops, and the game must be in order: every card
there once and where it belongs, nothing stuck, no errors, and statistics that make sense.

    python3 tools/Claude/monkey.py                                  3 rounds of 400 things to do
    python3 tools/Claude/monkey.py --rounds 20 --things 1000        for longer
    python3 tools/Claude/monkey.py --seed 7 --rounds 1              only round 7: what it does is the same again (the deals aren't)
    python3 tools/Claude/monkey.py --browser webkit                 in Safari's engine (or firefox)
    python3 tools/Claude/monkey.py --slow 6                         on a slow phone: with the processor 6 times slower (only in chromium)

When something's wrong, it says what the monkey did just before.
"""
import argparse, random, sys
from playwright.sync_api import sync_playwright
from game import SIZES, open_game

# What's wrong with the game, now that it has had time to come to rest: a list, empty if all is well
ORDER = """async () => {
  const bad = [], { Game, Settings } = game, { S, R } = Game, { positions, U, cardEls, board, layout } = game.board;
  // where something is on the screen
  const at = (el) => el.getBoundingClientRect();
  const [menu, table] = ['menu', 'table'].map((id) => !document.getElementById(id).hidden);
  if (menu === table) bad.push('the menu and the table are ' + (menu ? 'both there' : 'both gone'));
  if (document.body.classList.contains('turning')) bad.push('it goes on turning');
  if (S) {
    const all = [S.stock, S.waste, ...S.tab, ...S.cell, ...S.found].flat().sort((a, b) => a - b);
    if (JSON.stringify(all) !== JSON.stringify(S.deck.slice().sort((a, b) => a - b))) bad.push('cards are missing or doubled');
    if (!Number.isInteger(S.score) || S.score < 0 || S.time < 0 || S.moves < 0) bad.push(`it counts wrong: ${[S.score, S.time, S.moves]}`);
    if (S.game !== R.id) bad.push(`${S.game} is played by the rules of ${R.id}`);
    if (R.isWon(S) && S.started && !S.won) bad.push('it is complete, but not won');
  }
  if (table) {
    if (!S) bad.push('there is no game on the table');
    else if (!S.won) {
      if (Game.busy()) bad.push('it stays busy');
      if (board.classList.contains('winning')) bad.push('the win show is on without a win');
      const { arrange } = await import(new URL('js/games/arrange.js', location.href)), r = at(board), bar = at(document.getElementById('bar'));
      for (const { c, x, y, z, up } of arrange(R, S, layout())) { const el = cardEls[c], b = at(el), mid = [b.x + b.width / 2, b.y + b.height / 2];
        if (Math.hypot(mid[0] - r.left - (x + 22) * U, mid[1] - r.top - (y + 32) * U) > 1.5) bad.push('a card is not where it belongs');
        if (el.face.classList.contains('back') === up) bad.push('a card shows its other side');
        if (+el.style.zIndex % 400 !== z) bad.push('a card is too high or too low');
        if (b.left < -4 || b.right > innerWidth + 4 || b.top < -4 || b.bottom > bar.top + 1) bad.push('a card is off the screen'); }
      if (document.querySelectorAll('#board .card').length !== S.deck.length) bad.push('too many or too few cards on the table');
      if (document.querySelector('.card.dragged, .card.still, .card.rest')) bad.push('a card is still ' + document.querySelector('.card.dragged, .card.still, .card.rest').className);
      if (!Game.canUndo() !== document.getElementById('btn-undo').disabled) bad.push('Undo looks wrong');
      if (document.getElementById('btn-new').disabled || document.getElementById('btn-hint').disabled) bad.push('a button cannot be used');
      if (+document.getElementById('score').textContent !== S.score) bad.push('the score is another one');
    }
  }
  for (const [kind, s] of Object.entries(Game.stats)) if (kind !== 'daily' && (s.won > s.played || s.streak > s.won || s.bestStreak < s.streak || (s.won && s.bestTime == null))) bad.push(`the statistics of ${kind}: ${JSON.stringify(s)}`);
  if (document.querySelectorAll('dialog[open]').length > 2) bad.push('too many pop-ups');
  return [...new Set(bad)];
}"""
AT_REST = """() => { const { Game, dealing } = game; return !document.body.classList.contains('turning') && !dealing() && !Game.isFinishing() && !document.getElementById('say').getAnimations().length
  && (document.getElementById('table').hidden || (Game.S && (Game.S.won || !Game.busy()))); }"""
# Play on along the hints for a while, as fast as the game lets one, so that some games come to an end
PLAY_ON = """async (moves) => { const { hintFor } = await import(new URL('js/games/hints.js', location.href)), { Game } = game;
  for (let n = 0; n < moves && !document.querySelector('dialog[open]') && document.getElementById('menu').hidden; n++) {
    for (let k = 0; k < 100 && Game.busy() && !Game.S?.won; k++) await new Promise((r) => setTimeout(r, 10));
    if (Game.busy()) return;
    const { S, R } = Game, { move } = await hintFor(R, S);
    if (!move || S !== Game.S || Game.busy() || (move.draw ? R.whyNotDraw(S) : !R.legal(S, move.src, move.dst))) return;
    move.draw ? Game.drawFromDeck() : Game.move(move.src, move.dst); } }"""
GAMES = ['klondike', 'spider', 'freecell', 'yukon', 'tripeaks', 'pyramid', 'golf', 'monte-carlo', 'aces-up']
KEYS = ['z', 'z', 'z', 'h', 'd', 'd', 'n', '?', 'Escape', 'Enter', 'Tab', ' ']


def round_of(browser, seed):
    """One round. Returns what went wrong."""
    rnd, did, problems = random.Random(seed), [], []
    page = open_game(browser, size=rnd.choice(SIZES), settings={'game': GAMES[seed % 9], 'reduceMotion': seed % 5 == 4, 'autoFinish': seed % 2 == 0, 'themeShuffle': True})
    if options.slow > 1:
        page.context.new_cdp_session(page).send('Emulation.setCPUThrottlingRate', {'rate': options.slow})
    page.on('pageerror', lambda e: problems.append(f'an error: {e}'))
    page.on('console', lambda m: m.type == 'error' and problems.append(f'an error: {m.text}'))

    def do(what, action):
        """Do something, and remember it."""
        did.append(what)
        try:
            action()
        except Exception as e:
            if 'Timeout' not in str(e) and 'detached' not in str(e) and 'not visible' not in str(e):
                problems.append(f'{what}: {str(e).splitlines()[0]}')

    def button():
        """Press a button that can be seen, or a switch."""
        there = page.evaluate("""() => { const top = [...document.querySelectorAll('dialog[open]')].at(-1) ?? document; return [...top.querySelectorAll('button, input, .help-game')].filter((el) => { const r = el.getBoundingClientRect();
          return r.width && !el.disabled && r.top >= 0 && r.bottom <= innerHeight && el.checkVisibility({ visibilityProperty: true }); }).map((el) => { const r = el.getBoundingClientRect(); return [el.id || el.dataset.deal || el.dataset.pick || el.dataset.setting || el.textContent.trim().slice(0, 20) || el.className, r.x + r.width / 2, r.y + r.height / 2]; }); }""")
        if there:
            name, x, y = rnd.choice(there)
            do(f'press {name}', lambda: page.mouse.click(x, y))

    def point():
        """Somewhere on the screen: on a card, mostly."""
        spots = page.evaluate("game.board.cardEls.filter(Boolean).map((el) => { const r = el.getBoundingClientRect(); return [r.x + r.width / 2, r.y + 6]; })") if rnd.random() < .85 else []
        size = page.viewport_size
        x, y = rnd.choice(spots) if spots else (rnd.random() * size['width'], rnd.random() * size['height'])
        return max(1, min(size['width'] - 2, x)), max(1, min(size['height'] - 2, y))

    def drag():
        """Drag from one place to another, and now and then press a key on the way."""
        a, b, key = point(), point(), rnd.random() < .15
        page.mouse.move(*a)
        page.mouse.down()
        page.mouse.move(*b, steps=3)
        if key:
            page.keyboard.press(rnd.choice(KEYS[:7]))
        page.mouse.up()

    def language():
        """Choose the other language, if the options are open."""
        if page.is_visible('#languages'):
            page.select_option('#languages', rnd.choice(['es', 'en-US']))

    things = [(28, lambda: do('tap', lambda: page.mouse.click(*point()))), (3, lambda: do('tap twice', lambda: page.mouse.dblclick(*point()))),
              (18, lambda: do('drag', drag)), (20, button),
              (14, lambda: do('key', lambda: page.keyboard.press(rnd.choice(KEYS)))),
              (3, lambda: do('back', lambda: page.evaluate('history.state?.screen === "table" && history.back()'))),
              (2, lambda: do('forward', lambda: page.evaluate('history.forward()'))),
              (2, lambda: do('turn the phone', lambda: page.set_viewport_size(dict(zip(('width', 'height'), rnd.choice(SIZES)))))),
              (1, lambda: do('another language', language)),
              (4, lambda: do('play on', lambda: page.evaluate(PLAY_ON, rnd.choice([5, 30, 100, 200]))))]
    weights, actions = zip(*things)
    for n in range(options.things):
        rnd.choices(actions, weights)[0]()
        if rnd.random() < .35:
            page.wait_for_timeout(rnd.choice([10, 60, 200, 500]))
        if rnd.random() < .006:
            did.append('load the page again')
            page.reload()
            page.wait_for_function('window.game')
        if n % 40 == 39:
            # a rest: does the game come to one too?
            try:
                page.wait_for_function(AT_REST, timeout=30000)
                page.wait_for_timeout(400)
                bad = page.evaluate(ORDER)
                for _ in range(20):  # (a card may still be on its way, on a slow machine)
                    if not bad:
                        break
                    page.wait_for_timeout(100)
                    bad = page.evaluate(ORDER)
                problems += bad
            except Exception as e:
                problems.append(f"it doesn't come to rest: {page.evaluate('[game.Game.R.id, !!game.Game.S, !!game.Game.busy(), game.dealing(), document.body.className, history.state?.screen]')} {str(e).splitlines()[0]}")
        if problems:
            break
    game = page.evaluate('[game.Game.R.id, Object.entries(game.Game.stats).filter(([k, s]) => s.played).map(([k, s]) => `${k} ${s.won}/${s.played}`).join(", ")]')
    print(f"{'ok  ' if not problems else 'FAIL'} round {seed}: {n + 1} things, games played {game[1]}", flush=True)
    if problems:
        for problem in dict.fromkeys(problems):
            print('      ', problem)
        print('       after', ' | '.join(did[-14:]), flush=True)
        page.screenshot(path=f'/tmp/monkey-{options.browser}-{seed}.png')
    page.context.close()
    return problems


args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('--rounds', type=int, default=3)
args.add_argument('--things', type=int, default=400, help='how much it does in a round')
args.add_argument('--seed', type=int, default=1, help='the number of the first round')
args.add_argument('--browser', default='chromium', choices=['chromium', 'firefox', 'webkit'])
args.add_argument('--slow', type=float, default=1, help='how many times slower the processor is made')
options = args.parse_args()
with sync_playwright() as playwright:
    chosen = getattr(playwright, options.browser).launch()
    failed = [seed for seed in range(options.seed, options.seed + options.rounds) if round_of(chosen, seed)]
    chosen.close()
print(f"\n{'All good.' if not failed else f'Something went wrong in rounds {failed}'}")
sys.exit(bool(failed))
