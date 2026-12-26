#!/usr/bin/env python3
"""Many pictures as one, with their names over them, to look at together. For example the menu at every size,
from the pictures that tests/play.py saved:

    python3 tests/play.py sizes --pictures pics
    python3 tools/Claude/contact-sheet.py menus.png pics/_*-menu.png

Options: --high 430 (how high each is), --wide 2400 (when to start a new row).
"""
import argparse, os.path, pathlib
from PIL import Image
from game import sheet

args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('out', type=pathlib.Path)
args.add_argument('pictures', type=pathlib.Path, nargs='+')
args.add_argument('--high', type=int, default=430)
args.add_argument('--wide', type=int, default=2400)
options = args.parse_args()
names = [p.stem for p in options.pictures]
# what all the names start and end with says nothing
start = len(os.path.commonprefix(names)) if len(names) > 1 else 0
end = len(os.path.commonprefix([n[start:][::-1] for n in names])) if len(names) > 1 else 0
row = [(n[start : len(n) - end], Image.open(p).convert('RGB')) for n, p in zip(names, options.pictures)]
sheet([row], high=options.high, wide=options.wide).save(options.out)
print(options.out)
