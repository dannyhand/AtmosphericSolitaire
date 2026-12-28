// Sage: honeycomb around a flower of sage, with bees on their way home. The court is a pot of
// honey, a mortar full of herbs and the hive, there are cells in the suits, and more of them
// lie around the aces.
import letters from './letters/honeyed.js';
import { SOFT, around, back, both, hat, outline, round, shape, stamp, twoWay, within } from './kit.js';

// ---------------- cells ----------------
/** The corners of a cell around x, y. */
const corners = (x, y, r) =>
  Array.from({ length: 6 }, (_, i) => [
    x + Math.sin((i * Math.PI) / 3) * r,
    y - Math.cos((i * Math.PI) / 3) * r,
  ]);
/** A cell as a closed path. */
const cell = (x, y, r) =>
  `M${corners(x, y, r)
    .map((p) => p.map((v) => v.toFixed(1)).join(' '))
    .join('L')}Z`;
/** The middles of all cells of a comb around 0,0, `rows` and `across` to each side: the cells are `r` from corner to middle. */
const comb = (r, rows, across) =>
  Array.from({ length: rows * 2 + 1 }, (_, row) =>
    Array.from({ length: across * 2 + 2 }, (_, i) => [
      (i - across - ((row - rows) & 1 ? 0.5 : 0)) * r * Math.sqrt(3),
      (row - rows) * r * 1.5,
    ])
  ).flat();
// the comb in the suits: its walls, in short steps, of which only those inside the suit count
const WALLS = comb(3.7, 4, 3).map(([x, y]) => {
  const points = corners(x, y + 1, 3.7);
  return Array.from({ length: 19 }, (_, i) => {
    const [a, b] = [points[Math.floor(i / 6) % 6], points[(Math.floor(i / 6) + 1) % 6]];
    return a.map((v, j) => v + ((b[j] - v) * (i % 6)) / 6);
  });
});
const SUITS = SOFT.map((d) => within(outline(stamp(d, 0, 0, 0, 0.93)), WALLS));
// and the cells around the aces, some of them fuller than others
const RING = comb(5.3, 5, 5).filter(([x, y]) => Math.hypot(x, y) > 26 && Math.hypot(x, y) < 35.5);
// the cells of a honeycomb around an ace, some fuller than others
const CELLS = [0.65, 0.4, 0.22]
  .map(
    (opacity, n) =>
      `<path opacity="${opacity}" d="${RING.filter((_, i) => (i * 5) % 3 === n)
        .map(([x, y]) => cell(x, y, 4.6))
        .join('')}"/>`
  )
  .join('');

// ---------------- the court ----------------
const LEAF = 'M0 0C-4.5-3-5-11 0-17C5-11 4.5-3 0 0Z';
const HERBS = [
  [30, 76, -34, 1.25],
  [37, 74, -12, 1.35],
  [22, 78, -56, 1.1],
  [47, 74, 10, 1.3],
];
const HIVE = [
  [57, 13],
  [65, 20],
  [73, 25],
  [81, 28],
  [89, 30],
  [97, 31],
  [105, 31.5],
]
  .map(
    ([y, half]) =>
      `<rect class="k-edge" style="stroke-width:1.6" x="${44 - half}" y="${y}" width="${half * 2}" height="9.5" rx="4.7"/>`
  )
  .join('');
/** A small bee, all in gold. */
const bee = (x, y, side) =>
  `<g class="k-gold" transform="translate(${x} ${y}) scale(${side} 1)"><path class="k-soft" d="M-1-2.5C-4-8 1-9.5 1.5-3ZM1.5-3C2-8.5 6.5-7.5 3.5-2Z"/><path d="M-6 0C-6-4 -1.5-4 1-3.5C5-3 6.5-1.5 6.5 0S5 3 1 3.5C-1.5 4-6 4-6 0Z"/><path class="k-cut" d="M-2.3-3.6H-.6V3.6H-2.3ZM1.3-3.4H2.9V3.2H1.3Z"/></g>`;
