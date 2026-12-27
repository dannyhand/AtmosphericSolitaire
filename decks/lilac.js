// Lilac: bushes in flower on both sides of the full moon. The court comes out at night: a
// firefly, a luna moth and a garden gnome. The moon shines on one side of the suits, and
// small flowers lie around the aces.
import letters from './letters/moonlit.js';
import { SOFT, back, both, hat, outline, round, shape, stamp, twoWay } from './kit.js';

// ---------------- the flowers ----------------
// one of lilac's, with its four petals, about 9 across
const FLORET = [45, 135, 225, 315]
  .map((deg) => stamp('M0-.3C-2.3-1-2.6-3.8 0-4.6C2.6-3.8 2.3-1 0-.3Z', 0, 0, deg))
  .join('');
const LEAF = 'M0 0C-3-.5-6.5-3.5-6-7.5C-5.5-11.5-2-13.5 0-17C2-13.5 5.5-11.5 6-7.5C6.5-3.5 3-.5 0 0Z';
// around the aces: a big one, two small ones and a leaf, in turns
const WREATH = Array.from({ length: 8 }, (_, i) => i * 45);
/** Copies of a path at the same place in each eighth of the ring. */
const all = (d, deg, r, turn, size) =>
  WREATH.map((from) => {
    const a = ((from + deg) * Math.PI) / 180;
    return stamp(d, Math.sin(a) * r, -Math.cos(a) * r, from + deg + turn, size);
  }).join('');

// ---------------- the suits ----------------
// the part of each that's in the shade: what the moon can't see from the upper left
const SHADE = SOFT.map((d) => {
  const moved = outline(d).map(([x, y]) => `${(x - 2.6).toFixed(1)} ${(y - 2.2).toFixed(1)}`);
  return `${d}M${moved.join('L')}Z`;
});

// ---------------- the court ----------------
const FEELER = [
  'M40 66C36 59 30 54.5 21.5 53.5',
  'M37.5 62.3L40.5 57.5M34.3 58.9L37.3 54.5M30.5 56.3L33 52M26.3 54.5L28 50.5M37 62L31.5 63.5M33.5 58.5L28.5 60M29.5 55.9L25 58M25.5 54.3L21.5 57',
];
const MOTH = [
  // the wings below, with their long tails
  'M42 84C35 84 25 87 21.5 95C18.5 102 23 107 25 111C26.5 114 25.5 117.5 21 119C27.5 120.5 32 117.5 32.5 112.5C33 107 37 104 40 99C42 95.5 43 90 42 84Z',
  // and those above
  'M42 74C36 65 24 60 12 61.5C7.5 62 4.5 64 5.5 66.5C7 70 8.5 78 14 84C20 90 32 90.5 42 86Z',
]
  .map((d) => `<path class="k-edge" d="${d}"/>`)
  .join('');
