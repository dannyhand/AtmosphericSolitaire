// What the handmade decks share: ways to put a drawing together, a few kinds of
// suits, and what jacks, queens and kings wear.

// ---------------- backs ----------------
/**
 * A drawing of half a back, and the same again turned upside down: it looks the same both ways up.
 * (Its second half lies over the first. When they overlap, use it once for each layer, with another id.)
 */
export const twoWay = (half, id = 'half') =>
  `<g id="${id}">${half}</g><use href="#${id}" transform="rotate(180 44 64)"/>`;
/** A drawing of a card's left side, and its mirror image on the right. */
export const both = (side) => `${side}<g transform="matrix(-1 0 0 1 88 0)">${side}</g>`;
/** A whole back: `inside` on a field of c.back (or another fill), in a border of the card's own colour. */
export const back = (c, inside, { defs = '', field = c.back } = {}) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 128"><defs><clipPath id="in"><rect x="5" y="5" width="78" height="118" rx="4"/></clipPath>${defs}</defs>` +
  `<rect width="88" height="128" fill="${c.face}"/><g clip-path="url(#in)"><rect x="5" y="5" width="78" height="118" fill="${field}"/>${inside}</g></svg>`;
/** `n` copies of a drawing around 0,0, or a part of the way round (from and to in degrees). */
export const around = (n, drawing, from = 0, to = 360) =>
  Array.from({ length: n }, (_, i) => {
    const deg = from + ((to - from) * i) / (to - from === 360 ? n : n - 1);
    return `<g transform="rotate(${+deg.toFixed(2)})">${typeof drawing === 'function' ? drawing(i) : drawing}</g>`;
  }).join('');
/** A closed path around 0,0 whose distance to it goes in and out: r far, `deep` more and less, n times. */
export function wavy(r, deep, n, steps = n * 8) {
  let d = '';
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const far = r + deep * Math.cos(a * n);
    d += `${i ? 'L' : 'M'}${(Math.sin(a) * far).toFixed(1)} ${(-Math.cos(a) * far).toFixed(1)}`;
  }
  return `${d}Z`;
}

// ---------------- pixel art ----------------
/**
 * The pixels of a drawing in as few rectangles as is easy, as [x, y, width, height]. `is` says of a character
 * whether it's one of these, and `hides` whether something is painted over it later: a rectangle may lie under those.
 */
function blocks(rows, is, hides = () => false) {
  const list = [];
  // those that end at the row above, by where they start and how wide they are
  let above = new Map();
  rows.forEach((row, y) => {
    const now = new Map();
    for (let x = 0; x < row.length; x++) {
      if (!is(row[x])) continue;
      let wide = 1;
      for (let n = 1; is(row[x + n]) || hides(row[x + n]); n++) if (is(row[x + n])) wide = n + 1;
      const key = `${x} ${wide}`;
      let block = above.get(key);
      if (block) block[3]++;
      else list.push((block = [x, y, wide, 1]));
      now.set(key, block);
      x += wide - 1;
    }
    above = now;
  });
  return list;
}
/**
 * A picture from rows of characters, each a pixel of 1 x 1: `paints` says how each character is painted (as SVG
 * attributes), and any other is a hole. `solid` when no paint lets anything through: then it takes fewer shapes.
 */
export function pixels(rows, paints, solid = false) {
  const order = Object.keys(paints);
  return order
    .map((ch, i) => {
      const later = new Set(solid ? order.slice(i + 1) : []);
      const d = blocks(
        rows,
        (c) => c === ch,
        (c) => later.has(c)
      )
        // (a little over the next one, so no light shows between them)
        .map(([x, y, w, h]) => `M${x} ${y}h${w + 0.04}v${h + 0.04}h-${w + 0.04}z`)
        .join('');
      return d && `<path ${paints[ch]} d="${d}"/>`;
    })
    .join('');
}
/** The path of one kind of pixel (#), `size` big, with the first at x, y. */
export function dots(rows, size, x = 0, y = 0) {
  // a number, as short as it can be written
  const f = (v) => +v.toFixed(2);
  return blocks(rows, (c) => c === '#')
    .map(
      ([i, j, w, h]) =>
        `M${f(x + i * size)} ${f(y + j * size)}h${f(w * size)}v${f((h + 0.03) * size)}h${f(-w * size)}z`
    )
    .join('');
}

