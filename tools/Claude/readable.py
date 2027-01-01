#!/usr/bin/env python3
"""Can everything be read? Opens the menu, the table and every pop-up in each theme, and measures how far each letter stands
out from what's right behind it: the theme's moving scene, a pop-up, a button.

    python3 tools/Claude/readable.py                                          a list of what's hard to read, in Seaside
    python3 tools/Claude/readable.py --themes dark --only menu,help           (or ids, or light, semi, special, all)
    python3 tools/Claude/readable.py --themes all --sizes 412x883,1280x800 --bare --save /tmp/all.jsonl
    python3 tools/Claude/readable.py --sum /tmp/all.jsonl                     that run's results again

    python3 tools/Claude/readable.py --themes all --part '#banner' --moments 3 --style '#banner { opacity: 0.8 }' --each

The last one tries something out before it's built: only a part of the page, with some CSS added to it, at three moments
of the scene, and with a line for each theme.

What's measured is the contrast that the web's guidelines (WCAG) use, from 1 (the same colour) to 21 (black on white).
They ask for 4.5, or 3 for big text (24 px, or 18.7 px bold), and nothing of what's switched off (here: 3 too). A letter
gets the contrast that three quarters of what's within 1.5 px of it have, shadows included. A text is listed when several
of its letters have too little: "weak" under what's asked, "HARD" under two thirds of it. Look at a text before you change
it: some are easier to read than their number says.

It's Lettersphere's tools/claude/readable.py, made to fit this game. The cards aren't in it: tests/rules.mjs measures those.
Needs numpy, besides what the other tools do.
"""
import argparse, collections, json, pathlib
import numpy as np
from playwright.sync_api import sync_playwright
from game import PHONE, open_game, picture, to_table

# The screens: whether it's at the table, and what to do to get there
SCREENS = {
    'menu': (False, ''),
    'games': (False, "document.getElementById('btn-games').click()"),
    'help': (False, "document.getElementById('btn-help').click()"),
    'themes': (False, "document.getElementById('btn-themes').click()"),
    'stats': (False, "document.getElementById('btn-stats').click()"),
    'options': (False, "document.getElementById('btn-options').click()"),
    'daily': (False, "document.getElementById('dlg-daily').showModal()"),
    'back': (False, "game.page.askBack('say.notSure', true, Promise.resolve(12))"),
    'reset': (False, "document.getElementById('dlg-reset').showModal()"),
    'won': (False, "document.getElementById('won-note').textContent = 'Daily Deal. 1088 points in 10:00.'; document.getElementById('dlg-won').showModal()"),
    'table': (True, "const say = document.getElementById('say'); say.textContent = game.tr('say.canMove', { n: 12 }); say.style.opacity = 1"),
    'finish': (True, "document.getElementById('btn-finish').hidden = false"),
    'new': (True, "document.getElementById('btn-new').click()"),
}

# Everything stands still while it's measured (what fades is at its end; and all of the theme selector's tiles are there,
# as those that come into being move the others)...
STILL = '''*, *::before, *::after { transition: none !important; animation-play-state: paused !important; caret-color: transparent !important; }
:is(.view, .heart) { content-visibility: visible !important; }'''
# ...its letters are drawn thicker, so that even the thinnest shows its real colour somewhere...
THICK = '*, *::before, *::after { -webkit-text-stroke: 1px currentcolor !important; }'
# ...and then they go, but not the shadows behind them (which got thicker as well).
BARE = '*, *::before, *::after { -webkit-text-fill-color: transparent !important; -webkit-text-stroke: 1px transparent !important; }'
# (A halo that a filter makes goes with the letters. So for a text that has one, this shows which dots are its letters.)
PLAIN = '* { filter: none !important; }'

# Put in the page before it starts: while __timers.on, what a timer would do waits (such as the next picture of
# Castle's scene) until __timers.go().
TIMERS = """(() => {
  const [later, never] = [window.setTimeout, window.clearTimeout];
  const waiting = new Map(); // (what's to be done, by the timer's number)
  // go: does everything that waits, all at once
  window.__timers = { on: false, go() { const all = [...waiting.values()]; waiting.clear(); all.forEach((f) => f()); } };
  // each timer is as it was, but looks when its time has come whether it has to wait
  window.setTimeout = (f, ms, ...rest) => {
    const id = later(() => (__timers.on ? waiting.set(id, () => f(...rest)) : f(...rest)), ms);
    return id;
  };
  // (one that waits can still be called off)
  window.clearTimeout = (id) => (waiting.delete(id), never(id));
})();"""