const COURTS = {
  // a pot of honey
  11: (put) =>
    '<path class="k-edge" d="M24 73C17 81 14.5 91.5 17 103C19 113 25 119.5 33 119.5H55C63 119.5 69 113 71 103C73.5 91.5 71 81 64 73Z"/>' +
    '<g class="k-gold"><path class="k-edge" style="stroke-width:1.5" fill="currentColor" d="M22 69H66C68 72 67.5 77 67.5 80.5C67.5 84 62.5 84 62.5 80.5C62.5 77 61 75.5 58.5 75.5S54.5 78 54.5 82V89.5C54.5 93.5 48.5 93.5 48.5 89.5V81C48.5 77.5 46.5 75.5 43.5 75.5S38 77 37.5 79.5C37 82 32.5 82 32 79.5C31.7 77.5 30.5 76.5 29 76.5S26.5 78 26.5 80.5V85.5C26.5 88.5 21 88.5 21 85.5V76C20.5 73.5 20.5 71 22 69Z"/></g>' +
    '<path class="k-edge" d="M20.5 63.5C26 60 34 58.5 44 58.5S62 60 67.5 63.5C70 65 70 71.5 66.5 71.5H21.5C18 71.5 18 65 20.5 63.5Z"/>' +
    `<g class="k-cut"><circle cx="34" cy="93" r="3.2"/><circle cx="59" cy="93" r="3.2"/><path class="k-line" style="stroke-width:1.8" d="M40.5 98.5Q45 102.5 49.5 98.5"/>${put(44.5, 110, 13)}</g><circle cx="35" cy="92" r="1.1"/><circle cx="60" cy="92" r="1.1"/>${bee(76.5, 51, 1)}${hat(11, 42, 60.5, 0.84, -3)}`,
  // a mortar with herbs
  12: (put) =>
    `<path class="k-edge" d="M57 78L71.5 51C73 48 77 47 79.5 48.7C82 50.3 82.5 54 80.5 56.5L65.5 80Z"/>${HERBS.map(([x, y, deg, size]) => `<path class="k-edge" style="stroke-width:1.5" d="${stamp(LEAF, x, y, deg, size)}"/><g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.1" d="${stamp('M0-1L0-14M0-5L-2.5-7.5M0-5L2.5-7.5M0-9L-2-11.2M0-9L2-11.2', x, y, deg, size)}"/></g>`).join('')}` +
    '<path class="k-edge" d="M17 79H71C71 95 63.5 106.5 53.5 110C54 114 56.5 117 60 119.5H28C31.5 117 34 114 34.5 110C24.5 106.5 17 95 17 79Z"/><path class="k-edge" d="M15 73H73C74.5 73 75.5 74 75.5 75.5V80C75.5 81.5 74.5 82.5 73 82.5H15C13.5 82.5 12.5 81.5 12.5 80V75.5C12.5 74 13.5 73 15 73Z"/>' +
    `<g class="k-cut">${both('<path class="k-line" style="stroke-width:2.3" d="M29.5 89.5Q34 94 38.5 89.5"/><path class="k-line" style="stroke-width:1.4" d="M29.8 90L27.6 91.7M32 91.9L30.8 94.2"/>')}<path class="k-line" style="stroke-width:1.8" d="M40.5 95Q44 98 47.5 95"/>${put(44, 106.5, 12)}</g>${hat(12, 44, 75.5, 0.94)}`,
  // the hive
  13: (put) =>
    `<path class="k-edge" d="M10 113.5H78V119.5H10Z"/>${HIVE}<g class="k-cut"><path d="M35 113.5V106.5C35 101.5 39.5 98 44 98S53 101.5 53 106.5V113.5Z"/><circle cx="34.5" cy="79" r="4.3"/><circle cx="53.5" cy="79" r="4.3"/><path d="M44 89C41 85.3 33.5 85.6 28.5 91.3C34 95 41 94.5 44 91.8C47 94.5 54 95 59.5 91.3C54.5 85.6 47 85.3 44 89Z"/></g>${put(44, 106.6, 10.5)}<circle cx="35.3" cy="79.5" r="2.3"/><circle cx="52.7" cy="79.5" r="2.3"/>${bee(12, 78, -1)}${bee(77, 66, 1)}${hat(13, 44, 58.5, 0.9)}`,
};

// ---------------- the back ----------------
const FULL = { honey: '#eda62f', capped: '#f3cf8c', empty: '#6d4413' };
// the comb of the back: gold along the edges, and further in only its walls
const BACK = comb(6.2, 6, 4).map(([x, y]) => {
  const deep = Math.abs(y) - 34 + 7 * Math.cos(x * 0.13 + Math.sign(y) * 1.2 + (y < 0 ? 0 : 0));
  const n = Math.abs(Math.round(x * 3 + y * 7)) % 5;
  return [x + 44, y + 64, deep > 0 ? (n < 2 ? 'honey' : n < 4 ? 'capped' : 'empty') : ''];
});
// a spike of sage, with flowers on both sides that get smaller towards its tip
const SPIKE = Array.from({ length: 8 }, (_, i) => {
  const [y, w] = [-14 - i * 4, 5.2 - i * 0.48];
  return `<path d="M0 ${y}C-2 ${y - 1}-${w} ${y - 0.5}-${w} ${y - 3.6}C-${w * 0.6} ${y - 4.2}-1 ${y - 3} 0 ${y}C2 ${y - 1} ${w} ${y - 0.5} ${w} ${y - 3.6}C${w * 0.6} ${y - 4.2} 1 ${y - 3} 0 ${y}Z" fill="${i % 2 ? '#a08cf0' : '#c0b0ff'}" stroke="#5a48a8" stroke-width=".5"/>`;
}).join('');
/** A sprig of sage in flower, from its foot. */
const sprig = (x, y, deg, size) =>
  `<g transform="translate(${x} ${y}) rotate(${deg}) scale(${size})"><path d="M0 4V-44" stroke="#6f9f7f" stroke-width="1.5"/>${[
    [-3, -62],
    [-3, 62],
    [-9, -48],
    [-9, 48],
  ]
    .map(
      ([py, a]) =>
        `<path transform="translate(0 ${py}) rotate(${a})" d="M0 0C-3.5-3-3.8-10 0-15C3.8-10 3.5-3 0 0Z" fill="#a9cdb2" stroke="#4e7a60" stroke-width=".6"/>`
    )
    .join('')}${SPIKE}</g>`;
