// Prism: everything that glitters in all colours. The court is a cut diamond, a hummingbird
// and a chameleon, the suits have facets, splinters of light lie around the aces, and the
// back is a crystal in the middle of a kaleidoscope.
import letters from './letters/clear.js';
import { SOFT, back, both, hat, outline, ribbon, stamp, star } from './kit.js';

// ---------------- the suits ----------------
/** The part of an outline that's seen from 0,0 between two directions, with 0,0: a closed path. */
function facet(points, from, to) {
  const seen = points.flatMap((p, i) => {
    const before = points.at(i - 1);
    // where the way from the point before crosses the direction `a`, if it does
    const cross = (a) => {
      const [dx, dy] = [Math.sin(a), -Math.cos(a)];
      const [s, t] = [before, p].map(([x, y]) => x * dy - y * dx);
      if (s > 0 === t > 0) return [];
      const at = p.map((v, j) => before[j] + ((v - before[j]) * s) / (s - t));
      return at[0] * dx + at[1] * dy > 0 ? [[...at, a === from]] : [];
    };
    const a = (Math.atan2(p[0], -p[1]) + 2 * Math.PI) % (2 * Math.PI);
    return [...cross(from), ...cross(to), ...(a > from && a < to ? [p] : [])];
  });
  // it begins where it comes in
  const first = seen.findIndex((p) => p[2]);
  const way = [...seen.slice(first), ...seen.slice(0, first)].map(
    ([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`
  );
  return `M0 0${way.join('')}Z`;
}
// how bright their eight facets are, and which of them: from the top to the right and around
const FACETS = [
  [1, [1, 3]],
  [0.88, [2, 4]],
  [0.76, [0, 5]],
  [0.64, [6, 7]],
];
// the suits, cut like gems: each facet is as bright as the light makes it
const SUITS = SOFT.map((d) => {
  const points = outline(d, 10);
  return FACETS.map(([bright, which]) => {
    const some = which.map((i) => facet(points, (i * Math.PI) / 4, ((i + 1) * Math.PI) / 4));
    return `<path opacity="${bright}" d="${some.join('')}"/>`;
  }).join('');
});

// a splinter of light
const SPLINTER = 'M0-5.5Q1.7 0 0 5.5Q-1.7 0 0-5.5Z';
// splinters of light around an ace, a bright one and a faint one in turn
const SPLINTERS = [
  [0.55, (i) => i % 2],
  [0.3, (i) => !(i % 2)],
]
  .map(([opacity, on]) => {
    const some = Array.from({ length: 16 }, (_, i) => {
      const a = (i * Math.PI) / 8;
      const far = i % 2 ? 30.5 : 31;
      return on(i)
        ? stamp(
            SPLINTER,
            Math.sin(a) * far,
            -Math.cos(a) * far,
            i * 22.5 + (i % 2 ? 24 : 78),
            i % 2 ? 1.15 : 0.9
          )
        : '';
    });
    return `<path opacity="${opacity}" d="${some.join('')}"/>`;
  })
  .join('');

// ---------------- the court ----------------
const TAIL = ribbon([
  [62, 93, 7],
  [74, 91.5, 5.4],
  [81.5, 82.5, 4.2],
  [80.5, 71.5, 3.5],
  [72.5, 68, 3],
  [67.5, 74, 2.5],
  [72, 79, 2],
  [75.5, 75.5, 1.3],
]);
const FLOWER = [0, 72, 144, 216, 288]
  .map((deg) => stamp('M0 0C-4-2.5-3.5-7.5 0-8.5C3.5-7.5 4-2.5 0 0Z', 13, 97, deg))
  .join('');
const COURTS = {
  // a diamond
  11: (put) =>
    `<path class="k-soft" d="${stamp(SPLINTER, 13, 62, 40, 1.2)}${stamp(SPLINTER, 76, 63, -48, 1.1)}${stamp(SPLINTER, 17, 105, -32, 1.3)}${stamp(SPLINTER, 71, 104, 35, 1.3)}${stamp(SPLINTER, 25, 114, 64, 0.9)}"/>` +
    '<path class="k-edge" d="M27.5 59.5H60.5L76 77.5L44 119.5L12 77.5Z"/>' +
    `<g class="k-cut"><path opacity=".2" d="M27.5 59.5L33 77.5H12ZM60.5 59.5L55 77.5L44 59.5ZM12 77.5H33L44 119.5Z"/><path opacity=".36" d="M27.5 59.5H44L33 77.5Z"/><path opacity=".1" d="M55 77.5H76L44 119.5Z"/><path class="k-line" opacity=".55" style="stroke-width:1.1" d="M12 77.5H76M27.5 59.5L33 77.5L44 59.5L55 77.5L60.5 59.5M33 77.5L37.3 94M41.3 109L44 119.5L46.7 109M50.7 94L55 77.5"/>` +
    `${both('<circle cx="37.5" cy="84.5" r="2.9"/>')}<path class="k-line" style="stroke-width:1.7" d="M40.5 90.5Q44 94 47.5 90.5"/>${put(44, 101.5, 11)}</g><circle cx="38.5" cy="83.5" r="1"/><circle cx="51.5" cy="83.5" r="1"/>${hat(11, 44, 62.5, 1, -3)}`,
  // a hummingbird
  12: (put) =>
    '<path class="k-soft" d="M42 73C36 62 42 48 57 39C62 49 61 62 53.5 72Z"/><path class="k-edge" style="stroke-width:1.5" d="M29 60.5L4 67.5C3 67.8 3.2 68.8 4.2 68.7L29 66.5Z"/>' +
    '<path class="k-edge" d="M26 63.5C25.5 57.5 30 53.5 35.5 53.5C41.5 53.5 45.5 57.5 46.5 63C47.5 69 52 74 55.5 79C60.5 86.5 61 95 57.5 102.5L67.5 118.5L58.5 115L54.5 119.5L49.5 108C38 106.5 29 96.5 29.5 85C29.7 79.5 32 76 31 72C28.5 70.5 26.3 67.5 26 63.5Z"/>' +
    `<g class="k-cut"><path opacity=".34" d="M27 69C32 73 39 73 45.5 69.5C46 76 41.5 80.5 36 79.5C31.5 78.5 29 74 27 69Z"/><path class="k-line" style="stroke-width:2" d="M30.5 62.5Q33.5 65.5 37 62.5"/><path class="k-line" style="stroke-width:1.3" d="M37 62.5L39.3 61.7M35.5 64L37.5 65.5"/>${put(40.5, 91.5, 13.5)}<path class="k-line k-soft" style="stroke-width:1.2" d="M55 104.5L60.5 114M52 106L55 116"/></g>` +
    '<path class="k-edge" d="M44 77C47 65 62 52.5 85 46.5C85.5 59 80 71 70 79C62 85.5 52 88 46 85.5C43 84 43 80.5 44 77Z"/><g class="k-cut"><path opacity=".42" d="M53 63.5C61 55.5 72 49.8 85 46.5C85 50 84.7 53 84 56C72.5 57 60.5 61.5 49 68.5C50.2 66.7 51.5 65 53 63.5Z"/><path opacity=".2" d="M84 56C82.8 61 80.5 65.7 77.5 70C67 69 56 71.5 45.3 75C46 72.5 47.3 70.5 49 68.5C60.5 61.5 72.5 57 84 56Z"/><path class="k-line" opacity=".6" style="stroke-width:1.1" d="M49 68.5C60.5 61.5 72.5 57 84 56M45.5 75C56 71.5 67 69 77.5 70M45.5 82C53 79.5 61 78.5 69 79.5"/></g>' +
    `<g class="k-soft"><path d="${FLOWER}"/><path class="k-line" style="stroke-width:1.5" d="M13 103Q16 111 14 119.5"/></g>${hat(12, 36, 56, 0.66, 4)}`,
  // a chameleon
  13: (put) =>
    `<path class="k-line k-soft" style="stroke-width:4" d="M4 112C25 106 52 110.5 84 104"/><path class="k-edge" d="${TAIL}"/>` +
    '<path d="M55 92C62 92 65 96 65 101L69 107.5C69.5 109.5 67 110.5 65.5 109L62.5 106L61 110.5C60 112 57.5 111.5 57.7 109.5L58.5 103.5L52 99Z"/>' +
    '<path class="k-edge" d="M6.5 84C6 81 8.5 79.5 11 78.5C15 71.5 23 65 33 59.5C36.5 57.5 39.5 58.5 40.5 62C41.2 64.5 41.5 66.5 43.5 66.5C58 64.5 70 73.5 72.5 86C73.8 93 70.5 98.5 63.5 99.5C52 101.5 39 102 30 99C24.5 97 21 94 18.5 91C13 90.5 7.5 89 6.5 84Z"/>' +
    '<path class="k-edge" d="M27 91C33 90 37 93.5 36.5 98.5L35.5 104.5L39 108.5C40 110.5 37.5 112 36 110.8L32.5 108L30 111.5C28.5 113 26.3 111.8 26.8 109.8L28.5 103.5L25 97.5Z"/>' +
    `<g class="k-cut"><path class="k-line" opacity=".36" style="stroke-width:3.4" d="M46.5 69C43 78 43 90 46.5 99M65.5 76.5C67.5 83 67 91 64 97"/><path class="k-line" opacity=".22" style="stroke-width:3" d="M40.5 70C38 77 37.5 85 39 92"/><path class="k-line" opacity=".36" style="stroke-width:1.5" d="M18.5 73.5C24 68 30 64.5 36.5 62.5"/><circle cx="25" cy="77.5" r="6.8"/><path class="k-line" style="stroke-width:1.7" d="M9 84.5C16 87.5 24 88.5 32 86"/>${put(55.5, 84, 13.5)}</g><circle cx="24.3" cy="77.5" r="4.7"/><g class="k-cut"><circle cx="23" cy="77" r="2.1"/></g>${hat(13, 36.5, 62, 0.74, -12)}`,
};

// ---------------- the back ----------------
/** A colour of the rainbow that's all around the middle, once on each side: `light` in percent. */
const rainbow = (x, y, light) =>
  `hsl(${Math.round((Math.atan2(y - 64, x - 44) * 360) / Math.PI / 12) * 12} 78% ${light}%)`;
// the splinters of the kaleidoscope: rows of triangles, each in its place's colour
const MOSAIC = {};
for (let row = 0; row < 12; row++)
  for (let i = 0; i < 15; i++) {
    const [top, x] = [4 + row * 10, 44 + (i - 7) * 6];
    // (the same upside down)
    const up = (row + i) % 2 ? 1 : -1;
    const n = row < 6 ? row * 15 + i : (11 - row) * 15 + 14 - i;
    const colour = rainbow(x, top + 5, [62, 72, 67, 79, 64, 75][(n * 7 + (n >> 2)) % 6]);
    const [tip, foot] = up > 0 ? [top, top + 10] : [top + 10, top];
    MOSAIC[colour] = `${MOSAIC[colour] ?? ''}M${x} ${tip}L${x + 6} ${foot}H${x - 6}Z`;
  }
const KALEIDOSCOPE = Object.entries(MOSAIC)
  .map(([colour, d]) => `<path fill="${colour}" stroke="${colour}" stroke-width=".3" d="${d}"/>`)
  .join('');
// the crystal: its facets around the middle one
const [OUTER, INNER] = [
  [
    [44, 34],
    [62, 48],
    [62, 80],
    [44, 94],
    [26, 80],
    [26, 48],
  ],
  [
    [44, 45.5],
    [53.5, 53.5],
    [53.5, 74.5],
    [44, 82.5],
    [34.5, 74.5],
    [34.5, 53.5],
  ],
];
// the crystal in the middle of the back: six sides in three colours, so that it's the same upside down
const CRYSTAL = ['#ffffff', '#d9d3ff', '#efeaff']
  .map((colour, i) =>
    [i, i + 3]
      .map(
        (k) =>
          `<path fill="${colour}" d="M${[OUTER[k], OUTER[(k + 1) % 6], INNER[(k + 1) % 6], INNER[k]].map((p) => p.join(' ')).join('L')}Z"/>`
      )
      .join('')
  )
  .join('');

export default {
  colours: {
    face: '#ffffff',
    ink: '#2b2560',
    red: '#d3264e',
    back: '#5a45d6',
    line: '#7a68e0',
    emblem: '#ff9f1c',
    gold: '#f0a01a',
    edge: '#aaa3da',
  },
  art: {
    letters,
    // with facets
    pip: (suit) => `<g class="pip">${SUITS[suit]}</g>`,
    // splinters of light
    ace: () => SPLINTERS,
    // a diamond, a hummingbird and a chameleon
    court: (rank, put) => COURTS[rank](put),
    // a crystal in a kaleidoscope
    back: (c) =>
      back(
        c,
        `${KALEIDOSCOPE}<circle cx="44" cy="64" r="36" fill="url(#shine)"/>` +
          `<path fill="#fff" opacity=".5" d="M44 28L68 45V83L44 100L20 83V45Z"/>${CRYSTAL}<path fill="#c7f0ff" d="M${INNER.map((p) => p.join(' ')).join('L')}Z"/><path fill="#ffe3f1" d="M44 45.5L34.5 74.5V53.5ZM44 82.5L53.5 53.5V74.5Z"/><path fill="none" stroke="#8a7be6" stroke-width=".8" stroke-linejoin="round" d="M${OUTER.map((p) => p.join(' ')).join('L')}ZM${INNER.map((p) => p.join(' ')).join('L')}Z${OUTER.map((p, i) => `M${p.join(' ')}L${INNER[i].join(' ')}`).join('')}"/>` +
          `<path fill="#fff" d="${stamp(star(4, 6, 1.3), 31, 47)}${stamp(star(4, 6, 1.3), 57, 81)}"/>`,
        {
          defs: '<radialGradient id="shine"><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>',
        }
      ),
  },
};
