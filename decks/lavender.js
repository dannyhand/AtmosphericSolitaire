// Lavender: a bunch of it, tied with a bow, on cloth from the south of France. The court is a
// bicycle with lavender in its basket, a bottle of perfume and a donkey, a sprig is cut out
// of the suits, and two are bent into a wreath around the aces.
import letters from './letters/scented.js';
import { SOFT, around, back, both, hat, round, stamp, twoWay } from './kit.js';

// ---------------- the lavender ----------------
const BUD = 'M0 0C-1.9-.7-2-2.9 0-3.9C2-2.9 1.9-.7 0 0Z';
/** The flowers of a sprig as one path: `rows` pairs of buds up from x, y in a direction, and one at the tip. */
function buds(x, y, deg, rows, size = 1, gap = 3) {
  const [dx, dy] = [Math.sin((deg * Math.PI) / 180) * size, -Math.cos((deg * Math.PI) / 180) * size];
  let d = '';
  for (let i = 0; i < rows; i++) {
    const [at, big] = [i * gap, size * (1 - (0.3 * i) / rows)];
    for (const side of [1, -1])
      d += stamp(BUD, x + dx * at - dy * 0.35 * side, y + dy * at + dx * 0.35 * side, deg + side * 52, big);
  }
  return d + stamp(BUD, x + dx * (rows * gap - 0.4), y + dy * (rows * gap - 0.4), deg, size * 0.8);
}
// the sprigs in the suits: where the flowers begin, how many rows and how big, and where the stem ends
const SUITS = SOFT.map((d, suit) => {
  const [y, rows, size, foot] = [
    [3, 3, 1, 9.5],
    [4, 3, 1.05, 9.5],
    [4, 4, 1, 11.5],
    [2, 3, 1.1, 11.5],
  ][suit];
  return `${d}${buds(0, y, 0, rows, size)}M-.5 ${y + 0.7}H.5V${foot}H-.5Z`;
});
// the wreath: from the bow at the bottom up on both sides
const WREATH = [1, -1]
  .map((side) =>
    Array.from({ length: 13 }, (_, i) => {
      const deg = 180 - side * (24 + i * 11);
      const a = (deg * Math.PI) / 180;
      const way = deg - side * 90;
      return [38, -38]
        .map((turn) => stamp(BUD, Math.sin(a) * 30.5, -Math.cos(a) * 30.5, way + turn, 1.2 - i * 0.025))
        .join('');
    }).join('')
  )
  .join('');

// ---------------- the court ----------------
/** A wheel around x, y, which is an eye as well. */
const wheel = (x, y) =>
  `<circle class="k-cut" cx="${x}" cy="${y}" r="15"/><circle class="k-line" style="stroke-width:2.8" cx="${x}" cy="${y}" r="14"/><g transform="translate(${x} ${y})" class="k-soft">${around(12, '<path class="k-line" style="stroke-width:.8" d="M0-5V-12.5"/>')}</g>`;
/** The hub of that wheel: a pupil. */
const pupil = (x, y) =>
  `<circle class="k-edge" cx="${x}" cy="${y}" r="5.5"/><g class="k-cut"><circle cx="${x + 1.7}" cy="${y - 1.7}" r="1.8"/></g>`;
const BASKET = [
  [66, 72, -14],
  [71.5, 71.5, 0],
  [77, 72, 13],
]
  .map(([x, y, deg]) => buds(x + deg * 0.08, y - 4, deg, 3, 1.25))
  .join('');
const SPRAY = [
  [23, 68, 1.2],
  [17.5, 63.5, 1.3],
  [17, 70.5, 1.2],
  [11.5, 59, 1.2],
  [11, 66.5, 1.4],
  [11.5, 74, 1.2],
  [5.5, 63, 1],
  [5.5, 70.5, 1],
]
  .map((p) => round(...p))
  .join('');

// the lavender around the donkey's neck
const GARLAND = [-24, -16, -8, 0, 8, 16, 24]
  .map((x) => buds(44 + x * 0.72, 118.5 - Math.abs(x) * 0.34, x < 0 ? 62 : x > 0 ? -62 : 0, 1, 0.95))
  .join('');
