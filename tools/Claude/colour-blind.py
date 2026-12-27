#!/usr/bin/env python3
"""A picture as people with each kind of colour blindness see it, and in greys, side by side: can the red suits
still be told from the black ones? (Color-safe is made for that, and it has to work in every theme.)

    python3 tools/Claude/phones.py table.png color-safe seaside
    python3 tools/Claude/colour-blind.py out.png table.png

The colours are worked out as in Machado, Oliveira and Fernandes (2009), for people who lack one of the three
kinds of colour receptors altogether. Most who are colour-blind see a little more than this.
"""
import argparse, pathlib
from PIL import Image, ImageDraw, ImageFilter

KINDS = {
    'as it is': None,
    'no red (protanopia)': [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
    'no green (deuteranopia)': [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
    'no blue (tritanopia)': [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
    'greys': [[0.2126, 0.7152, 0.0722]] * 3,
}

args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('out', type=pathlib.Path)
args.add_argument('picture', type=pathlib.Path)
options = args.parse_args()


def seen(matrix):
    """A filter that turns every colour into the one that's seen instead: worked out with amounts of light."""

    def colour(*rgb):
        """The same for one colour, from 0 to 1."""
        light = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in rgb]
        mixed = [min(1, max(0, sum(m * l for m, l in zip(row, light)))) for row in matrix]
        return [12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055 for c in mixed]

    return ImageFilter.Color3DLUT.generate(33, colour)


picture = Image.open(options.picture).convert('RGB')
wide, high = picture.size
# next to each other, or a wide picture's below each other
step = (wide + 8, 0) if high >= wide else (0, high + 28)
out = Image.new('RGB', (wide + step[0] * (len(KINDS) - 1), high + 20 + step[1] * (len(KINDS) - 1)), '#777777')
for i, (name, matrix) in enumerate(KINDS.items()):
    x, y = step[0] * i, step[1] * i
    ImageDraw.Draw(out).text((x + 4, y + 4), name, fill='white')
    out.paste(picture.filter(seen(matrix)) if matrix else picture, (x, y + 20))
out.save(options.out)
print(options.out)