// ---------------- suits ----------------
// each a list of four: diamonds, hearts, spades, clubs, about 28 across around 0,0
/** Plump ones with round corners. */
export const SOFT = [
  'M-2-14Q0-16.4 2-14L11.4-2Q12.9 0 11.4 2L2 14Q0 16.4-2 14L-11.4 2Q-12.9 0-11.4-2Z',
  'M0 14.6C-2.6 14.6-14.6 5.4-14.6-4.4C-14.6-10-10.9-13.6-7-13.6C-3.8-13.6-1.3-11.9 0-9.3C1.3-11.9 3.8-13.6 7-13.6C10.9-13.6 14.6-10 14.6-4.4C14.6 5.4 2.6 14.6 0 14.6Z',
  'M0-15.2C1.5-15.2 2.3-13.4 3.4-12C6.6-7.9 14.2-3.4 14.2 3.9C14.2 8.7 10.8 11 7.5 11C5.2 11 3.2 10 2 8.4C2.2 10.5 3.3 12 4.7 12.9C5.9 13.7 5.3 15 4 15H-4C-5.3 15-5.9 13.7-4.7 12.9C-3.3 12-2.2 10.5-2 8.4C-3.2 10-5.2 11-7.5 11C-10.8 11-14.2 8.7-14.2 3.9C-14.2-3.4-6.6-7.9-3.4-12C-2.3-13.4-1.5-15.2 0-15.2Z',
  'M0-15.2C4-15.2 6.9-12 6.9-8.3C6.9-6.5 6.2-4.9 5.1-3.7C5.9-4 6.8-4.2 7.7-4.2C11.5-4.2 14.4-1.2 14.4 2.6C14.4 6.4 11.4 9.4 7.6 9.4C5.3 9.4 3.3 8.3 2.1 6.7C2.2 9.6 3.3 11.8 4.7 12.8C5.9 13.6 5.3 15 4 15H-4C-5.3 15-5.9 13.6-4.7 12.8C-3.3 11.8-2.2 9.6-2.1 6.7C-3.3 8.3-5.3 9.4-7.6 9.4C-11.4 9.4-14.4 6.4-14.4 2.6C-14.4-1.2-11.5-4.2-7.7-4.2C-6.8-4.2-5.9-4-5.1-3.7C-6.2-4.9-6.9-6.5-6.9-8.3C-6.9-12-4 -15.2 0-15.2Z',
];
/** A suit's symbol from a list like that. */
export const shape = (list, suit) => `<path class="pip" d="${list[suit]}"/>`;

// ---------------- what they wear ----------------
const HATS = {
  // a cap with a feather
  11: '<path class="k-soft" d="M5-9C8-17 16-23 26-23C25-15 18-8 9-5Z"/><path d="M-15 .5C-19-5-14-12.5-4-13C7-13.5 15-9 16-3C16.3 0 14 1 10 .8C2 .4-7-.6-15 .5Z"/>',
  // a tiara: three points on a curved band, and a gem in the middle one
  12: '<path d="M0-20.5C2.5-16 6-13.5 6-7H-6C-6-13.5-2.5-16 0-20.5ZM-10.5-14.5C-8-12-6.8-10-6.7-6L-11.5-4C-12.3-8.5-12-11.5-10.5-14.5ZM10.5-14.5C8-12 6.8-10 6.7-6L11.5-4C12.3-8.5 12-11.5 10.5-14.5Z"/><path d="M-16 1.5C-13-6-7-8.5 0-8.5S13-6 16 1.5C11-2.5 5.5-4 0-4S-11-2.5-16 1.5Z"/><circle cx="-15.5" cy="-6" r="1.7"/><circle cx="15.5" cy="-6" r="1.7"/><circle class="k-cut" cx="0" cy="-12.2" r="2"/>',
  // a crown
  13: '<path d="M-14 0L-17-13.5L-8.5-7L0-17L8.5-7L17-13.5L14 0C5 2.5-5 2.5-14 0Z"/><circle cx="-17.5" cy="-15" r="2.2"/><circle cx="17.5" cy="-15" r="2.2"/><circle cx="0" cy="-19" r="2.5"/>',
};
/** What a jack, queen or king has on its head: `size` times 30 wide, standing on x, y, leaning over by `lean` degrees. */
export const hat = (rank, x, y, size = 1, lean = 0) =>
  `<g class="k-gold" transform="translate(${x} ${y}) rotate(${lean}) scale(${size})">${HATS[rank]}</g>`;

