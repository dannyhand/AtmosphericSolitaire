#!/usr/bin/env python3
"""The ranks of decks as large drawings, and beside them as small as on the narrowest phone: can they all be told apart?

    python3 tools/Claude/deck-letters.py out.png tavern stone              decks, in their own colours
    python3 tools/Claude/deck-letters.py out.png letters/hewn letters/typed:0.4
                                                                          lettering without a deck yet, maybe with a line this wide around it
"""
import argparse, json, subprocess
from playwright.sync_api import sync_playwright
from game import ROOT

args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('out')
args.add_argument('decks', nargs='+', help='ids of themes, or letters/<name>[:<line>]')
options = args.parse_args()

# each deck's letters and colours, read by Node as the game would
READ = """
const decks = [];
for (const wanted of process.argv.slice(1)) {
  const [name, bold] = wanted.split(':');
  const it = (await import(`ROOT/decks/${name}.js`)).default;
  const letters = it.art?.letters ?? { ...it, bold };
  decks.push({ letters, face: it.colours?.face ?? '#1b1b24', ink: it.colours?.ink ?? '#f4f0ea' });
}
console.log(JSON.stringify(decks));
""".replace('ROOT', ROOT.as_uri())


def ranks(letters, ink, size, x, y):
    """A line of all thirteen, `size` times as big as they're drawn."""
    out = ''
    for rank in ['A', *'23456789', '10', 'J', 'Q', 'K']:
        wide = sum(letters[c][0] for c in rank)
        squeeze = min(1, 29 / wide) if rank == '10' else 1
        out += f'<g transform="translate({x} {y}) scale({size * squeeze} {size})" fill="{ink}" stroke="{ink}" stroke-width="{letters.get("bold") or 0}">'
        at = 0
        for c in rank:
            faint = f'<path opacity="{letters.get("faint", 0.1)}" d="{letters[c][2]}"/>' if len(letters[c]) > 2 else ''
            out += f'<g transform="translate({at} 0)">{faint}<path d="{letters[c][1]}"/></g>'
            at += letters[c][0]
        out += '</g>'
        x += (wide * squeeze + 11) * size
    return out


decks = json.loads(subprocess.run(['node', '--input-type=module', '-e', READ, *options.decks], check=True, capture_output=True, text=True).stdout)
# (a card 34 px wide shows them at 34 / 88 of their size)
rows = ''.join(f'<rect y="{i * 88}" width="1300" height="84" fill="{d["face"]}"/>' + ranks(d['letters'], d['ink'], 2.2, 12, i * 88 + 66) + ranks(d['letters'], d['ink'], 34 / 88, 1130, i * 88 + 46) for i, d in enumerate(decks))
with sync_playwright() as p:
    page = p.chromium.launch().new_page(viewport={'width': 1300, 'height': 88 * len(decks)}, device_scale_factor=2)
    page.set_content(f'<body style="margin: 0"><svg xmlns="http://www.w3.org/2000/svg" width="1300" height="{88 * len(decks)}">{rows}</svg>')
    page.screenshot(path=options.out)
print(options.out)
