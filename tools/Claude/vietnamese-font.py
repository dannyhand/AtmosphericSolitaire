#!/usr/bin/env python3
"""Makes fonts/lexend.woff2, the font for Vietnamese (Outfit lacks its letters): Lexend, with only what the game needs.

    python3 tools/Claude/vietnamese-font.py                 fetches Lexend from Google's fonts on GitHub
    python3 tools/Claude/vietnamese-font.py Lexend.ttf      from a copy on this computer

It keeps the letters of Vietnamese and of Western Europe, and the weights from 400 on. For another language whose letters
Outfit lacks, look at which fonts have them, beside Outfit, before taking this one.

Needs: pip install fonttools brotli
"""
import argparse, pathlib, urllib.request, io
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = pathlib.Path(__file__).resolve().parents[2]
FROM = 'https://raw.githubusercontent.com/google/fonts/main/ofl/lexend/'
# Latin with its accents, the letters that only Vietnamese has, and the punctuation that the texts use
LETTERS = [*range(0x20, 0x7F), *range(0xA0, 0x180), 0x1A0, 0x1A1, 0x1AF, 0x1B0, *range(0x300, 0x32A), *range(0x1EA0, 0x1EFA), *range(0x2010, 0x2027), 0x20AB, 0x2039, 0x203A, 0x2212]
args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('font', nargs='?', type=pathlib.Path, help='Lexend as a .ttf with all its weights')
options = args.parse_args()


def fetch(name):
    """A file of Lexend's, from GitHub."""
    return urllib.request.urlopen(FROM + name).read()


font = TTFont(io.BytesIO(options.font.read_bytes() if options.font else fetch('Lexend%5Bwght%5D.ttf')))
how = subset.Options(flavor='woff2', layout_features=['kern', 'mark', 'mkmk', 'ccmp', 'locl', 'liga', 'tnum'], name_IDs=['*'])
maker = subset.Subsetter(how)
maker.populate(unicodes=LETTERS)
maker.subset(font)
font = instancer.instantiateVariableFont(font, {'wght': (400, 400, 900)})
font.flavor = 'woff2'
out = ROOT / 'fonts' / 'lexend.woff2'
font.save(out)
if not options.font:
    (ROOT / 'fonts' / 'lexend-LICENSE.txt').write_bytes(fetch('OFL.txt'))
print(f'{out.relative_to(ROOT)}: {out.stat().st_size / 1024:.0f} KB, {len(font.getBestCmap())} letters')