const COURTS = {
  // a firefly
  11: (put) =>
    `<g class="k-gold">${both('<path d="M28.5 99L20.5 95.5M27 107L18 107.5M29 114.5L21.5 119" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>')}</g>${both('<path class="k-soft" d="M38 88C30 78 17 74 8 78.5C4.5 80.5 5 85 9 87.5C18 93 30 93.5 38 91Z"/><path class="k-soft" d="M38 91C31 92 23 95.5 20 100.5C24 104 33 101 39 95Z" opacity=".6"/>')}` +
    `${both('<path class="k-line" style="stroke-width:2" d="M36 61C32.5 54 27.5 51.5 21.5 53"/><circle cx="20.5" cy="53.5" r="2.2"/>')}<g class="k-gold"><path class="k-edge" fill="currentColor" d="M44 91C52.5 91 57 98 57 105.5C57 113.5 51 119.5 44 119.5S31 113.5 31 105.5C31 98 35.5 91 44 91Z"/></g><path class="k-edge" d="M44 82C51 82 54.5 87.5 55 95.5C48 98.5 40 98.5 33 95.5C33.5 87.5 37 82 44 82Z"/><circle class="k-edge" cx="44" cy="73" r="14.5"/>` +
    `<g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.5" d="M33.5 114Q44 118 54.5 114M44 88V96.5"/>${put(44, 106, 12.5)}<circle cx="37" cy="72.5" r="3.7"/><circle cx="51" cy="72.5" r="3.7"/><path class="k-line" style="stroke-width:1.8" d="M40 79.5Q44 83 48 79.5"/></g><circle cx="38" cy="71.5" r="1.3"/><circle cx="52" cy="71.5" r="1.3"/>${hat(11, 44, 62.5, 0.94, -3)}`,
  // a luna moth
  12: (put) =>
    `${both(`${MOTH}<path class="k-line" style="stroke-width:1.7" d="${FEELER[0]}"/><path class="k-line" style="stroke-width:1.2" d="${FEELER[1]}"/>`)}` +
    `<g class="k-cut">${both('<circle cx="21" cy="75" r="4.3"/><path class="k-line k-soft" style="stroke-width:1.3" d="M9.5 65.5C20 64.5 31 69 38.5 76.5"/>')}${put(31, 97, 11)}${put(57, 97, 11)}</g>${both('<circle cx="21" cy="75" r="2"/>')}` +
    `<path class="k-edge" d="M44 78C48.5 78 50 84 49.5 91C49 99 47 106 44 109C41 106 39 99 38.5 91C38 84 39.5 78 44 78Z"/><circle class="k-edge" cx="44" cy="74" r="11.5"/><g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.2" d="M39.5 90.5H48.5M40 95.5H48M41 100.5H47"/>${both('<path class="k-line" style="stroke-width:2" d="M36 73Q39.3 76.5 42.3 73"/><path class="k-line" style="stroke-width:1.3" d="M36.2 73.5L34.5 75M38 75L37.2 77"/>')}<path class="k-line" style="stroke-width:1.6" d="M41.3 79.5Q44 81.8 46.7 79.5"/></g>${hat(12, 44, 65.5, 0.76)}`,
  // a garden gnome
  13: (put) =>
    '<path class="k-edge" d="M26 92C17 96 13.5 106 13 119.5H75C74.5 106 71 96 62 92Z"/><path class="k-edge" d="M27 72C30 60 36 49 46.5 40.5C48.5 39 50.5 40.5 50 43C49.5 47 53 52 56 58C58.5 63 60.5 67.5 61 72Z"/>' +
    '<path class="k-edge" d="M26.5 70H61.5C62 77 61.5 84 58 89H30C26.5 84 26 77 26.5 70Z"/>' +
    '<path class="k-edge" d="M27 78C24 88 25 99 31 107C35 112 40 114.5 44 118C48 114.5 53 112 57 107C63 99 64 88 61 78C58 83 52 86.5 44 86.5S30 83 27 78Z"/>' +
    `<g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.3" d="M31 91C31 97 33 102 36.5 105.5M57 91C57 97 55 102 51.5 105.5"/><circle cx="35.5" cy="77" r="2.9"/><circle cx="52.5" cy="77" r="2.9"/>${put(44, 102.5, 13)}</g><path class="k-edge" style="stroke-width:1.8" d="M44 87C40 83.5 31.5 84 26.5 91C32.5 95 41 94 44 90.5C47 94 55.5 95 61.5 91C56.5 84 48 83.5 44 87Z"/><circle class="k-edge" style="stroke-width:1.8" cx="44" cy="83" r="5"/><circle cx="36.3" cy="76.3" r="1"/><circle cx="53.3" cy="76.3" r="1"/>${hat(13, 44, 72.5, 1.12)}`,
};

// ---------------- the back ----------------
const TONES = ['#7d62c9', '#9a7ce3', '#b79cf5', '#dccdff'];
/** The flowers of one bunch of lilac that hangs from x, y: [x, y, turn, tone] of each. */
const bunch = (x, y, deg, long, wide) => {
  const [dx, dy] = [Math.sin((deg * Math.PI) / 180), Math.cos((deg * Math.PI) / 180)];
  const flowers = [];
  for (let row = 0, down = 0; down < long; row++, down += 3.3) {
    const half = wide * Math.sqrt(1 - (down / long) ** 1.7) * (row ? 1 : 0.8);
    const n = Math.max(1, Math.round((half * 2) / 4.3));
    for (let i = 0; i < n; i++) {
      const side = n > 1 ? -half + (2 * half * i) / (n - 1) : 0;
      const shake = Math.sin(row * 7.3 + i * 4.1) * 0.7;
      flowers.push([
        x + dx * down + dy * (side + shake),
        y + dy * down - dx * side + shake,
        (row * 31 + i * 47) % 90,
        (row * 2 + i * 3 + (i > n / 2 ? 1 : 0)) % 4,
      ]);
    }
  }
  return flowers;
};
/** A dot, for a path with a thick line. */
const dot = (x, y) => `M${x.toFixed(1)} ${y.toFixed(1)}h.01`;
/** Those flowers as a drawing, tone by tone. Their petals are dots: so small, nobody sees that, and it's much less to draw. */
const bloom = (flowers) =>
  TONES.map((tone, n) => {
    const petals = flowers
      .filter((f) => f[3] === n)
      .flatMap(([x, y, turn]) =>
        [45, 135, 225, 315].map((deg) => {
          const a = ((turn + deg) * Math.PI) / 180;
          return dot(x + Math.sin(a) * 1.5, y - Math.cos(a) * 1.5);
        })
      );
    return `<path d="${petals.join('')}" stroke="${tone}" stroke-width="2.35" stroke-linecap="round"/>`;
  }).join('') +
  `<path d="${flowers
    .filter((f) => f[3] > 0)
    .map(([x, y]) => dot(x, y))
    .join('')}" stroke="#ffe9a8" stroke-width=".9" stroke-linecap="round"/>`;