/** A bee in its own colours. */
const flying = (x, y, deg) =>
  `<g transform="translate(${x} ${y}) rotate(${deg})"><path d="M-.5-2.5C-3-8 1.5-9 2-2.8ZM1.5-2.5C2.5-7.5 6.5-6.5 3.5-1.8Z" fill="#eef6ff" opacity=".85"/><path d="M-5.5 0C-5.5-3.8-1.5-3.8 1-3.3C4.5-2.8 6-1.4 6 0S4.5 2.8 1 3.3C-1.5 3.8-5.5 3.8-5.5 0Z" fill="#ffc233"/><path d="M-2.8-3.3H-1V3.3H-2.8ZM.9-3.3H2.5V3.1H.9ZM4.3-2C5.5-1.4 6 -.7 6 0S5.5 1.4 4.3 2Z" fill="#3b2411"/></g>`;

export default {
  colours: {
    face: '#2a3b32',
    ink: '#f0f6f0',
    red: '#ff9f88',
    back: '#2f4a3c',
    line: '#8fdcb4',
    emblem: '#f6c26b',
    gold: '#f7bd4f',
    edge: '#83b598',
  },
  art: {
    letters,
    // full of cells
    pip: (suit) =>
      `${shape(SOFT, suit)}<g class="k-cut"><path class="k-line" opacity=".8" style="stroke-width:.9" d="${SUITS[suit]}"/></g>`,
    // comb
    ace: () => CELLS,
    // a pot of honey, a mortar and the hive
    court: (rank, put) => COURTS[rank](put),
    // the comb
    back: (c) =>
      back(
        c,
        '<rect x="3" y="3" width="82" height="122" fill="url(#leafy)"/>' +
          `<path d="${BACK.filter((b) => !b[2])
            .map(([x, y]) => cell(x, y, 6.2))
            .join('')}" fill="none" stroke="#6d9a80" stroke-width=".7" opacity=".6"/>` +
          twoWay(sprig(20, 104, 16, 0.9) + sprig(70, 101, -14, 0.7), 'sage') +
          Object.entries(FULL)
            .map(([kind, colour]) => {
              const some = BACK.filter((b) => b[2] === kind);
              return `<path d="${some.map(([x, y]) => cell(x, y, 6.3)).join('')}" fill="#c17a1c"/><path d="${some.map(([x, y]) => cell(x, y, 5.2)).join('')}" fill="${colour}"/>`;
            })
            .join('') +
          `<path d="${BACK.filter((b) => b[2] === 'honey')
            .map(
              ([x, y]) =>
                `M${(x - 2.5).toFixed(1)} ${(y - 1).toFixed(1)}l2.5-1.5M${(x + 2.5).toFixed(1)} ${(y + 1).toFixed(1)}l-2.5 1.5`
            )
            .join('')}" stroke="#ffe0a0" stroke-width=".9" stroke-linecap="round"/>` +
          `<path d="${cell(44, 64, 17)}" fill="#c17a1c"/><path d="${cell(44, 64, 15)}" fill="#f0b03c"/><path d="${cell(44, 64, 12.5)}" fill="#33513f"/><g transform="translate(44 64)">${around(6, '<path d="M0-1.5C-4-4-4.5-8.5 0-10.5C4.5-8.5 4-4 0-1.5Z" fill="#b3a1ff" stroke="#5a48a8" stroke-width=".7"/>')}<path d="${round(0, 0, 2.6)}" fill="#ffd66b" stroke="#b9771c" stroke-width=".7"/></g>` +
          twoWay(flying(64.5, 47, -28) + flying(47, 38.5, 14), 'bees'),
        {
          defs: '<radialGradient id="leafy" gradientUnits="userSpaceOnUse" cx="44" cy="64" r="64"><stop stop-color="#5b7f69"/><stop offset=".7" stop-color="#365443"/><stop offset="1" stop-color="#2a4335"/></radialGradient>',
        }
      ),
  },
};
