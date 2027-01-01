#!/usr/bin/env python3
"""Makes the lettering of the handmade decks: decks/letters/<name>.js, the ranks A to K as drawings.
As drawings they look the same in every browser, are quicker to draw than text, and need no font file.

    python3 tools/make-letters.py            all of them
    python3 tools/make-letters.py round      only these (the names are in SETS below)

To add one, give it a line in SETS: any font on https://fontsource.org with the SIL Open Font License.
Its figures should all be as tall as its capitals. Then add it to the credits in README.md. What else a line can have:
  figures   how many times as big to make the figures, when they're a little shorter than the capitals
  instead   letters to take for others, such as a capital O for a 0 that looks like something else
  rough     for a font with hundreds of little dents, to leave out those that nobody can see: how far beside
            the real edge a line may be (0.12 is about a tenth of a pixel on a phone)
  tall      how tall a capital is, when that's not the usual 22 of a card's 128

Needs: npm (to fetch the fonts), and pip install fonttools brotli
"""
import io, json, math, pathlib, subprocess, sys, tarfile, tempfile
from fontTools.pens.basePen import BasePen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

OUT = pathlib.Path(__file__).resolve().parent.parent / 'decks' / 'letters'
TALL = 22  # how tall a capital is, on a card of 88 x 128
LOW = 1.5  # how far a J or a Q may hang below the line (a figure a little more: 2.5)
# name: (font, weight, what its letters are like[, what else: see above])
SETS = {
    'round': ('fredoka', 600, 'round and friendly'),
    'soft': ('philosopher', 700, 'soft, a little art nouveau'),
    'book': ('abril-fatface', 400, 'fat and thin, like an old title page'),
    'splash': ('lilita-one', 400, 'fat and playful'),
    'vintage': ('josefin-sans', 700, 'geometric, from the 1920s'),
    'wood': ('bree-serif', 400, 'sturdy, with warm serifs'),
    'drafted': ('architects-daughter', 400, 'lettered by hand on a plan'),
    'snowy': ('quicksand', 700, 'light, with round ends'),
    'brushed': ('merienda', 700, 'written with a soft brush', {'figures': 1.12}),
    'warm': ('sansita', 800, 'full, with strokes that swell'),
    'witchy': ('mystery-quest', 400, 'with little curls'),
    'diver': ('righteous', 400, 'round and cut off straight, like on an old submarine'),
    'engraved': ('cinzel', 700, 'like the names on an old star map'),
    'gem': ('oxanium', 800, 'with cut corners'),
    'airy': ('nunito', 900, 'open and round'),
    'icy': ('kanit', 700, 'cut off clean, like blocks of ice'),
    'farm': ('alfa-slab-one', 400, 'as sturdy as a barn'),
    'painted': ('milonga', 400, 'painted with a fine brush'),
    'scribbled': ('gochi-hand', 400, "in a child's hand"),
    'desert': ('rakkas', 400, 'cut like Arabic lettering'),
    'juicy': ('shrikhand', 400, 'fat and slanted, as on a crate of fruit'),
    'circus': ('ribeye', 400, 'thick and thin, as on a fairground stall'),
    'bayou': ('spicy-rice', 400, 'plump and swaying'),
    'clock': ('bigshot-one', 400, 'thick and thin, with drops at the ends, like the figures on a clock'),
    'gothic': ('almendra', 700, 'written with a broad pen, as in an old manuscript', {'figures': 1.31}),
    'rocky': ('piedra', 400, 'broken out of rock'),
    'stage': ('limelight', 400, 'half thick, half thin, as over the door of an old theatre'),
    'camp': ('ranchers', 400, 'as on a hand-painted sign'),
    'space': ('gugi', 400, 'smooth, from the future'),
    'fairy': ('galindo', 400, 'round on top, like mushrooms'),
    'pixels': ('jersey-25', 400, 'made of squares, as in an old adventure game'),
    'alley': ('jersey-10', 400, 'made of big squares, as on a flickering sign'),
    'hoard': ('germania-one', 400, 'angular, as if struck into a coin'),
    'speedy': ('racing-sans-one', 400, 'leaning forward, as on a sports car'),
    'tubes': ('tilt-neon', 400, 'bent from glass tubes'),
    'stencil': ('saira-stencil-one', 400, "sprayed through a stencil, as on a band's cases"),
    'arcade': ('bungee-inline', 400, 'with a line of light in it'),
    'headline': ('rozha-one', 400, 'as black as a front page'),
    'clear': ('k2d', 700, 'cut straight and clean'),
    'festive': ('oleo-script', 700, 'as on a Christmas card'),
    'fresh': ('grandstander', 800, 'plump, and dancing a little'),
    'bubbly': ('cherry-bomb-one', 400, 'as round as bubbles'),
    'country': ('corben', 700, 'full and soft, as on a pot of jam'),
    'washed': ('caveat-brush', 400, 'painted with a round brush'),
    'scented': ('arima', 700, 'soft, with ends like petals'),
    'folded': ('foldit', 700, 'folded from strips of paper'),
    'grown': ('amarante', 400, 'art nouveau, as in wrought iron'),
    'tasty': ('bubblegum-sans', 400, 'as on a lemonade stand'),
    'twilight': ('federo', 400, 'slender, as on an old star chart'),
    'honeyed': ('overlock', 900, 'round at every end'),
    'kneaded': ('titan-one', 400, 'rolled from fat strips of clay'),
    'moonlit': ('yeseva-one', 400, 'soft, and a little proud'),
    'tropical': ('galada', 400, 'as on the menu of a beach bar'),
    'chiselled': ('caesar-dressing', 400, 'cut into stone', {'instead': {'0': 'O'}, 'rough': 0.12}),
    'warning': ('anton', 400, 'tall and heavy, as in a storm warning'),
    'feathered': ('lemon', 400, 'plump, with strokes like feathers'),
    'western': ('rye', 400, 'as over the door of a saloon'),
    'alehouse': ('new-rocker', 400, 'on the sign of an old inn'),
    'sketched': ('cabin-sketch', 700, 'sketched with a pencil', {'rough': 0.25}),
    'crate': ('carter-one', 400, 'painted on a crate of fruit'),
    'hewn': ('skranji', 700, 'hewn from a lump of coal', {'rough': 0.12}),
    'typed': ('courier-prime', 700, "typed, like a detective's report"),
    'spacecraft': ('aldrich', 400, 'square, as on the side of a spaceship'),
    'fingertip': ('itim', 400, 'written with a finger on a misty window'),
    'harbour': ('stardos-stencil', 700, 'stencilled, as on the crates in a harbour'),
    'sparkler': ('kaushan-script', 400, 'written in the air with a sparkler'),
    'legible': ('atkinson-hyperlegible', 700, "made for people who don't see well", {'instead': {'0': 'O'}, 'tall': 25}),
    'geometric': ('spartan', 800, 'drawn with a ruler and compasses'),
    'highway': ('overpass', 800, 'as on road signs'),
    'nightlight': ('comfortaa', 700, 'thin and round, with little light in them'),
    'addressed': ('sriracha', 400, 'written on an envelope by hand'),
    'mighty': ('rammetto-one', 400, 'as heavy as a dinosaur'),
    'concert': ('marko-one', 400, "with a flourish, as on a concert's programme"),
    'cosy': ('chelsea-market', 400, 'cut by hand, as for the sign over a little door', {'rough': 0.12}),
    'dial': ('dosis', 800, 'with round ends, as on the dial of a radio', {'instead': {'0': 'O'}}),
    'exhibit': ('old-standard-tt', 700, 'as on the label of something old behind glass'),
    'folk': ('gorditas', 700, 'plump, with soft feet, as if stitched on a blouse'),
    'groovy': ('caprasimo', 400, 'full and soft, as on a record sleeve of the 1970s', {'figures': 1.1}),
    'reed': ('aladin', 400, 'painted on a wall with a reed'),
    'pillowy': ('dynapuff', 700, 'as puffy as a pillow', {'figures': 1.04}),
    'spooky': ('creepster', 400, 'crooked, as on the poster of an old horror film', {'rough': 0.12}),
    'parade': ('ceviche-one', 400, 'heavy, and dancing down the street', {'figures': 1.04}),
    'breezy': ('lobster', 400, "written with a full brush, like a boat's name"),
    'nameboard': ('holtwood-one-sc', 400, "broad and sturdy, as on the board with a ship's name"),
    'charted': ('caudex', 700, 'as in an old manuscript, like the names on a chart'),
    'destination': ('jersey-15', 400, 'in squares, as on the front of a train'),
    'routed': ('national-park', 800, 'routed into wood, as on the signs along a trail'),
    'aloft': ('baloo-2', 800, 'round and full, as if there were air in them'),
    'snipped': ('paytone-one', 400, 'cut out of paper with a pair of scissors'),
    'iced': ('mogra', 400, 'written with icing, by hand', {'figures': 1.05}),
    'chrome': ('fugaz-one', 400, 'leaning forward, like the badge on an old car'),
    'marquee': ('bungee', 400, 'broad and upright, as on the board outside a cinema'),
    'jig': ('risque', 400, 'with little kicks at their ends, as if they danced'),
    'porch': ('arbutus', 400, 'as on the bill for a night of country music'),
    'sweetheart': ('lobster-two', 700, 'written with a soft pen, in a letter to somebody dear'),
}
LETTERS = 'A234567890JQK1'