// the flowers along the edge, in rows
const EDGE = Array.from({ length: 3 }, (_, row) =>
  Array.from({ length: 19 }, (_, i) => [
    3 + i * 4.6 + (row % 2) * 2.3,
    5.5 + row * 3.7 + Math.sin(i * 2.7 + row) * 0.6,
    (i * 37) % 90,
    (i * 3 + row * 5 + (i % 5 > 2 ? 1 : 0)) % 4,
  ])
).flat();
/** A leaf of the back. */
const leaf = (x, y, deg, size, colour = '#4f7f73') =>
  `<path d="${stamp(LEAF, x, y, deg, size)}" fill="${colour}" stroke="#2c4a4a" stroke-width=".6"/><path d="${stamp('M0-1L0-14M0-4L-3.5-7M0-4L3.5-7M0-8L-3-10.5M0-8L3-10.5', x, y, deg, size)}" fill="none" stroke="#8fc0ae" stroke-width=".5" stroke-linecap="round" opacity=".8"/>`;

export default {
  colours: {
    face: '#342d4b',
    ink: '#f6f2fd',
    red: '#ff9ab0',
    back: '#463c6b',
    line: '#c6adff',
    emblem: '#ffd27a',
    gold: '#ffd27a',
    edge: '#a08fd8',
  },
  art: {
    letters,
    // with the moon on one side
    pip: (suit, place) =>
      `${shape(SOFT, suit)}${place === 'court' ? '' : `<g class="k-cut"><path fill-rule="evenodd" opacity=".34" d="${SHADE[suit]}"/></g>`}`,
    // small flowers
    ace: () =>
      `<path opacity=".7" d="${all(FLORET, 0, 31, 0, 1)}"/><path opacity=".42" d="${all(FLORET, 15.5, 33, 20, 0.64)}${all(FLORET, 29.5, 28.5, 0, 0.64)}"/><path opacity=".3" d="${all(LEAF, 21, 27.5, 20, 0.56)}"/><g class="k-cut"><path d="${WREATH.map((deg) => round(Math.sin((deg * Math.PI) / 180) * 31, -Math.cos((deg * Math.PI) / 180) * 31, 0.9)).join('')}"/></g>`,
    // a firefly, a luna moth and a gnome
    court: (rank, put) => COURTS[rank](put),
    // the bushes
    back: (c) =>
      back(
        c,
        `<rect x="3" y="3" width="82" height="122" fill="url(#night)"/><circle cx="44" cy="64" r="27" fill="#ffe6c4" opacity=".1"/><circle cx="44" cy="64" r="21" fill="#ffe6c4" opacity=".14"/><circle cx="44" cy="64" r="15.5" fill="#ffeccf"/>` +
          twoWay(
            `<path d="${round(38, 58, 3)}${round(47, 55, 1.8)}${round(35.5, 65.5, 1.7)}" fill="#ecc9a8" opacity=".75"/><path d="M12 58h.1M22 70h.1M70 47h.1M78 62h.1M63 38h.1M27 42h.1M52 90h.1" stroke="#ffe9a8" stroke-width="1.3" stroke-linecap="round" opacity=".9"/>`,
            'moon'
          ) +
          twoWay(
            leaf(8, 16, 152, 1.1) +
              leaf(33, 14, 200, 0.95) +
              leaf(56, 14, 164, 1) +
              leaf(82, 18, 210, 1.15, '#5d9384') +
              leaf(44, 13, 182, 0.85, '#5d9384') +
              bloom([
                ...bunch(20, 9, -10, 41, 12.5),
                ...bunch(68, 9, 12, 34, 11.5),
                ...bunch(45, 7, 2, 21, 8.5),
              ]),
            'lilac'
          ) +
          twoWay(bloom(EDGE), 'edge'),
        {
          defs: '<linearGradient id="night" gradientUnits="userSpaceOnUse" x1="0" y1="5" x2="0" y2="123"><stop stop-color="#3a3160"/><stop offset=".5" stop-color="#6b5b97"/><stop offset="1" stop-color="#3a3160"/></linearGradient>',
        }
      ),
  },
};