// ---------------- paths ----------------
/** A circle as a path, so that many can be one drawing. */
export const round = (x, y, r) =>
  `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
/** A ring of `n` little arcs around 0,0, like the edge of a shell: a path to draw as a line. */
export function scallops(r, n) {
  // where the i-th arc starts
  const at = (i) => {
    const a = (i / n) * Math.PI * 2;
    return `${(Math.sin(a) * r).toFixed(1)} ${(-Math.cos(a) * r).toFixed(1)}`;
  };
  const wide = (Math.PI * r) / n;
  return `M${at(0)}${Array.from({ length: n }, (_, i) => `A${wide.toFixed(1)} ${wide.toFixed(1)} 0 0 1 ${at(i + 1)}`).join('')}`;
}
/**
 * The same path somewhere else: moved to x, y, turned by `deg` and `size` times as big. Many copies
 * of a leaf can so be one path, which is quicker to draw. (For paths with absolute steps and
 * points only: M, L, C, Q, Z.)
 */
export function stamp(d, x, y, deg = 0, size = 1) {
  const a = (deg * Math.PI) / 180;
  const cos = Math.cos(a) * size;
  const sin = Math.sin(a) * size;
  return d.replace(/(-?[\d.]+)[ ,]*(-?[\d.]+)/g, (_, px, py) => {
    const nx = (x + px * cos - py * sin).toFixed(1);
    const ny = (y + px * sin + py * cos).toFixed(1);
    return `${nx} ${ny} `;
  });
}
/** A closed path that goes smoothly past a list of points [x, y]. */
export function smooth(points) {
  // halfway between a point and the one before it
  const half = (i) => {
    const [a, b] = [points.at(i - 1), points[i]];
    return `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
  };
  return `M${half(0)}${points.map((p, i) => `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${half((i + 1) % points.length)}`).join('')}Z`;
}
/**
 * A long shape around a curved line, like a tail or a tentacle: a closed path. The line goes smoothly
 * through `points`, each [x, y, half its width there]. n: how many steps from one to the next.
 */