class Pen(BasePen):
    """Writes a glyph down as an SVG path, in steps from one point to the next, `size` times as big."""

    def __init__(self, glyphs, size):
        """Start an empty path."""
        super().__init__(glyphs)
        self.size, self.d, self.at = size, [], (0, 0)

    def _to(self, letter, *points):
        """Add a step, with its points counted from where the pen is."""
        points = [(round(x * self.size, 1), round(-y * self.size, 1)) for x, y in points]
        self.d.append(letter + ' '.join(f'{x - self.at[0]:.1f} {y - self.at[1]:.1f}' for x, y in points))
        self.at = points[-1]

    def _moveTo(self, p):
        """Lift the pen and put it down here."""
        x, y = round(p[0] * self.size, 1), round(-p[1] * self.size, 1) + 0.0  # (which makes -0 a 0)
        self.d.append(f'M{x} {y}')
        self.at = self.start = (x, y)

    def _lineTo(self, p):
        """A straight line."""
        self._to('l', p)

    def _curveToOne(self, a, b, c):
        """A curve with two handles."""
        self._to('c', a, b, c)

    def _qCurveToOne(self, a, b):
        """A curve with one handle."""
        self._to('q', a, b)

    def _closePath(self):
        """Back to where it was put down."""
        self.d.append('z')
        self.at = self.start


