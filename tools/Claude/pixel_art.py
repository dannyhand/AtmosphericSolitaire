#!/usr/bin/env python3
"""Drawing pixel art for a deck, as rows of characters that pixels() and dots() in decks/kit.js can read. (The courts
of Night Walk, Seaside Station, After the Rain and Alleycat were drawn with it. The backs of the first two
and the last are the themes' own scenes: see small-scene.py, and alley-cats.py for the cats.)

    python3 tools/Claude/pixel_art.py picture.png          a picture as rows, and its colours, from dark to light
    python3 tools/Claude/pixel_art.py picture.png -n 12    with only 12 colours (26 without it)
    python3 tools/Claude/pixel_art.py picture.png -w 78    made 78 pixels wide first

Or from a script of your own, with shapes put on a grid: ovals and polygons for a body first, then lines, eyes and
a hat over them. Drawing it that way, and changing a number at a time, goes better than typing the rows.

    import sys; sys.path.insert(0, 'tools/Claude')
    from pixel_art import HATS, Grid, look
    fish = Grid(40, 47)
    fish.oval(20, 24, 12, 8, '#')          # the suit's colour
    fish.oval(14, 22, 2, 2, 'o')           # a hole, in the card's own
    fish.rows(8, 4, HATS['cap'])           # what it wears: cap, tiara, small tiara or crown
    look([fish], '/tmp/fish.png')          # in a light suit and a red one
    print(fish.text())                     # the rows for the deck's file

What the characters stand for in look(): # the suit's colour, + half of it, o the card's own colour, g gold, f half
of that, and a dot for nothing.

Needs: pip install pillow
"""
import argparse, math, string
from PIL import Image

# What a jack, a queen and a king wear, for Grid.rows(): on the station's and the rainy road's court
HATS = {
    'cap': """
................fffff
..............fffgff.
.............fffgff..
............fffgff...
.....ggggg..ffgff....
...ggggggggg.gff.....
..gggggggggggggg.....
.ggggggggggggggggg...
.gggggggggggggggggg..
oooooooooooooooooooo.
gggggggggggggggggggg.""",
    'tiara': """
........gg........
.......gggg.......
..g....gggg....g..
.ggg..ggoogg..ggg.
..ggg.ggoogg.ggg..
..gggggggggggggg..
..ggoggoggoggogg..
...gggggggggggg...""",
    'small tiara': """
......gg......
.g...gggg...g.
ggg..goog..ggg
.gggggoogggggg
.gggggggggggg.
.ggoggooggogg.
..gggggggggg..""",
    'crown': """
g........gg........g
gg......gggg......gg
ggg.....gggg.....ggg
gggg...gggggg...gggg
ggggg.gggggggg.ggggg
gggggggggggggggggggg
gggggggggggggggggggg
gggooggggooggggooggg
gggooggggooggggooggg
gggggggggggggggggggg""",
}