const COURTS = {
  // a bicycle
  11: (put) =>
    `${wheel(22, 102)}${wheel(66, 102)}<path class="k-line" style="stroke-width:3;fill:none" d="M22 102L36.5 80M36.5 80L43.5 103L22 102M38 84.5L60 79.5M60.5 82L43.5 103M58 72L66 102M34.5 74.5L36.5 80"/>` +
    `<path class="k-line" style="stroke-width:2.6" d="M50.5 69.5C53 66.5 57 67 58 72"/><path class="k-edge" style="stroke-width:1.5" d="M26 72.5C31 70.5 38 70.5 43.5 73C44 75 42.5 76 40.5 76H29.5C27 76 25.5 74.5 26 72.5Z"/><circle class="k-edge" style="stroke-width:1.5" cx="43.5" cy="103" r="4.3"/>${pupil(22, 102)}${pupil(66, 102)}` +
    `<path class="k-soft" d="${BASKET}"/><path class="k-edge" style="stroke-width:1.5" d="M61 71H82.5L80.5 86.5C80.3 88 79.5 88.5 78.5 88.5H65C64 88.5 63.2 88 63 86.5Z"/><g class="k-cut">${put(71.8, 79.8, 11.5)}<circle cx="43.5" cy="103" r="1.6"/></g><path class="k-line" style="stroke-width:2.2" d="M36.5 114Q44 120 51.5 114"/>${hat(11, 35, 72.5, 1, -4)}`,
  // a bottle of perfume
  12: (put) =>
    `<path class="k-soft" d="${SPRAY}"/><path class="k-line" style="stroke-width:2.2" d="M52 71C62 68 71 69 74.5 76"/><path class="k-line" style="stroke-width:1.3" d="M73 97L71.5 109M75 97V110.5M77 97L78.5 109"/><path class="k-edge" d="M75 75.5C80.5 75.5 84 80 84 85.5S80.5 95.5 75 95.5S66 91 66 85.5S69.5 75.5 75 75.5Z"/><path class="k-edge" style="stroke-width:1.3" d="M72.5 94.5H77.5V98.5H72.5Z"/>` +
    '<path class="k-edge" d="M29 77H57C64 79 68 86 68 95.5C68 108 63 119.5 55.5 119.5H30.5C23 119.5 18 108 18 95.5C18 86 22 79 29 77Z"/><path class="k-edge" d="M27 67.5H52V75.5C52 77 51 78.5 49.5 78.5H36.5C35 78.5 34 77 34 75.5V72.5H27Z"/><path class="k-edge" d="M37.5 60H48.5V68H37.5Z"/>' +
    `<g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.1" d="M69 80L81 91M68.5 85.5L77 94M73 77.5L82.5 86.5M81 80L69 91M81.5 85.5L73 94M77 77.5L67.5 86.5M37 73.5H49"/><path class="k-soft" opacity=".5" d="M22.5 88C24 83.5 26.5 81.5 30 80.5H56C59.5 81.5 62 83.5 63.5 88C57 90.5 50 86 43 87.5C36 89 29 90.5 22.5 88Z"/>` +
    `${both('<path class="k-line" style="stroke-width:2.3" d="M31.5 95Q35.5 99 39.5 95"/><path class="k-line" style="stroke-width:1.4" d="M31.8 95.5L29.7 97.2M34 97.3L32.9 99.5"/>')}<path class="k-line" style="stroke-width:1.8" d="M41 101Q44 103.5 47 101"/>${put(43.5, 111, 12.5)}</g>${hat(12, 43, 63.5, 0.88)}`,
  // a donkey
  13: (put) =>
    `<path d="M23 119.5C23 110 28 103 36 100H52C60 103 65 110 65 119.5Z"/>${both('<path class="k-edge" d="M29.5 67C19 63.5 10.5 52.5 11 39.5C21.5 41.5 32 50.5 36.5 61.5Z"/><path class="k-cut k-soft" d="M27 61.5C20.5 57.5 16 51.5 14.8 44.5C21 47.5 27 53 30.5 59.5Z"/>')}` +
    '<path class="k-edge" d="M44 57C54 57 60.5 63 61 72C61.3 80 58 86.5 57.5 94.5C57 106 52.5 113 44 113S31 106 30.5 94.5C30 86.5 26.7 80 27 72C27.5 63 34 57 44 57Z"/>' +
    `<g class="k-cut"><ellipse cx="44" cy="102.5" rx="11.5" ry="8.8"/>${both('<circle cx="35" cy="76" r="4"/><path class="k-line" style="stroke-width:1.9" d="M30.5 69.5L37.5 70"/>')}${put(44, 86, 13)}<path class="k-line k-soft" style="stroke-width:1.3" d="M41 61V65.5M44 61.5V67M47 61V65.5"/><path d="${GARLAND}"/></g>` +
    `<circle cx="35.8" cy="76.5" r="2.1"/><circle cx="52.2" cy="76.5" r="2.1"/><ellipse cx="39.5" cy="100" rx="1.7" ry="2.3" transform="rotate(14 39.5 100)"/><ellipse cx="48.5" cy="100" rx="1.7" ry="2.3" transform="rotate(-14 48.5 100)"/><path class="k-line" style="stroke-width:1.5" d="M39 106Q44 109 49 106"/>${hat(13, 44, 60, 0.82)}`,
};

