// Sunflower: a great sunflower in a field of them. The court is a bee, a sunflower and
// a rooster, and petals go around the aces.
import letters from './letters/farm.js';
import { SOFT, around, back, hat, ribbon, shape, stamp, twoWay } from './kit.js';

/** `n` petals around 0,0 as one path, from `inner` to `outer`, the first turned by `turn`. */
const petals = (n, inner, outer, wide, turn = 0) => {
  // this share of the way from the inside of a petal to its tip
  const at = (share) => (inner + (outer - inner) * share).toFixed(1);
  const one = `M0 -${at(0)}C-${wide} -${at(0.35)} -${wide * 0.9} -${at(0.72)} 0 -${at(1)}C${wide * 0.9} -${at(0.72)} ${wide} -${at(0.35)} 0 -${at(0)}Z`;
  return Array.from({ length: n }, (_, i) => stamp(one, 0, 0, turn + (i * 360) / n)).join('');
};
const [OUTER, INNER, RAYS] = [petals(16, 17, 36, 6), petals(16, 17, 33, 5.5, 11.25), petals(20, 25.5, 36, 3)];
// the rooster's tail, in feathers that take turns
const TAIL = [
  [
    [56, 86, 4],
    [64, 71, 5],
    [71, 54, 5],
    [80, 49, 3],
    [84.5, 54, 0.8],
  ],
  [
    [57, 94, 4],
    [72, 83, 5],
    [80, 71, 4.5],
    [85, 69, 2],
    [86, 73, 0.8],
  ],
].map((f) => ribbon(f));
const BETWEEN = [
  [
    [56, 84, 4],
    [60, 68, 4.5],
    [64, 52, 4],
    [71, 43.5, 2.5],
    [76, 45, 0.8],
  ],
  [
    [57, 91, 4],
    [70, 77, 5],
    [78, 62, 4.5],
    [84, 60, 2.5],
    [86, 63.5, 0.8],
  ],
  [
    [57, 97, 4],
    [71, 92, 4.5],
    [79, 83, 3.5],
    [84, 83, 1.5],
    [85, 86, 0.7],
  ],
]
  .map((f) => ribbon(f))
  .join('');

const COURTS = {
  // a bee
  11: (put) =>
    '<g class="k-soft"><path d="M43 72C32 65 27 50 34 45.5C43 41 51 57 49 72Z"/><path d="M51 72C49 60 54 46.5 62.5 48C70.5 51 63 65 56 72Z"/></g><path class="k-line k-soft" style="stroke-width:1.7" stroke-dasharray=".1 4" d="M10 97C13 109 26 117.5 40 114.5S60 113.5 72 118"/>' +
    '<path class="k-line" style="stroke-width:2.4" d="M38 103L36 109.5M48 103.5L48 110M57 100.5L59.5 106.5"/><path d="M69 83C69 95 57 105 41 105C27 105 14.5 98 9 89.5C14.5 80.5 27 69.5 43 68.5C59 67.5 69 72 69 83Z"/>' +
    '<g class="k-cut"><path d="M27.5 73C23.5 81 23.5 94.5 28.5 102.5L35.5 104.7C30.5 95 30.5 79.5 35 70ZM16 80.5C14 85 14.3 92.5 17 97.5L21.5 100C18.8 94 18.5 84.5 21 76.5Z"/></g>' +
    `<circle class="k-edge" cx="64.5" cy="83.5" r="14"/><path class="k-line" d="M75.5 75C78.5 70 81.5 70 83.5 72.5"/><circle cx="84" cy="73" r="2"/><g class="k-cut"><circle cx="66.5" cy="82" r="3.7"/><path class="k-line" style="stroke-width:1.8" d="M67.5 90Q72 91 74.5 87"/><circle class="k-soft" cx="59" cy="90" r="2.8"/>${put(41.2, 88, 13.5)}</g><circle cx="67.7" cy="81.3" r="1.7"/>${hat(11, 61.5, 72.5, 0.72, -14)}`,
  // a sunflower
  12: (put) =>
    `<g transform="translate(44 83)"><path class="k-soft" d="${INNER}"/><path class="k-edge" style="stroke-width:1.4" d="${OUTER}"/><circle class="k-edge" r="20.5"/></g>` +
    '<g class="k-cut"><circle cx="36" cy="78.5" r="3.3"/><circle cx="52" cy="78.5" r="3.3"/><path class="k-line" style="stroke-width:1.3" d="M33 77L30.3 75.8M33.9 75.4L32 73.2M55 77L57.7 75.8M54.1 75.4L56 73.2"/><path class="k-line" d="M39.5 84Q44 88 48.5 84"/><path class="k-soft" d="M30.5 85h.1M57.5 85h.1" stroke="currentColor" stroke-width="4.8" stroke-linecap="round"/>' +
    `${put(44, 95.5, 11.5)}</g><circle cx="36.9" cy="77.6" r="1.2"/><circle cx="52.9" cy="77.6" r="1.2"/>${hat(12, 44, 65, 0.94)}`,
  // a rooster
  13: (put) =>
    `<path class="k-soft" d="${BETWEEN}"/>${TAIL.map((d) => `<path class="k-edge" style="stroke-width:1.6" d="${d}"/>`).join('')}<g class="k-gold"><path class="k-line" style="stroke-width:2.8" d="M36.5 104V116.5M48.5 104V116.5M31 117.5H40M43 117.5H52"/><path fill="currentColor" d="M22.5 60.5L10.5 65.5L22.5 69.5Z"/></g>` +
    '<path class="k-edge" d="M22.5 59.5C27.5 52.5 38 54 39.5 62.5C41 71.5 47 77.5 56 78C60.5 78.3 63.5 76.5 66.5 73.5C71 86 65.5 102 51 106.5C38.5 110 24.5 105.5 19.5 94.5C16.5 87.5 18 79.5 20 73C21 68.5 20 63.5 22.5 59.5Z"/>' +
    `<g class="k-cut"><circle cx="28.5" cy="63" r="3.1"/><path class="k-line k-soft" style="stroke-width:1.8" d="M25.5 86Q28.5 89.5 26.5 94M58 90Q55 98 47.5 100.5M61 84.5Q60.5 88 59 90"/>${put(43, 91, 16.5)}</g><path class="k-edge" style="stroke-width:1.8" d="M22.5 69C18 74 18 81.5 22 82S28 75.5 26 69.5Z"/><circle cx="27.7" cy="62.8" r="1.4"/>${hat(13, 31, 57.5, 0.78, -5)}`,
};