class Grid:
    """A drawing of `w` by `h` characters. Places are in pixels from the top left, and may lie in between."""

    def __init__(self, w, h, ch='.'):
        """An empty one."""
        self.w, self.h = w, h
        self.g = [[ch] * w for _ in range(h)]

    def put(self, x, y, ch):
        """One pixel (nothing happens outside the drawing)."""
        x, y = math.floor(x), math.floor(y)
        if 0 <= x < self.w and 0 <= y < self.h:
            self.g[y][x] = ch

    def where(self, there, ch, only=None):
        """Every pixel for which `there` says yes, given its middle. `only`: just those that have one of these characters."""
        for y in range(self.h):
            for x in range(self.w):
                if (only is None or self.g[y][x] in only) and there(x + 0.5, y + 0.5):
                    self.g[y][x] = ch

    def oval(self, cx, cy, rx, ry, ch, turn=0, only=None):
        """An oval around cx, cy, turned by some degrees."""
        c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn))
        self.where(lambda x, y: (((x - cx) * c + (y - cy) * s) / rx) ** 2 + (((y - cy) * c - (x - cx) * s) / ry) ** 2 <= 1, ch, only)

    def poly(self, points, ch, only=None):
        """A shape with these corners."""

        def inside(x, y):
            """Whether a place is in it: a line from there crosses its sides an odd number of times."""
            odd = False
            for (ax, ay), (bx, by) in zip(points, points[1:] + points[:1]):
                if (ay > y) != (by > y) and x < ax + (bx - ax) * (y - ay) / (by - ay):
                    odd = not odd
            return odd

        self.where(inside, ch, only)

    def box(self, x, y, w, h, ch, only=None):
        """A rectangle, from its top left corner."""
        self.where(lambda a, b: x <= a < x + w and y <= b < y + h, ch, only)

    def line(self, points, ch, thick=1, only=None):
        """A line from point to point."""

        def near(x, y):
            """Whether a place is on it."""
            for (ax, ay), (bx, by) in zip(points, points[1:]):
                long = (bx - ax) ** 2 + (by - ay) ** 2 or 1
                t = max(0, min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / long))
                if math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)) <= thick / 2:
                    return True
            return False

        self.where(near, ch, only)

    def rows(self, x, y, text, skip='. '):
        """Something that's in rows already, such as a hat, with its top left corner here."""
        for j, row in enumerate(text.strip('\n').split('\n')):
            for i, ch in enumerate(row):
                if ch not in skip:
                    self.put(x + i, y + j, ch)

    def text(self):
        """The drawing as rows, for the deck's file."""
        return '\n'.join(''.join(row) for row in self.g)


def look(grids, out, big=9, card='#0e1e31', inks=('#e4f3f6', '#ff7a86'), gold='#f5d488'):
    """A picture of some drawings side by side, a row for each colour of the suits, as they'd be on such a card."""

    def rgb(colour):
        """A colour's three numbers."""
        return tuple(int(colour[i : i + 2], 16) for i in (1, 3, 5))

    def mix(a, b, much):
        """Two colours mixed, with so much of the second."""
        return tuple(round(p * (1 - much) + q * much) for p, q in zip(a, b))

    face, gold = rgb(card), rgb(gold)
    w, h = max(g.w for g in grids) * big + 10, max(g.h for g in grids) * big + 10
    sheet = Image.new('RGB', (w * len(grids), h * len(inks)), (60, 60, 60))
    for j, ink in enumerate(map(rgb, inks)):
        panel = mix(face, ink, 0.14)
        paints = {'#': ink, '+': mix(panel, ink, 0.5), 'o': face, 'g': gold, 'f': mix(panel, gold, 0.55)}
        for i, g in enumerate(grids):
            small = Image.new('RGB', (g.w, g.h))
            small.putdata([paints.get(ch, panel) for row in g.g for ch in row])
            sheet.paste(small.resize((g.w * big, g.h * big), Image.NEAREST), (i * w, j * h))
    sheet.save(out)


def from_picture(picture, colours=26):
    """A picture as rows of letters, and the colours they stand for: a is the darkest."""
    few = picture.convert('RGB').quantize(colours, method=Image.Quantize.MEDIANCUT, kmeans=12, dither=Image.Dither.NONE)
    palette, dots = few.getpalette(), list(few.tobytes())
    # those that are in it, from dark to light
    used = sorted(set(dots), key=lambda n: sum(palette[n * 3 : n * 3 + 3]))
    letter = {n: string.ascii_letters[i] for i, n in enumerate(used)}
    rows = [''.join(letter[n] for n in dots[y * few.width : (y + 1) * few.width]) for y in range(few.height)]
    return rows, ['#%02x%02x%02x' % tuple(palette[n * 3 : n * 3 + 3]) for n in used]


if __name__ == '__main__':
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument('picture')
    args.add_argument('-n', '--colours', type=int, default=26, help='how many (52 at the most)')
    args.add_argument('-w', '--width', type=int, help='make it this wide first')
    options = args.parse_args()
    im = Image.open(options.picture).convert('RGB')
    if options.width:
        im = im.resize((options.width, round(im.height * options.width / im.width)), Image.BOX)
    rows, found = from_picture(im, min(52, options.colours))
    print(' '.join(found), *rows, sep='\n')
