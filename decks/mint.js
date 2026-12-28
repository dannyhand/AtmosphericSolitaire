// Mint: two sprigs of mint around a flower, with the sun on them. The court lives on the
// leaves: a caterpillar, a ladybird that wears the suit as her spots, and a mantis. The suits
// have veins like a leaf, and dewdrops lie around the aces.
import letters from './letters/fresh.js';
import { SOFT, around, back, both, hat, ribbon, round, shape, stamp, twoWay } from './kit.js';

// ---------------- the leaf ----------------
/** How wide a leaf is on each side, that far from its foot (0) to its tip (1). */
const wide = (t) => 6.6 * Math.sin(Math.PI * t ** 0.72) ** 0.85;
// one of 13 x 20, from 0,0 upwards, with teeth along its edge
const LEAF = (() => {
  const n = 7;
  // the teeth of one side, from the foot to the tip or back
  const teeth = (side) =>
    Array.from({ length: n }, (_, i) => {
      const [a, b] = side > 0 ? [i / n, (i + 1) / n] : [1 - i / n, 1 - (i + 1) / n];
      const out = Math.max(a, b) - 0.25 / n;
      const [tip, foot] = [side * (wide(out - 0.3 / n) + 1.3), side * (b % 1 ? wide(b) : 0)];
      return `Q${tip.toFixed(2)} ${(-20 * out).toFixed(2)} ${foot.toFixed(2)} ${(-20 * b).toFixed(2)}`;
    }).join('');
  return `M0 0${teeth(1)}${teeth(-1)}Z`;
})();
// the veins of a leaf: one down the middle, and four to each side
const VEINS = `M0 0L0-17.5${[0.16, 0.32, 0.48, 0.64]
  .map((t) =>
    [1, -1]
      .map(
        (side) =>
          `M0 ${(-20 * t).toFixed(1)}Q${(side * wide(t) * 0.5).toFixed(1)} ${(-20 * t - 0.9).toFixed(1)} ${(side * wide(t + 0.14) * 0.82).toFixed(1)} ${(-20 * t - 3.6).toFixed(1)}`
      )
      .join('')
  )
  .join('')}`;

// the veins of the suits: the club is a clover, with three leaves
const RIBS = [
  'M0 14V-9.5M0 7.5L4-1M0 7.5L-4-1M0 1.5L6.5-3.5M0 1.5L-6.5-3.5M0-4.5L3.5-7.8M0-4.5L-3.5-7.8',
  'M0 14V-5.5M0 8L6 1.5M0 8L-6 1.5M0 2.5L10-6M0 2.5L-10-6M0-2.5L6.5-9.5M0-2.5L-6.5-9.5',
  'M0 14V-10M0 7L9.5 3.5M0 7L-9.5 3.5M0 1.5L7.5-2.5M0 1.5L-7.5-2.5M0-4L4-7.5M0-4L-4-7.5',
  'M0 14V-11.5M0-5.5L3.3-8.8M0-5.5L-3.3-8.8M0 2.2L11 2.7M0 2.2L-11 2.7M5.5 2.5L8.7-.8M5.5 2.5L8.3 6M-5.5 2.5L-8.7-.8M-5.5 2.5L-8.3 6',
];

// a big drop and a small one, in turns
const DEW = [
  [
    'M0-36.5C3-32.5 4.7-30 4.7-27.6A4.7 4.7 0 0 1-4.7-27.6C-4.7-30-3-32.5 0-36.5Z',
    'M-2.3-27.8A2.5 2.5 0 0 0-.5-25.4',
    0.6,
  ],
  ['M0-32.5C1.9-30 2.9-28.3 2.9-26.9A2.9 2.9 0 0 1-2.9-26.9C-2.9-28.3-1.9-30 0-32.5Z', '', 0.35],
]
  .map(
    ([drop, shine, opacity], k) =>
      `<g opacity="${opacity}">${around(9, `<path d="${drop}"/>`, k * 20, 360 + k * 20)}</g>${shine && `<g class="k-cut">${around(9, `<path class="k-line" style="stroke-width:1.2" d="${shine}"/>`)}</g>`}`
  )
  .join('');

// ---------------- the court ----------------
const MANTIS_ARM = [
  [
    [42, 86, 2.4],
    [34.5, 95, 2.7],
    [27, 102.5, 2.9],
  ],
  [
    [27.5, 104, 2.6],
    [20.5, 94, 4.3],
    [14.5, 80.5, 2.6],
  ],
  [
    [14, 80.5, 2.3],
    [23, 84.5, 2.1],
    [30.5, 93.5, 0.5],
  ],
]
  .map((points) => `<path class="k-edge" style="stroke-width:1.5" d="${ribbon(points)}"/>`)
  .join('');