export function ribbon(points, n = 5) {
  // the i-th point, or the last one there is
  const at = (i) => points[Math.max(0, Math.min(points.length - 1, i))];
  const one = [];
  const other = [];
  for (let i = 0; i < points.length - 1; i++)
    for (let k = i ? 1 : 0; k <= n; k++) {
      const t = k / n;
      const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      // where the line is at this step, how wide, and which way it goes
      const now = [0, 1, 2].map(
        (j) =>
          b[j] +
          (t * (c[j] - a[j]) +
            t * t * (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) +
            t * t * t * (3 * (b[j] - c[j]) + d[j] - a[j])) /
            2
      );
      const [dx, dy] = [0, 1].map(
        (j) =>
          c[j] -
          a[j] +
          2 * t * (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) +
          3 * t * t * (3 * (b[j] - c[j]) + d[j] - a[j])
      );
      const far = Math.max(now[2], 0) / (Math.hypot(dx, dy) || 1);
      one.push([now[0] - dy * far, now[1] + dx * far]);
      other.unshift([now[0] + dy * far, now[1] - dx * far]);
    }
  return smooth([...one, ...other]);
}
/** The outline of a path as points [x, y], `n` on each curve. (For one closed shape with absolute M, L, H, V, C, Q, Z.) */
export function outline(d, n = 8) {
  const points = [];
  for (const [, step, rest] of d.matchAll(/([A-Z])([^A-Z]*)/g)) {
    const p = (rest.match(/-?(\d*\.\d+|\d+)/g) ?? []).map(Number);
    const from = points.at(-1);
    if (step === 'H') points.push([p[0], from[1]]);
    else if (step === 'V') points.push([from[0], p[0]]);
    else if (p.length === 2) points.push(p);
    else if (p.length) {
      const handles = [from];
      for (let i = 0; i < p.length; i += 2) handles.push([p[i], p[i + 1]]);
      for (let k = 1; k <= n; k++) {
        // halfway (or k/n of the way) between each two handles, and again, until one point is left
        let left = handles;
        while (left.length > 1)
          left = left.slice(1).map((b, i) => b.map((to, j) => left[i][j] + ((to - left[i][j]) * k) / n));
        points.push(left[0]);
      }
    }
  }
  return points;
}
/** The part of such an outline between two heights, as a path. Or, with 0 for `axis`, between two x's. */
export function slice(points, from, to, axis = 1) {
  // what's left of a list of points on one side of a line straight across
  const cut = (list, at, side) =>
    list.flatMap((p, i) => {
      const before = list.at(i - 1);
      const [here, there] = [p, before].map((q) => (q[axis] - at) * side >= 0);
      // where the way from the point before crosses that line
      const edge = () =>
        p.map((v, j) => before[j] + ((v - before[j]) * (at - before[axis])) / (p[axis] - before[axis]));
      return [...(here !== there ? [edge()] : []), ...(here ? [p] : [])];
    });
  const left = cut(cut(points, from, 1), to, -1);
  return left.length ? `M${left.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}Z` : '';
}
/** The points of a line that are needed to stay this near to it: its ends, and the farthest one from those in between. */
function fewer(line, near) {
  const [[ax, ay], [bx, by]] = [line[0], line.at(-1)];
  const long = Math.hypot(bx - ax, by - ay);
  const off = line.map(([x, y]) =>
    long ? Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / long : Math.hypot(x - ax, y - ay)
  );
  const far = off.indexOf(Math.max(...off));
  return off[far] > near
    ? [...fewer(line.slice(0, far + 1), near).slice(0, -1), ...fewer(line.slice(far), near)]
    : [line[0], line.at(-1)];
}
/**
 * The parts of some lines, each a list of points, that lie inside such an outline: a path to draw as a line.
 * (It has only as many points as it needs, however many the lines have to be cut off neatly.)
 */
export function within(points, lines) {
  /** Whether a point is inside: a line from there to the left crosses the outline an odd number of times. */
  const inside = ([x, y]) =>
    points.reduce((is, [px, py], i) => {
      const [bx, by] = points.at(i - 1);
      return py > y !== by > y && x > bx + ((px - bx) * (y - by)) / (py - by) ? !is : is;
    }, false);
  return lines
    .flatMap((line) => {
      // what's inside, in one or more pieces
      const pieces = [];
      let down = false;
      for (const p of line) {
        const is = inside(p);
        if (is && !down) pieces.push([]);
        if (is) pieces.at(-1).push(p);
        down = is;
      }
      return pieces;
    })
    .map(
      (piece) =>
        // (a single point draws nothing, but says that it's inside)
        `M${(piece.length > 1 ? fewer(piece, 0.04) : piece)
          .map((p) => p.map((v) => v.toFixed(1)).join(' '))
          .join('L')}`
    )
    .join('');
}
/** A star around 0,0 with `n` points, `r` far and `inner` between them: a closed path. */
export const star = (n, r, inner, turn = 0) =>
  `M${Array.from({ length: n * 2 }, (_, i) => {
    const a = ((turn + (i * 180) / n) * Math.PI) / 180;
    const far = i % 2 ? inner : r;
    return `${(Math.sin(a) * far).toFixed(1)} ${(-Math.cos(a) * far).toFixed(1)}`;
  }).join('L')}Z`;
