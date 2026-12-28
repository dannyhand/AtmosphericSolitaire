#!/usr/bin/env python3
"""After a change to the spade in icon.svg or favicon.svg: works out what depends on it, and writes that into them.

    python3 tools/Claude/icon-holes.py

Both are sheets of paper with holes, one on the other. The spade is the hole in the cream sheet ("cream"). The card has a
larger one, so that the cream shows all around, and the waves on it stop at its edge. A browser could work that out while
it draws (with a mask), but many other programs can't. So it's in the drawings as it is.

Needs: pip install numpy shapely
"""
import pathlib, re
import numpy as np
from shapely.geometry import LineString, Polygon
from shapely.geometry.polygon import orient

ROOT = pathlib.Path(__file__).resolve().parents[2]
WAVE = 44, 13, 34, 18  # how long half a wave is, how far its curve is pulled, from one line to the next, and the first one


def points(path):
    """An outline (M, C, H, V, L and Z, all with capitals) as many points close to each other."""
    at, out = None, []
    for command, numbers in re.findall(r'([MCHVLZ])([^MCHVLZ]*)', path):
        n = [float(x) for x in re.findall(r'-?(?:\d+\.?\d*|\.\d+)', numbers)]
        if command in 'ML':
            at = np.array(n[-2:])
        elif command in 'HV':
            at = np.array([n[0], at[1]] if command == 'H' else [at[0], n[0]])
        elif command == 'C':
            for i in range(0, len(n), 6):
                a, b, c, d = at, *np.array(n[i:i + 6]).reshape(3, 2)
                t = np.linspace(0, 1, 400)[1:, None]
                out += list((1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t ** 2 * c + t ** 3 * d)
                at = d
            continue
        if command != 'Z':
            out.append(at)
    return np.array(out)


def curves(p, near, start=None, end=None):
    """The fewest curves that stay this near to a row of points: each is its two handles and its end."""
    unit = lambda v: v / np.hypot(*v)  # (this way, but 1 long)
    start = unit(p[1] - p[0]) if start is None else start
    end = unit(p[-2] - p[-1]) if end is None else end
    way = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))])
    t = way / way[-1]
    for _ in range(30):
        # the best lengths for the handles, and then the best place on the curve for each point
        b = np.array([(1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t ** 2, t ** 3]).T
        a = np.stack([b[:, 1, None] * start, b[:, 2, None] * end], 2)
        rest = p - (b[:, 0] + b[:, 1])[:, None] * p[0] - (b[:, 2] + b[:, 3])[:, None] * p[-1]
        long = np.linalg.lstsq(a.reshape(-1, 2), rest.reshape(-1), rcond=None)[0]
        if min(long) <= 0:
            long = [way[-1] / 3] * 2
        q = np.array([p[0], p[0] + start * long[0], p[-1] + end * long[1], p[-1]])
        off = b @ q - p
        d1 = 3 * ((1 - t) ** 2)[:, None] * (q[1] - q[0]) + 6 * ((1 - t) * t)[:, None] * (q[2] - q[1]) + 3 * (t ** 2)[:, None] * (q[3] - q[2])
        t = np.clip(t - (off * d1).sum(1) / np.maximum((d1 ** 2).sum(1), 1e-9), 0, 1)
    far = np.hypot(*off.T)
    if far.max() <= near or len(p) < 8:
        return [q[1:]]
    i = min(max(int(far.argmax()), 3), len(p) - 4)
    along = unit(p[i + 1] - p[i - 1])
    return curves(p[:i + 1], near, start, -along) + curves(p[i:], near, along, end)


def larger(spade, by, wide, places):
    """The outline of a spade that's so much larger all around. Its left half is the right one, mirrored."""
    ring = np.array(orient(Polygon(points(spade)).buffer(by, quad_segs=300)).exterior.coords)[:-1]
    middle, top, bottom = wide / 2, ring[:, 1].min(), ring[:, 1].max()
    nearest = lambda x, y: int(np.hypot(ring[:, 0] - x, ring[:, 1] - y).argmin())  # (the point that's nearest to there)
    ring = np.roll(ring, -nearest(middle, top), 0)
    right = ring[ring[:, 1] > bottom - 1e-6, 0].max()  # where the foot's lower edge ends
    half = np.concatenate([[[middle, top]], ring[1:nearest(right, bottom) + 1]])
    # where it has a corner, one row of curves ends and the next one begins
    ways = np.diff(half, axis=0)
    turns = np.abs(np.angle(np.exp(1j * np.diff(np.arctan2(ways[:, 1], ways[:, 0])))))
    corners = [0, *(np.flatnonzero(turns > 0.3) + 1), len(half) - 1]
    parts = [c for a, b in zip(corners, corners[1:]) for c in curves(half[a:b + 1], 0.6 * 10 ** -places)]
    there = lambda x, y: f'{round(x, places):g} {round(y, places):g}'  # (a place, as short as can be)
    mirror = lambda x, y: there(wide - x, y)  # (the same one on the other side)
    down = ''.join('C' + ' '.join(there(*at) for at in c) for c in parts)
    ends = [half[0], *(c[2] for c in parts)]
    up = ''.join('C' + ' '.join(mirror(*at) for at in (c[1], c[0], ends[i])) for i, c in reversed(list(enumerate(parts))))
    return f'M{there(middle, top)}{down}H{round(wide - right, places):g}{up}Z'


def waves(hole, wide):
    """The card's waves, one line under the other, but for where the hole is."""
    long, pull, apart, y = WAVE
    out = ''
    inside = Polygon(points(hole))
    while y < wide:
        x = np.arange(-20, wide + 20, 0.05)
        n, t = np.divmod((x + 20) / long, 1)
        line = LineString(np.array([x, y + np.where(n % 2, -2, 2) * pull * t * (1 - t)]).T)
        for piece in getattr(line.difference(inside), 'geoms', [line.difference(inside)]):
            start, end = piece.coords[0][0], piece.coords[-1][0]
            at = start
            while at < end - 0.01:
                n, t = divmod((at + 20) / long + 1e-9, 1)
                to = min(end, (n + 1) * long - 20)
                u, side = (to + 20) / long - n, -2 if n % 2 else 2
                high = lambda t: y + side * pull * t * (1 - t)  # (the line's height there)
                bend = high(t) + side * pull * (1 - 2 * t) * (u - t) / 2
                out += (f'M{at:.4g} {high(t):.4g}' if at == start else '') + f'Q{(at + to) / 2:.4g} {bend:.4g} {to:.4g} {high(u):.4g}'
                at = to
        y += apart
    return out


for file, by, wide, places in (('icon.svg', 18, 512, 1), ('favicon.svg', 2.3, 32, 2)):
    svg = (ROOT / file).read_text()
    spade = re.search(r'id="cream"[^>]*? d="[^"Z]*Z\s*(M[^"]*)"', svg)[1]
    hole = larger(spade, by, wide, places)
    svg = re.sub(r'(id="card"[^>]*? d="[^"Z]*Z\s*)M[^"]*"', lambda m: f'{m[1]}{hole}"', svg)
    svg = re.sub(r'(id="on-cream"[^>]*? d="[^"Z]*Z\s*)M[^"]*"', lambda m: f'{m[1]}{hole}"', svg)
    svg = re.sub(r'(id="waves"[^>]*? d=")[^"]*"', lambda m: f'{m[1]}{waves(hole, wide)}"', svg)
    (ROOT / file).write_text(svg)
    print(f'{file}: a hole of {hole.count("C")} curves, {len(svg.encode()) / 1024:.1f} KB in all')