// ---------------- the back ----------------
const RING = [
  [20, 10.8],
  [14, 7.6],
  [8, 4.4],
];
const LEAF = 'M0 0C-9 -3 -14 -13 -9 -24C2 -22 9 -12 6 -2Z';
// where the flowers and leaves are: x, y, how big; and for the leaves how far turned
const FLOWERS = [
  [35, 7, 0.46],
  [58, 8, 0.44],
  [11, 13, 0.56],
  [79, 15, 0.54],
  [8, 44, 0.46],
  [80, 43, 0.4],
];
const LEAVES = [
  [24, 34, -40, 0.9],
  [66, 30, 50, 0.9],
  [47, 24, 10, 0.8],
  [12, 34, -10, 0.7],
  [72, 56, 70, 0.8],
  [14, 62, -80, 0.8],
];

export default {
  colours: { red: '#c8371f', back: '#4c7a21', line: '#ffce3a', emblem: '#ffce3a', gold: '#eba313' },
  art: {
    letters,
    // soft ones
    pip: (suit) => shape(SOFT, suit),
    // a sunflower's petals
    ace: () => `<path opacity=".5" d="${RAYS}"/>`,
    // a bee, a sunflower and a rooster
    court: (rank, put) => COURTS[rank](put),
    // a great flower in the middle, and the field around it
    back: (c) => {
      const flower = `<path d="${petals(16, 11, 30, 5.2)}" fill="#ee9d0f"/><path d="${petals(16, 11, 27.5, 4.8, 11.25)}" fill="#ffc92b"/><circle r="13.5" fill="#4a2709"/><circle r="12.5" fill="#73420f"/><g fill="#3a1d06">${RING.map(([n, r]) => around(n, `<circle cy="-${r}" r="1.15"/>`)).join('')}</g><circle r="2.5" fill="#94a23a"/>`;
      return back(
        c,
        twoWay(
          `<path d="${LEAVES.map(([x, y, deg, size]) => stamp(LEAF, x, y, deg, size)).join('')}" fill="#3c6518"/><path d="${LEAVES.map(([x, y, deg, size]) => stamp(LEAF, x + 3, y + 7, deg + 24, size * 0.85)).join('')}" fill="#72a532"/>` +
            FLOWERS.map(
              ([x, y, size]) => `<use href="#flower" transform="translate(${x} ${y}) scale(${size})"/>`
            ).join('')
        ) + '<use href="#flower" transform="translate(44 64)"/>',
        {
          field: 'url(#field)',
          defs: `<g id="flower">${flower}</g><radialGradient id="field"><stop stop-color="#5f9427"/><stop offset="1" stop-color="#3f6b1b"/></radialGradient>`,
        }
      );
    },
  },
};