# Hold everything still (true), or let it go on (false): timers, and animations
HOLD = """(yes) => {
  __timers.on = yes;
  if (!yes) {
    __held.forEach((a) => a.play());
    return __timers.go();
  }
  window.__held = document.getAnimations().filter((a) => a.playState === 'running' && !(a instanceof CSSTransition));
  __held.forEach((a) => a.pause());
}"""

# Every text that shows: where it is in the page, its words, whether it counts as big, whether it's on something solid,
# and the box of each of its letters. part: only what's in this (a CSS selector)
TEXTS = r"""(part) => {
  const up = [...document.querySelectorAll('dialog[open]')].at(-1) ?? document.body;
  const texts = [];
  /** A short name for the place of an element: what's nearest with an id, and what's in between. */
  const place = (el) => {
    // one element's: its id, or two of its classes, or what it is
    const own = (e) => (e.id ? `#${e.id}` : [...e.classList].slice(0, 2).map((c) => `.${c}`).join('') || e.tagName.toLowerCase());
    const names = [own(el)];
    for (let e = el.parentElement; e && e !== document.body && names.length < 4 && !names[0].startsWith('#'); e = e.parentElement)
      if (e.id || e.classList.length) names.unshift(own(e));
    return names.join(' ');
  };
  /** How much of the scene the boxes round an element hide: 1 for something solid. */
  const hides = (el) => {
    let through = 1;
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      const colour = getComputedStyle(e).backgroundColor;
      const alpha = /^rgba|\//.test(colour) ? Number(colour.match(/([\d.]+)\)$/)[1]) : 1;
      through *= 1 - alpha;
    }
    return 1 - through;
  };
  /** Is this spot of the element there to be seen, with nothing over it? */
  const onTop = (el, x, y) => {
    if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return false;
    // (what's scrolled out of a pop-up lies over what's dimmed behind it, which is part of the pop-up too)
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      const r = e.getBoundingClientRect();
      if (getComputedStyle(e).overflowY !== 'visible' && (x < r.left || x > r.right || y < r.top || y > r.bottom)) return false;
    }
    if (getComputedStyle(el).pointerEvents === 'none') return true; // (it can't be asked)
    const top = document.elementFromPoint(x, y);
    return !!top && (top === el || el.contains(top) || top.contains(el));
  };
  /** Has it a halo that a filter makes? */
  const halo = (el) => {
    for (let e = el; e && e !== document.body; e = e.parentElement) if (getComputedStyle(e).filter.includes('drop-shadow')) return true;
    return false;
  };
  const walk = document.createTreeWalker(up, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walk.nextNode()) {
    const node = walk.currentNode;
    const el = node.parentElement;
    if (!node.data.trim() || (part && !el.closest(part)) || el.closest('#bg, svg, script, style, option, noscript')) continue; // (words in a picture)
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const boxes = [];
    for (const { index, 0: letter } of node.data.matchAll(/[\p{L}\p{N}]/gu)) {
      range.setStart(node, index);
      range.setEnd(node, index + letter.length);
      const r = range.getBoundingClientRect();
      if (r.width > 1 && r.height > 1 && [0.2, 0.5, 0.8].every((down) => onTop(el, r.x + r.width / 2, r.y + r.height * down))) boxes.push([r.left, r.top, r.right, r.bottom]);
    }
    if (!boxes.length) continue;
    const s = getComputedStyle(el);
    const size = parseFloat(s.fontSize);
    texts.push({ place: place(el), words: node.data.trim().replace(/\s+/g, ' ').slice(0, 60), big: size >= 24 || (size >= 18.66 && s.fontWeight >= 700), solid: hides(el) > 0.9, off: !!el.closest(':disabled'), halo: halo(el), boxes });
  }
  return texts;
}"""

# Scroll the pop-up that's open `down` by this much of its height, to its end ('end'), or back to its top (0). Gives how far it went.
SCROLL = """(down) => {
  const up = [...document.querySelectorAll('dialog[open]')].at(-1);
  if (!up) return 0;
  const long = [up, ...up.querySelectorAll('*')].filter((e) => /auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 1);
  const e = long.sort((a, b) => b.clientHeight - a.clientHeight)[0];
  if (!e) return 0;
  const from = e.scrollTop;
  e.scrollTop = down === 'end' ? e.scrollHeight : down ? from + e.clientHeight * down : 0;
  return e.scrollTop - from;
}"""

# How much light each of a screen's 256 steps of red, green or blue is (0 to 1)
LIGHT = np.array([((n / 255 + 0.055) / 1.055) ** 2.4 if n > 10 else n / 255 / 12.92 for n in range(256)], np.float32)
SHARP = 2  # dots to a px


def brightness(im):
    """How bright each dot of a picture is (0 to 1), as the contrast is worked out from."""
    return LIGHT[im] @ np.array([0.2126, 0.7152, 0.0722], np.float32)


