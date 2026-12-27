#!/usr/bin/env python3
"""Fonts to choose a deck's lettering from: the ranks in each, as on small, middling and large cards, and on a dark one.

    python3 tools/Claude/font-sheet.py out.png spicy-rice:400 piedra:400 kanit:700

Each is the name of a font on https://fontsource.org and a weight. After it stand the height of its figures (1 is
as tall as the capitals: tools/make-letters.py can make small ones bigger) and how far a J or a Q hangs below the
line. One with another license, or that isn't there, is only named.
"""
import argparse, base64, importlib.util, io, pathlib, subprocess
from concurrent.futures import ThreadPoolExecutor
from fontTools.pens.boundsPen import BoundsPen
from fontTools.ttLib import TTFont
from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location('make_letters', pathlib.Path(__file__).resolve().parent.parent / 'make-letters.py')
make_letters = importlib.util.module_from_spec(spec)
spec.loader.exec_module(make_letters)

args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('out')
args.add_argument('fonts', nargs='+', metavar='font:weight')
options = args.parse_args()
SIZES = (9, 14, 38)  # how tall a capital is, in px: on the narrowest phone, a usual one, and to see its shapes


def look_up(wanted):
    """What the sheet needs of a font: its name, its file, its em when a capital is 1 tall, and a note."""
    font, weight = wanted.split(':')
    try:
        data = make_letters.font_file(font, weight)
    except AssertionError:
        return wanted, None, 0, 'another license'
    except (KeyError, subprocess.CalledProcessError):
        return wanted, None, 0, 'not found, or not in this weight'
    ttf = TTFont(io.BytesIO(data))
    glyphs, names, capital = ttf.getGlyphSet(), ttf.getBestCmap(), make_letters.height_of_capitals(ttf)

    def reach(letter):
        """How low and how high a letter goes, in capitals."""
        pen = BoundsPen(glyphs)
        glyphs[names[ord(letter)]].draw(pen)
        return pen.bounds[1] / capital, pen.bounds[3] / capital

    figures = sorted(reach(c)[1] for c in '23456789')[4]
    return wanted, data, ttf['head'].unitsPerEm / capital, f'figures {figures:.2f}, J and Q {min(reach(c)[0] for c in "JQ"):.2f}'


rules = rows = ''
with ThreadPoolExecutor(6) as together:
    for i, (name, data, em, note) in enumerate(together.map(look_up, options.fonts)):
        ranks = ''
        if data:
            rules += f'@font-face{{font-family:f{i};src:url(data:font/woff2;base64,{base64.b64encode(data).decode()})}}'
            ranks = ''.join(f'<p style="font:{size * em:.1f}px f{i}">A 2 3 4 5 6 7 8 9 10 J Q K</p>' for size in SIZES)
        rows += f'<div><small>{name}<br>{note}</small>{ranks}</div>'
style = 'body{margin:0;width:max-content;min-width:100%;font:12px sans-serif;color:#1c2333}div{display:grid;grid-template-columns:200px 250px 380px auto;height:70px;padding:0 14px;white-space:nowrap}small{padding-top:20px;color:#06c}p{margin:0;height:70px;line-height:70px!important}div:nth-child(even){background:#1c2333;color:#f3efe2}div:nth-child(even) small{color:#7fd8ff}'
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={'width': 1640, 'height': 100}, device_scale_factor=1.5)
    page.set_content(f'<style>{rules}{style}</style>{rows}')
    page.evaluate('document.fonts.ready')
    page.screenshot(path=options.out, full_page=True)
    browser.close()
print(options.out)