class StraightPen(Pen):
    """Writes a glyph down in straight lines only, between the points that matter: `near` is how far beside the real edge they may be."""

    def __init__(self, glyphs, size, near):
        """Start an empty path."""
        super().__init__(glyphs, size)
        self.near = near / size

    def _moveTo(self, p):
        """Start a new line."""
        self.line = [p]

    def _lineTo(self, p):
        """Remember a point."""
        self.line.append(p)

    def _curveToOne(self, a, b, c):
        """Remember a few points on a curve with two handles."""
        o = self.line[-1]
        for t in (0.25, 0.5, 0.75, 1):
            u = 1 - t
            self.line.append(tuple(u**3 * o[i] + 3 * u * u * t * a[i] + 3 * u * t * t * b[i] + t**3 * c[i] for i in (0, 1)))

    def _qCurveToOne(self, a, b):
        """Remember a few points on a curve with one handle."""
        o = self.line[-1]
        for t in (1 / 3, 2 / 3, 1):
            self.line.append(tuple((1 - t) ** 2 * o[i] + 2 * t * (1 - t) * a[i] + t * t * b[i] for i in (0, 1)))

    def _closePath(self):
        """Write down what matters of the line. It's done in two halves, as it ends where it began."""
        line = self.line
        far = max(range(len(line)), key=lambda i: math.dist(line[i], line[0]))
        first, *others = fewer(line[: far + 1], self.near)[:-1] + fewer(line[far:] + line[:1], self.near)[:-1]
        if len(others) < 2:
            return  # (a speck that has nothing left)
        super()._moveTo(first)
        for p in others:
            super()._lineTo(p)
        super()._closePath()


def fewer(line, near):
    """The points of a line that are needed to stay this near to it: the ends, and the farthest one from those in between."""
    (ax, ay), (bx, by) = line[0], line[-1]
    long = math.dist(line[0], line[-1]) or 1
    off = [abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / long for x, y in line]
    far = max(range(len(line)), key=off.__getitem__)
    return fewer(line[: far + 1], near)[:-1] + fewer(line[far:], near) if off[far] > near else [line[0], line[-1]]


def short(d):
    """The same path with its numbers written as briefly as they can be."""
    return d.replace('.0', '').replace(' -', '-').replace('-0.', '-.').replace(' 0.', ' .').replace('l0.', 'l.').replace('q0.', 'q.').replace('c0.', 'c.')