const COURTS = {
  // a caterpillar
  11: (put) =>
    '<path class="k-soft" d="M5 113C14 104.5 34 102.5 52 103.5C66 104.5 77 107.5 84 111C76 117 62 120 46 120C28 120 12 118 5 113Z"/><g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.3" d="M9 113C30 111.5 60 111 79 111.5M20 112.2L27 117.5M34 111.7L42 118M50 111.3L58 117.5M65 111.2L71 115.5M16 112.5L22 107.5M29 111.9L35 105.5"/></g>' +
    '<circle class="k-edge" cx="77" cy="103.5" r="6.2"/><circle class="k-edge" cx="69.5" cy="97.5" r="8"/><circle class="k-edge" cx="60" cy="100" r="9"/><circle class="k-edge" cx="48.7" cy="104.5" r="11"/><circle class="k-edge" cx="36.5" cy="97.5" r="9.8"/>' +
    '<path class="k-line" style="stroke-width:2.2" d="M46.5 67L53 60.5M23.5 67L17 60.5"/><circle cx="53.8" cy="59.7" r="2.2"/><circle cx="16.2" cy="59.7" r="2.2"/><circle class="k-edge" cx="35" cy="79" r="15.5"/>' +
    `<g class="k-cut">${put(52, 106.3, 10.5)}<circle cx="28.5" cy="78.5" r="3.2"/><circle cx="41.5" cy="78.5" r="3.2"/><path class="k-line" style="stroke-width:1.8" d="M31 85Q35 89 39 85"/><path class="k-soft" d="${round(22.9, 84.5, 2.3)}${round(47.1, 84.5, 2.3)}${round(64.3, 97.5, 2)}${round(72.5, 95.5, 1.9)}${round(79, 102.5, 1.5)}"/></g><circle cx="29.5" cy="77.5" r="1.1"/><circle cx="42.5" cy="77.5" r="1.1"/>${hat(11, 35, 67.5, 0.96, -4)}`,
  // a ladybird
  12: (put) =>
    `${both('<path class="k-line" style="stroke-width:2.3" d="M23 84L13 77.5M20 95H9.5M23 106L14 113"/><path class="k-line" style="stroke-width:1.8" d="M36.5 62Q32.5 55.5 26.5 56.5"/><circle cx="25.8" cy="56.8" r="2"/>')}` +
    '<ellipse class="k-edge" cx="44" cy="96" rx="26" ry="23.5"/><circle class="k-edge" cx="44" cy="72.5" r="14"/>' +
    `<g class="k-cut"><path class="k-line" style="stroke-width:1.5" d="M44 87.5V119"/><path d="M44 111L40.5 120H47.5Z"/>${put(31.5, 93, 12.5)}${put(56.5, 93, 12.5)}${put(34.5, 108.5, 10.5)}${put(53.5, 108.5, 10.5)}` +
    `${both('<path class="k-line" style="stroke-width:2.2" d="M34.5 72Q38.5 76 42 72"/><path class="k-line" style="stroke-width:1.4" d="M34.8 72.5L32.6 74.3M37 74.2L35.9 76.6"/>')}<path class="k-line" style="stroke-width:1.8" d="M41 80Q44 82.5 47 80"/></g>${hat(12, 44, 62, 0.9)}`,
  // a mantis
  13: (put) =>
    `${both('<path class="k-line k-soft" style="stroke-width:2" d="M37 101L25.5 107.5L21 119.5"/><path class="k-line" style="stroke-width:1.3" d="M36 56C31 47 23 44 13.5 46.5"/>')}` +
    '<path class="k-edge" d="M44 84C53 88 57 98 56 108C55 115.5 50 119.5 44 119.5S33 115.5 32 108C31 98 35 88 44 84Z"/><path d="M40 74H48L49.5 92H38.5Z"/>' +
    `${both(MANTIS_ARM)}<path class="k-edge" d="M21 57C24 52 32 54.5 44 54.5S64 52 67 57C68.5 62.5 61 68.5 55 73C51 76 48 81.5 44 81.5S37 76 33 73C27 68.5 19.5 62.5 21 57Z"/>` +
    `<g class="k-cut">${both('<ellipse cx="29" cy="61" rx="6" ry="7.2" transform="rotate(-28 29 61)"/>')}<path d="M44 71C41.8 68.6 37 68.8 34.5 72C37.8 74.2 42 73.8 44 72.1C46 73.8 50.2 74.2 53.5 72C51 68.8 46.2 68.6 44 71Z"/>${put(44, 104.5, 15)}</g>${both('<circle cx="31" cy="61.5" r="2.9"/>')}<g class="k-cut"><circle cx="32" cy="60.5" r="1"/><circle cx="56" cy="60.5" r="1"/></g>${hat(13, 44, 57, 0.82)}`,
};

