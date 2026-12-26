#!/usr/bin/env python3
"""Whether every scene looks here as it does in Lettersphere: both are stopped at the same moment, and
compared dot by dot. For after a sync (tools/sync-themes.mjs).

    python3 tools/Claude/scenes-match.py                          with Lettersphere from GitHub (4 minutes)
    python3 tools/Claude/scenes-match.py ../Lettersphere          with a copy on this computer
    python3 tools/Claude/scenes-match.py ../Lettersphere forest   only these themes

A scene that differs is saved as three pictures side by side: Lettersphere's, ours, and what differs.
Our own messages over the scene don't count, but a scene drawn by chance can differ now and then: run
that one again.
"""
import argparse, json, pathlib, subprocess, tempfile
from PIL import ImageChops, ImageStat
from playwright.sync_api import sync_playwright
from game import PHONE, ROOT, open_game, picture, serve, sheet, temporary

SLOW = ('castle', 'treasure')  # they're drawn dot by dot, which takes a while
STOP = "() => document.getElementById('bg').getAnimations({ subtree: true }).forEach((a) => { a.pause(); a.currentTime = 6000; })"
args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('lettersphere', nargs='?', type=pathlib.Path, help='the folder of a copy of it')
args.add_argument('themes', nargs='*', help='their ids (all of them, without any)')
args.add_argument('--out', type=pathlib.Path, default=pathlib.Path(tempfile.gettempdir()), help='the folder for the pictures')
options = args.parse_args()
options.out.mkdir(parents=True, exist_ok=True)
theirs = options.lettersphere
if not theirs:
    theirs = temporary() / 'lettersphere'
    subprocess.run(['git', 'clone', '-q', '--depth', '1', 'https://github.com/dannyhand/Lettersphere', str(theirs)], check=True)
source = json.loads((ROOT / 'themes' / 'source.json').read_text())
print(f"our scenes are from Lettersphere {source.get('version')} ({str(source.get('commit'))[:7]})")

with sync_playwright() as playwright:
    chromium = playwright.chromium.launch()
    there = chromium.new_page(viewport={'width': PHONE[0], 'height': PHONE[1]})
    there.goto(serve(theirs.resolve()) + 'index.html')
    there.wait_for_timeout(2500)
    there.add_style_tag(content='body > *:not(#bg) { display: none !important } body { transition: none !important }')
    there.evaluate("async () => { window.T = await import('/js/themes.js'); window.B = await import('/js/backgrounds.js'); }")
    here = open_game(chromium)
    here.add_style_tag(content='.screen, dialog, #say { display: none !important }')
    themes = options.themes or here.evaluate('game.THEMES.map((t) => t.id)')
    differ = []
    for theme in themes:
        there.evaluate('(t) => { T.applyTheme(t); B.Background.render(t, true); }', theme)
        here.evaluate('(t) => game.pickTheme(t)', theme)
        here.wait_for_timeout(5200 if theme in SLOW else 700)
        for page in (there, here):
            page.evaluate(STOP)
        here.wait_for_timeout(150)
        a, b = picture(there), picture(here)
        off = ImageChops.difference(a, b)
        by = sum(ImageStat.Stat(off).mean) / 3
        if by > 0.05:
            differ.append(theme)
            at = options.out / f'scene-{theme}.png'
            sheet([[('Lettersphere', a), ('ours', b), (f'{by:.2f} of 255', off.point(lambda v: min(255, v * 4)))]], high=PHONE[1]).save(at)
            print(f'  {theme} differs (by {by:.2f} of 255): {at}', flush=True)
    chromium.close()
print(f'{len(themes) - len(differ)} of {len(themes)} scenes are the same')