def wider(mask, by):
    """A mask, `by` dots wider all round."""
    for axis in (0, 1):
        out = mask.copy()
        for step in range(1, by + 1):
            ahead, behind = [slice(None)] * 2, [slice(None)] * 2
            ahead[axis], behind[axis] = slice(step, None), slice(None, -step)
            out[tuple(ahead)] |= mask[tuple(behind)]
            out[tuple(behind)] |= mask[tuple(ahead)]
        mask = out
    return mask


def contrast(change, with_text, without, box, halo=False):
    """The contrast of the letter in a box: how its own colour compares with three quarters of what's round it. 1 if it
    can't be told from what's behind it. change: how much each dot changes when the letters go. halo: `without` is a
    picture that has the letters too, so only what's beside them counts.
    """
    near = round(1.5 * SHARP)
    left, top, right, bottom = (int(round(n * SHARP)) for n in box)
    area = np.s_[max(0, top - near):bottom + near, max(0, left - near):right + near]
    change = change[area]
    if change.size == 0:
        return None
    most = change.max()
    if most < 5:
        return 1.0
    own = float(with_text[area][change >= most * 0.93].mean())
    round_it = wider(change >= most * 0.35, near)
    if halo:
        round_it &= change < most * 0.05
        if not round_it.any():
            return None
    behind = without[area][round_it]
    ratio = (np.maximum(own, behind) + 0.05) / (np.minimum(own, behind) + 0.05)
    return float(np.percentile(ratio, 25))


def verdict(text):
    """'HARD', 'weak' or '' for a text: a fifth of its letters (two at least, or all of a short one) have too little
    contrast. (What's switched off is meant to be fainter: it's asked for no more than big text is.)
    """
    asked = (3 if text['big'] or text['off'] else 4.5) - 0.1  # (a picture's colours are a little off)
    return 'HARD' if reading(text) < asked / 1.5 else 'weak' if reading(text) < asked else ''