// ---------------- the back ----------------
const BUNCH = [
  [-50, 19, 5],
  [-37, 23, 6],
  [-25, 24.5, 6],
  [-13, 22, 7],
  [0, 24.5, 7],
  [13, 22, 7],
  [25, 24.5, 6],
  [37, 23, 6],
  [50, 19, 5],
];
const TONES = ['#a78bec', '#c9b5fb', '#8f70de'];
/** Where a stem of the bunch ends, and which way it points: it bends outwards a little. */
const tip = ([deg, long]) => [
  44 + Math.sin((deg * Math.PI) / 180) * long,
  64 - Math.cos((deg * Math.PI) / 180) * long,
];
// the stems of the bunch, from where it's tied
const STEMS = BUNCH.map(
  (s) =>
    `M44 64Q${(44 + Math.sin((s[0] * Math.PI) / 260) * s[1] * 0.5).toFixed(1)} ${(64 - s[1] * 0.55).toFixed(1)} ${tip(
      s
    )
      .map((v) => v.toFixed(1))
      .join(' ')}`
).join('');
// the flowers at their ends, in three colours
const HEADS = TONES.map((tone, n) => {
  const some = BUNCH.filter((_, i) => i % 3 === n).map((s) => {
    const [x, y] = tip(s);
    return buds(x, y, s[0] * 0.8, s[2], 1.15, 2.7) + buds(x, y - 1.2, s[0] * 0.8, s[2] - 1, 0.75, 4.2);
  });
  return `<path d="${some.join('')}" fill="${tone}" stroke="#4a2f95" stroke-width=".35"/>`;
}).join('');
/** A small flower of the cloth. */
const sprinkle = (x, y, colour, middle) =>
  `<path d="${[0, 72, 144, 216, 288].map((deg) => round(x + Math.sin((deg * Math.PI) / 180) * 1.5, y - Math.cos((deg * Math.PI) / 180) * 1.5, 1.15)).join('')}" fill="${colour}"/><circle cx="${x}" cy="${y}" r=".9" fill="${middle}"/>`;

const SPRINKLES = [
  [12, 24],
  [76, 24],
  [10, 44],
  [78, 44],
  [20, 34],
  [68, 33],
  [44, 21],
]
  .map(([x, y], i) => (i % 3 ? sprinkle(x, y, '#8a6bdb', '#f2b649') : sprinkle(x, y, '#f2b649', '#fff3cf')))
  .join('');

export default {
  colours: {
    face: '#fffdff',
    ink: '#3b2a70',
    red: '#c9304e',
    back: '#5b3fa6',
    line: '#7656c0',
    emblem: '#e49b2f',
    gold: '#e5a02c',
    edge: '#c1aee6',
  },
  art: {
    letters,
    // with a sprig
    pip: (suit) => `<path class="pip" fill-rule="evenodd" d="${SUITS[suit]}"/>`,
    // a wreath with a bow
    ace: () =>
      `<g opacity=".5"><path d="${WREATH}"/><path class="k-line" style="stroke-width:1.1" d="M-5 30.5A31 31 0 0 1-22-21.5M5 30.5A31 31 0 0 0 22-21.5"/><path d="M0 31C-3 27.5-8.5 27-9.5 30.5C-9.8 34-4 34 0 31C3 27.5 8.5 27 9.5 30.5C9.8 34 4 34 0 31Z"/><path class="k-line" style="stroke-width:1.3" d="M-1 32L-5 36M1 32L5 36"/></g>`,
    // a bicycle, a bottle of perfume and a donkey
    court: (rank, put) => COURTS[rank](put),
    // the bunch
    back: (c) =>
      back(
        c,
        '<rect x="3" y="3" width="82" height="122" fill="url(#dusk)"/>' +
          twoWay(SPRINKLES, 'cloth') +
          twoWay(
            `<path d="${STEMS}" fill="none" stroke="#9fd0a0" stroke-width="1.2" stroke-linecap="round"/>${HEADS}`,
            'bunch'
          ) +
          '<path d="M44 64C37 55 22 54 20.5 62C19.5 70 34 71 44 64C51 73 66 74 67.5 66C68.5 58 54 57 44 64Z" fill="#f6c667" stroke="#c4821d" stroke-width="1"/><path d="M44 64C38 59.5 29 58 26 61.5M44 64C50 68.5 59 70 62 66.5" fill="none" stroke="#c4821d" stroke-width=".8" stroke-linecap="round"/><rect x="40" y="60" width="8" height="8" rx="2.5" fill="#f9d58a" stroke="#c4821d" stroke-width="1"/>' +
          twoWay(
            `<path d="M3 3H85V13.8H3Z" fill="#f2b649"/><path d="M3 4.8H85M3 13.8H85" stroke="#7b5cc9" stroke-width="1.5"/><path d="M3 15.8H85" stroke="#f2b649" stroke-width=".9"/>${Array.from({ length: 11 }, (_, i) => (i % 2 ? `<circle cx="${4 + i * 8}" cy="9.3" r=".9" fill="#7b5cc9"/>` : sprinkle(4 + i * 8, 9.3, '#7b5cc9', '#fff3cf'))).join('')}`,
            'edge'
          ),
        {
          defs: '<radialGradient id="dusk" gradientUnits="userSpaceOnUse" cx="44" cy="64" r="64"><stop stop-color="#8466cf"/><stop offset=".6" stop-color="#5f43ac"/><stop offset="1" stop-color="#4c3394"/></radialGradient>',
        }
      ),
  },
};