// ---------------- the back ----------------
/** A sprig along the curve through four handles: its leaves in pairs, and the last one at the tip. */
function sprig([a, b, c, d], pairs, big) {
  /** Where it is on its way, and in which direction, `t` from its foot. */
  const at = (t) => {
    const [x, y] = [0, 1].map(
      (k) => (1 - t) ** 3 * a[k] + 3 * (1 - t) ** 2 * t * b[k] + 3 * (1 - t) * t * t * c[k] + t ** 3 * d[k]
    );
    const [dx, dy] = [0, 1].map(
      (k) => (1 - t) ** 2 * (b[k] - a[k]) + 2 * (1 - t) * t * (c[k] - b[k]) + t * t * (d[k] - c[k])
    );
    return [x, y, (Math.atan2(dx, -dy) * 180) / Math.PI];
  };
  const leaves = Array.from({ length: pairs }, (_, i) => {
    const t = 0.04 + (0.92 * i) / pairs;
    const [x, y, deg] = at(t);
    const size = big * (1 - 0.5 * t);
    return [58, -58].map((side) => [x, y, deg + side * (1 - 0.25 * t), size, i]);
  }).flat();
  const [x, y, deg] = at(1);
  leaves.push([x, y, deg, big * 0.62, pairs]);
  const tones = ['#2fbd93', '#1fa981'];
  return (
    `<path d="M${a.join(' ')}C${[b, c, d].map((p) => p.join(' ')).join(' ')}" fill="none" stroke="#0a5a46" stroke-width="1.7" stroke-linecap="round"/>` +
    leaves
      .map(
        ([lx, ly, turn, size, i]) =>
          `<path d="${stamp(LEAF, lx, ly, turn, size)}" fill="${tones[i % 2]}" stroke="#0b6b53" stroke-width=".6"/><path d="${stamp(VEINS, lx, ly, turn, size)}" fill="none" stroke="#a9efd6" stroke-width=".55" stroke-linecap="round" opacity=".85"/>`
      )
      .join('')
  );
}
// the garland along the edge
const GARLAND = Array.from({ length: 12 }, (_, i) =>
  [-52, 52].map((side) => {
    const [x, deg] = [-3 + i * 7.7 + (side > 0 ? 3.8 : 0), 90 + side];
    return `<path d="${stamp(LEAF, x, 9.2, deg, 0.52)}" fill="${side > 0 ? '#4fcba4' : '#86e2c3'}" stroke="#0b6b53" stroke-width=".6"/><path d="${stamp(VEINS, x, 9.2, deg, 0.52)}" fill="none" stroke="#0f8f70" stroke-width=".45" stroke-linecap="round" opacity=".7"/>`;
  })
)
  .flat()
  .join('');
// a ladybird on a leaf
const LADYBIRD =
  '<g transform="translate(25.5 41.5) rotate(38)"><path d="M-3.2-1.5L-4.6-2.5M-3.6 .6H-5M3.2-1.5L4.6-2.5M3.6 .6H5" stroke="#26282b" stroke-width=".6" stroke-linecap="round"/><circle cy="-2.7" r="1.9" fill="#26282b"/><ellipse cy=".5" rx="3.4" ry="3.5" fill="#e23c36"/><path d="M0-3V4" stroke="#26282b" stroke-width=".6"/><path d="M-1.7-.6h.1M1.6-.6h.1M-1.5 1.9h.1M1.4 1.9h.1" stroke="#26282b" stroke-width="1.3" stroke-linecap="round"/></g>';

export default {
  colours: {
    face: '#ffffff',
    ink: '#134a3c',
    red: '#d42c4c',
    back: '#0d8064',
    line: '#10a37f',
    emblem: '#ffc94d',
    gold: '#eaa61c',
    edge: '#8fcfb9',
  },
  art: {
    letters,
    // leaves with veins
    pip: (suit) =>
      `${shape(SOFT, suit)}<g class="k-cut"><path class="k-line" style="stroke-width:1.15" d="${RIBS[suit]}"/></g>`,
    // dewdrops
    ace: () => DEW,
    // a caterpillar, a ladybird and a mantis
    court: (rank, put) => COURTS[rank](put),
    // the sprigs
    back: (c) =>
      back(
        c,
        `<rect x="3" y="3" width="82" height="122" fill="url(#sun)"/>${twoWay('<g fill="#c9ffe9" opacity=".13"><circle cx="70" cy="30" r="9"/><circle cx="61" cy="43" r="5"/><circle cx="77" cy="50" r="6.5"/><circle cx="19" cy="24" r="5"/></g>', 'light')}` +
          twoWay(
            sprig(
              [
                [8, 71],
                [10, 46],
                [24, 28],
                [58, 27],
              ],
              7,
              0.94
            ) + LADYBIRD,
            'sprig'
          ) +
          twoWay(
            `<path d="M3 3H85V14.5H3Z" fill="#0a5f49"/><path d="M3 9.2H85" stroke="#0b6b53" stroke-width="1.2"/>${GARLAND}`,
            'edge'
          ) +
          `<g transform="translate(44 64)">${around(6, '<path d="M0-1.5C-4.5-4.5-5-11.5 0-14C5-11.5 4.5-4.5 0-1.5Z" fill="#b99cf0" stroke="#7d5cc4" stroke-width=".8"/><path d="M0-3.5V-9.5" stroke="#7d5cc4" stroke-width=".8" stroke-linecap="round"/>')}<circle r="3.7" fill="#ffd661" stroke="#c98f1f" stroke-width=".8"/></g>`,
        {
          defs: '<radialGradient id="sun" gradientUnits="userSpaceOnUse" cx="44" cy="64" r="66"><stop stop-color="#5fd3ac"/><stop offset=".55" stop-color="#149273"/><stop offset="1" stop-color="#0b6f57"/></radialGradient>',
        }
      ),
  },
};