def font_file(font, weight):
    """Fetch a font from npm, as bytes."""
    with tempfile.TemporaryDirectory() as folder:
        name = subprocess.run(['npm', 'pack', '--silent', f'@fontsource/{font}'], cwd=folder, check=True, capture_output=True, text=True).stdout.split()[-1]
        with tarfile.open(pathlib.Path(folder) / name) as t:
            assert b'SIL Open Font License' in t.extractfile('package/LICENSE').read(), f'{font} has another license'
            return t.extractfile(f'package/files/{font}-latin-{weight}-normal.woff2').read()


def height_of_capitals(ttf):
    """What the font says, unless it says nothing or its K is quite another height (as in Piedra)."""
    glyphs, k = ttf.getGlyphSet(), BoundsPen(ttf.getGlyphSet())
    glyphs[ttf.getBestCmap()[ord('K')]].draw(k)
    real = k.bounds[3]
    says = getattr(ttf['OS/2'], 'sCapHeight', 0) or real
    return says if abs(real / says - 1) < 0.1 else real


def strips(ttf, glyph):
    """The pieces that a colour font like Foldit puts a letter together from, the lowest first. Other fonts have none."""
    if 'COLR' not in ttf or ttf['COLR'].version != 1:
        return []
    colours = ttf['COLR'].table
    whole = next(r.Paint for r in colours.BaseGlyphList.BaseGlyphPaintRecord if r.BaseGlyph == glyph)
    return [p.Glyph for p in colours.LayerList.Paint[whole.FirstLayerIndex : whole.FirstLayerIndex + whole.NumLayers]]


def main():
    """Make the sets that are asked for."""
    names = sys.argv[1:] or list(SETS)
    unknown = [n for n in names if n not in SETS]
    if unknown:
        sys.exit(f"No lettering called {', '.join(unknown)}")
    OUT.mkdir(parents=True, exist_ok=True)
    for name in names:
        font, weight, like, *more = SETS[name]
        more = more[0] if more else {}
        ttf = TTFont(io.BytesIO(font_file(font, weight)))
        glyphs, names_of = ttf.getGlyphSet(), ttf.getBestCmap()
        high = more.get('tall', TALL)
        capitals = high / height_of_capitals(ttf)
        figures = capitals * more.get('figures', 1)
        lines = []
        for letter in LETTERS:
            size = capitals if letter in 'AJQK' else figures
            shape = names_of[ord(more.get('instead', {}).get(letter, letter))]
            glyph = glyphs[shape]
            bounds = BoundsPen(glyphs)
            glyph.draw(bounds)
            left, bottom = bounds.bounds[0], bounds.bounds[1] * size
            # In a tight column the next card hides what's below the line, and without its hook or its tail a J looks
            # like an I, a Q like an O and a 9 like a 0. So those are squeezed until they stand on it (a Q's sides a
            # little too).
            low = LOW if letter in 'JQ' else 2.5 if letter.isdigit() else 99
            tall = (high + LOW) / (high - bottom) if bottom < -low else 1
            wide = tall**0.5 if letter == 'Q' else 1
            # (a curl that sticks out on the left would come too near the card's edge)
            right = max(0, -left * wide - 2.5 / size)
            # (of folded paper, every second strip shows its back, which is a lighter one: a path of its own)
            pieces = [glyphs[g] for g in strips(ttf, shape)] or [glyph]
            sides = []
            for side in (pieces[::2], pieces[1::2]):
                pen = StraightPen(glyphs, size, more['rough']) if 'rough' in more else Pen(glyphs, size)
                for piece in side:
                    piece.draw(TransformPen(pen, (wide, 0, 0, tall, right, high / size * (1 - tall))))
                sides += [json.dumps(short(''.join(pen.d)))[1:-1]] if side else []
            lines.append(f"  {letter}: [{(glyph.width * wide + right) * size:.1f}, {', '.join(map(repr, sides))}],")
        about = f'// Ranks for a deck: {like}. Made by tools/make-letters.py from {font} (SIL Open Font License).\n// Each letter: [how far it is to the next, its path{' and a lighter one' * ('COLR' in ttf)}]. {high} tall, on a line at 0.\n'
        (OUT / f'{name}.js').write_text(about + 'export default {\n' + '\n'.join(lines) + '\n};\n')
        subprocess.run(['npx', 'prettier@3', '--write', str(OUT / f'{name}.js')], cwd=OUT.parent.parent, check=True, capture_output=True)
        print(f'{name}: {font} {weight}, {(OUT / f"{name}.js").stat().st_size} bytes')


if __name__ == '__main__':
    main()