def reading(text):
    """The contrast that a text is judged by: that of its faintest letters, but for a fifth of them."""
    letters = sorted(text['letters'])
    return letters[min(len(letters), max(2, len(letters) // 5)) - 1]


def measure(page, options, name):
    """Every text that's on the page now: [{place, words, big, solid, off, letters: the contrast of each, verdict}]."""
    page.evaluate(HOLD, True)
    still = page.add_style_tag(content=STILL)
    texts = [text for text in page.evaluate(TEXTS, options.part) if not (options.bare and text['solid'])]
    if texts:
        # (only as much of the page as they take up, which is quicker)
        left, top, right, bottom = zip(*(box for text in texts for box in text['boxes']))
        x, y = max(0, int(min(left)) - 4), max(0, int(min(top)) - 4)
        size = page.viewport_size
        clip = {'x': x, 'y': y, 'width': min(size['width'], max(right) + 4) - x, 'height': min(size['height'], max(bottom) + 4) - y}
        pictures = []
        halos = any(text['halo'] for text in texts)
        for style in (THICK, BARE, *([THICK + PLAIN] if halos else [])):
            tag = page.add_style_tag(content=style)
            pictures.append(np.asarray(picture(page, clip=clip)))
            tag.evaluate('(tag) => tag.remove()')
        change = np.abs(pictures[0].astype(np.int16) - pictures[1]).max(axis=2)
        one, two = brightness(pictures[0]), brightness(pictures[1])
        letters = np.abs(pictures[2].astype(np.int16) - pictures[1]).max(axis=2) if halos else None
        for text in texts:
            seen = (letters, one, one) if text['halo'] else (change, one, two)
            found = [contrast(*seen, (l - x, t - y, r - x, b - y), text['halo']) for l, t, r, b in text.pop('boxes')]
            text['letters'] = [round(c, 2) for c in found if c is not None]
        texts = [text | {'verdict': verdict(text)} for text in texts if text['letters']]
        if options.out and any(text['verdict'] == 'HARD' for text in texts):
            picture(page).save(options.out / f'{name}.png')
    still.evaluate('(tag) => tag.remove()')
    page.evaluate(HOLD, False)
    return texts


def tour(browser, size, options, keep):
    """Measure every screen in every theme, in a window of this size. keep(row): what to do with each text."""
    window = f'{size[0]}x{size[1]}'
    for name, (at_table, how) in SCREENS.items():
        if options.only and name not in options.only:
            continue
        page = open_game(browser, size=size, settings={'language': options.language}, before=lambda page: page.add_init_script(TIMERS), device_scale_factor=SHARP)
        if options.style:
            page.add_style_tag(content=options.style)
        if at_table:
            to_table(page)
        page.evaluate(f'() => {{ {how} }}')
        page.mouse.move(2, 2)  # (off the buttons, which have another colour under the mouse)
        for theme, mode in page.evaluate('game.THEMES.map((t) => [t.id, t.mode])'):
            if not {'all', theme, mode} & set(options.themes):
                continue
            page.evaluate('(id) => game.pickTheme(id)', theme)
            # (two of the scenes are made in the browser, which takes a moment)
            page.wait_for_timeout(options.wait + (2500 if theme in ('castle', 'treasure') else 0))
            for moment in range(options.moments):
                if moment:
                    page.wait_for_timeout(1500)
                for down in (0, 0.8, 'end'):
                    if down and page.evaluate(SCROLL, down) < 40:
                        break
                    page.wait_for_timeout(300 if down else 60)  # (Help's strip follows, and takes a moment)
                    for text in measure(page, options, f'{theme}-{window}-{name}-{moment}-{down}'):
                        keep({'theme': theme, 'mode': mode, 'window': window, 'screen': name, **text})
                page.evaluate(SCROLL, 0)
        page.context.close()
        print(f'{window} {name}: measured', flush=True)


def summed(rows, options):
    """Print what's hard to read, a line for each place: in how many themes, and the worst of them."""
    if options.each:
        lowest = {}
        for row in rows:
            key = (row['theme'], row['place'])
            if key not in lowest or reading(row) < reading(lowest[key]):
                lowest[key] = row
        for (theme, place), row in sorted(lowest.items(), key=lambda item: reading(item[1])):
            print(f"{reading(row):5.1f} {row['verdict']:5}{theme} ({row['mode']}, {row['window']}): {place}")
        return
    places = collections.defaultdict(list)
    for row in rows:
        if row['verdict']:
            places[row['screen'], row['place']].append(row)
    for (screen, place), found in sorted(places.items(), key=lambda p: -len({r['theme'] for r in p[1]})):
        hard = sorted({r['theme'] for r in found if r['verdict'] == 'HARD'})
        weak = {r['theme'] for r in found} - set(hard)
        worst = min(found, key=reading)
        print(f"{screen}: {place} (on {'something solid' if worst['solid'] else 'the scene'}{', switched off' if worst['off'] else ''}): HARD in {len(hard)} themes, weak in {len(weak)} more")
        print(f"    worst in {worst['theme']} at {worst['window']}: \"{worst['words']}\" {reading(worst):.1f}" + (f"; HARD in {', '.join(hard[:14])}{'…' if len(hard) > 14 else ''}" if hard else ''))
    print(f'{len(rows)} texts measured' + ('' if places else ': everything can be read'))


if __name__ == '__main__':
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument('--themes', type=lambda s: s.split(','), default=['seaside'], help='ids, or light, semi, dark, special, all')
    args.add_argument('--sizes', type=lambda s: [tuple(int(n) for n in size.split('x')) for size in s.split(',')], default=[PHONE], help='windows, in CSS pixels')
    args.add_argument('--only', type=lambda s: s.split(','), help='only these screens (their names are in SCREENS above)')
    args.add_argument('--part', help="only what's in this part of the page (a CSS selector)")
    args.add_argument('--style', help='CSS to try out')
    args.add_argument('--moments', type=int, default=1, help='how many times to measure each, 1.5 seconds apart, as the scenes move')
    args.add_argument('--wait', type=int, default=700, help='ms from a theme coming on to its being measured')
    args.add_argument('--bare', action='store_true', help="only the text that's right on the scene, or on something it shows through")
    args.add_argument('--language', default='en', help='en or es')
    args.add_argument('--each', action='store_true', help='a line for each text in each theme, the faintest first')
    args.add_argument('--out', type=pathlib.Path, help="a folder for a picture of each screen with something that's HARD to read")
    args.add_argument('--save', metavar='FILE', help='keep all that was measured, a line of JSON for each text')
    args.add_argument('--sum', metavar='FILE', nargs='+', help='only list what an earlier run kept')
    options = args.parse_args()
    if options.sum:
        rows = [json.loads(line) for path in options.sum for line in open(path)]
        summed([row | {'verdict': verdict(row)} for row in rows], options)  # (as they're judged now)
        raise SystemExit
    if options.out:
        options.out.mkdir(parents=True, exist_ok=True)
    rows, kept = [], open(options.save, 'w') if options.save else None

    def keep(row):
        """Keep a text that was measured, also in the file for it."""
        rows.append(row)
        if kept:
            print(json.dumps(row), file=kept, flush=True)

    with sync_playwright() as playwright:
        chromium = playwright.chromium.launch()
        for size in options.sizes:
            tour(chromium, size, options, keep)
        chromium.close()
    summed(rows, options)
