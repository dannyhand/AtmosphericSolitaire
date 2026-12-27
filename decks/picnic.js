// Picnic: a cherry pie on a checked cloth. The court is an ant who has found a strawberry, a
// slice of watermelon and the pie, the suits are checked like the cloth, and the aces lie on
// a plate.
import letters from './letters/tasty.js';
import {
  SOFT,
  around,
  back,
  both,
  hat,
  outline,
  round,
  shape,
  slice,
  smooth,
  stamp,
  twoWay,
  wavy,
} from './kit.js';

// the light stripes across the suits, both ways
const CHECKS = SOFT.map((d) => {
  const points = outline(d, 10);
  return [0, 1].map((axis) =>
    [-12.9, -5.5, 1.9, 9.3].map((at) => slice(points, at, at + 3.7, axis)).join('')
  );
});
const PLATE = wavy(33.3, 1.5, 20, 160) + round(0, 0, 26);

// ---------------- the court ----------------
const STRAWBERRY =
  '<path class="k-edge" d="M0 11C-5.5 8-9 2.5-7.5-2.5C-6.5-5.5-3-6 0-4.5C3-6 6.5-5.5 7.5-2.5C9 2.5 5.5 8 0 11Z"/><g class="k-cut"><path class="k-line" style="stroke-width:1.3" d="M-3.5 .5V1.5M0 3.5V4.5M3.5 .5V1.5M-2 6.5V7.2M2.3 6.2V7M0-1.5V-.8"/></g><path class="k-edge" style="stroke-width:1.3" d="M0-3.5L-6-3L-4-6.5L-6.5-9L-1.5-8L0-11.5L1.5-8L6.5-9L4-6.5L6-3Z"/>';
const SEED = 'M0-2.3C1.5-.5 1.7 2 0 2.3C-1.7 2-1.5-.5 0-2.3Z';
const SEEDS = [
  [44, 71.5, 0],
  [27, 93, 14],
  [61, 93, -14],
  [31.5, 101, 8],
  [56.5, 101, -8],
  [20.5, 100.5, 18],
  [67.5, 100.5, -18],
]
  .map(([x, y, deg]) => stamp(SEED, x, y, deg, 1.05))
  .join('');
// the holes in the pie's crust, between its strips, seen a little from the side
const LATTICE = [
  [15.5, 82, 0.9],
  [21.5, 75.5, 1],
  [21.5, 88.5, 1],
  [27.5, 95, 0.95],
  [35.5, 98.5, 0.9],
  [44, 95.5, 0.9],
  [28.5, 69.5, 0.85],
  [52.5, 98.5, 0.9],
  [60.5, 95, 0.95],
  [66.5, 88.5, 1],
  [66.5, 75.5, 1],
  [72.5, 82, 0.9],
  [59.5, 69.5, 0.85],
]
  .map(([x, y, size]) => stamp('M0-3L4.3 0L0 3L-4.3 0Z', x, y, 0, size))
  .join('');
// its edge, pinched all around
const CRUST = smooth(
  Array.from({ length: 96 }, (_, i) => {
    const a = (i * Math.PI) / 48;
    const far = 1 + 0.035 * Math.cos(a * 24);
    return [44 + Math.sin(a) * 37 * far, 82.5 - Math.cos(a) * 23 * far];
  })
);
const COURTS = {
  // an ant
  11: (put) =>
    `${both('<path class="k-line" style="stroke-width:2.5" d="M39 94L26 95.5L18.5 104M38 104L28 110L24.5 119"/><path class="k-line" style="stroke-width:2.2" d="M34 64C30 55.5 23.5 53 17 56"/><circle cx="16" cy="56.8" r="2.3"/>')}<path class="k-line" style="stroke-width:2.5" d="M39 90L26 85.5L16.5 90.5M49 90L61 88L70.5 80"/>` +
    `<ellipse class="k-edge" cx="44" cy="108" rx="11.5" ry="12"/><circle class="k-edge" cx="44" cy="91" r="7.5"/><ellipse class="k-edge" cx="44" cy="73.5" rx="16.5" ry="14"/>` +
    `<g class="k-cut"><circle cx="36.5" cy="73" r="4.2"/><circle cx="51.5" cy="73" r="4.2"/><path class="k-line" style="stroke-width:1.8" d="M39.5 81Q44 84.5 48.5 81"/>${put(44, 108, 13.5)}</g><circle cx="37.8" cy="72.8" r="2.3"/><circle cx="50.2" cy="72.8" r="2.3"/><g class="k-cut"><circle cx="38.7" cy="71.8" r=".9"/><circle cx="51.1" cy="71.8" r=".9"/></g><g transform="translate(74 76) rotate(10) scale(.95)">${STRAWBERRY}</g>${hat(11, 44, 63.5, 0.98, -3)}`,
  // a slice of watermelon
  12: (put) =>
    '<path class="k-edge" d="M9.5 98.5C18 109.5 30 115 44 115S70 109.5 78.5 98.5L82 101.5C73 114 59.5 120.5 44 120.5S15 114 6 101.5Z"/><path class="k-edge" d="M44 50.5C45.5 50.5 46.7 51.2 47.5 52.5L75.5 95.5C67.5 105 56.5 110 44 110S20.5 105 12.5 95.5L40.5 52.5C41.3 51.2 42.5 50.5 44 50.5Z"/>' +
    `<g class="k-cut"><path d="${SEEDS}"/>${both('<path class="k-line" style="stroke-width:2.3" d="M30.5 82Q35 86.5 39.5 82"/><path class="k-line" style="stroke-width:1.4" d="M30.8 82.5L28.5 84.2M33 84.4L31.8 86.7"/>')}<path class="k-line" style="stroke-width:1.8" d="M40.5 88.5Q44 91.5 47.5 88.5"/>${put(44, 100, 13.5)}</g>${hat(12, 44, 64, 0.94)}`,
  // the pie
  13: (put) =>
    '<path class="k-line k-soft" style="stroke-width:2.2" d="M16 58C12.5 54 19 50.5 15.5 46M72 58C68.5 54 75 50.5 71.5 46"/><path class="k-edge" d="M9 86H79L70.5 113C69 117.5 57 119.8 44 119.8S19 117.5 17.5 113Z"/>' +
    `<path class="k-edge" d="${CRUST}"/><g class="k-cut"><ellipse class="k-line k-soft" style="stroke-width:1.3" cx="44" cy="82.5" rx="32.5" ry="18.7"/><path class="k-soft" d="${LATTICE}"/><circle cx="34.5" cy="76" r="4.3"/><circle cx="53.5" cy="76" r="4.3"/><path d="M44 85.8C41 82.2 33.5 82.5 28.5 88.3C34 92 41 91.5 44 88.7C47 91.5 54 92 59.5 88.3C54.5 82.5 47 82.2 44 85.8Z"/>${put(44, 113, 10)}` +
    `<path class="k-line k-soft" style="stroke-width:1.3" d="M22 107L24.5 114.5M31.5 110.5L32.5 117M66 107L63.5 114.5M56.5 110.5L55.5 117"/></g><circle cx="35.3" cy="76.5" r="2.3"/><circle cx="52.7" cy="76.5" r="2.3"/>${hat(13, 44, 64.5, 0.96)}`,
};

// ---------------- the back ----------------
const [RED, LEAF] = ['#d9434e', '#4a9a4c'];
/** The stripes of the cloth: from the middle outwards, so that it's the same upside down. */
const STRIPES = [0, 1, 2, 3, 4, 5].flatMap((i) => [i * 13 - 3.25, -i * 13 - 3.25]);
/** A daisy of the lawn. */
const daisy = (x, y, r) =>
  `<g transform="translate(${x} ${y})">${around(9, `<ellipse cy="${-r * 0.66}" rx="${r * 0.24}" ry="${r * 0.4}" fill="#fff" stroke="#d8c9bd" stroke-width=".3"/>`)}<circle r="${r * 0.3}" fill="#ffc83a" stroke="#d58f1c" stroke-width=".4"/></g>`;
/** A strawberry for the back. */
const strawberry = (x, y, deg, size) =>
  `<g transform="translate(${x} ${y}) rotate(${deg}) scale(${size})"><path d="M0 11C-5.5 8-9 2.5-7.5-2.5C-6.5-5.5-3-6 0-4.5C3-6 6.5-5.5 7.5-2.5C9 2.5 5.5 8 0 11Z" fill="#e02f3c" stroke="#9c1a27" stroke-width=".9"/><path d="M-3.5 .5V1.5M0 3.5V4.5M3.5 .5V1.5M-2 6.5V7.2M2.3 6.2V7M0-1.5V-.8" stroke="#ffd98a" stroke-width="1.1" stroke-linecap="round"/><path d="M0-3.5L-6-3L-4-6.5L-6.5-9L-1.5-8L0-11.5L1.5-8L6.5-9L4-6.5L6-3Z" fill="${LEAF}" stroke="#2c6a31" stroke-width=".7" stroke-linejoin="round"/></g>`;
/** An ant on its way. */
const ant = (x, y, deg) =>
  `<g transform="translate(${x} ${y}) rotate(${deg})"><path d="M-1.5-.5L-2.7-2.3M-.3-.6L-.3-2.7M.9-.5L2-2.3M-1.5 .5L-2.7 2.3M-.3 .6L-.3 2.7M.9 .5L2 2.3M3.3-.5L4.6-1.5M3.3 .5L4.6 1.5" stroke="#3a2226" stroke-width=".45" stroke-linecap="round"/><ellipse cx="-2.3" rx="1.6" ry="1.15" fill="#3a2226"/><circle r=".85" fill="#3a2226"/><circle cx="2.3" r="1.05" fill="#3a2226"/></g>`;
// the strips of the pie's crust
const STRIPS = [-9.6, -3.2, 3.2, 9.6]
  .map((at) => {
    const half = Math.sqrt(14.5 ** 2 - at ** 2);
    return `M${at} ${(-half).toFixed(1)}V${half.toFixed(1)}`;
  })
  .join('');
const FORK = [
  ['#8d97a6', 2.2],
  ['#f2f5f9', 1.2],
]
  .map(
    ([colour, wide]) =>
      `<g fill="none" stroke="${colour}" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="${wide}" d="M-3.3-15V-8M-1.1-15V-8M1.1-15V-8M3.3-15V-8"/><path stroke-width="${wide}" fill="${colour}" d="M-3.3-8.5H3.3C3.3-5.5 1.5-4.5 .7-3L1.2 13.5C1.2 15.3-1.2 15.3-1.2 13.5L-.7-3C-1.5-4.5-3.3-5.5-3.3-8.5Z"/></g>`
  )
  .join('');

export default {
  colours: {
    face: '#fffdfa',
    ink: '#3f2b2d',
    red: '#d2323f',
    back: RED,
    line: RED,
    emblem: LEAF,
    gold: '#eba62a',
    edge: '#ecbfb4',
  },
  art: {
    letters,
    // checked
    pip: (suit) =>
      `${shape(SOFT, suit)}<g class="k-cut"><path opacity=".27" d="${CHECKS[suit][0]}"/><path opacity=".27" d="${CHECKS[suit][1]}"/></g>`,
    // a plate
    ace: () =>
      `<path opacity=".3" fill-rule="evenodd" d="${PLATE}"/><path class="k-line" opacity=".45" style="stroke-width:1" d="${round(0, 0, 28)}"/><g class="k-cut">${around(20, '<circle cy="-31.3" r=".95"/>')}</g>`,
    // an ant, a slice of watermelon and a pie
    court: (rank, put) => COURTS[rank](put),
    // the cloth
    back: (c) =>
      back(
        c,
        `<rect x="3" y="3" width="82" height="122" fill="#fff8f2"/><path d="${STRIPES.map((at) => `M${44 + at} 3H${44 + at + 6.5}V125H${44 + at}Z`).join('')}" fill="${RED}" opacity=".52"/><path d="${STRIPES.map((at) => `M3 ${64 + at}V${64 + at + 6.5}H85V${64 + at}Z`).join('')}" fill="${RED}" opacity=".52"/>` +
          twoWay(
            '<path d="M5 6.3H83" stroke="#fff" stroke-width=".8" stroke-dasharray="2.6 1.8" opacity=".9"/>',
            'hem'
          ) +
          twoWay(
            `<g transform="translate(15 64)">${FORK}</g>${strawberry(22, 28, -24, 0.72)}${strawberry(32, 24, 16, 0.6)}${daisy(68, 27, 6)}${daisy(76.5, 36, 4.2)}${daisy(58.5, 21, 3.6)}${ant(48, 34, 200)}${ant(39, 31.5, 192)}${ant(57, 37.5, 208)}`,
            'things'
          ) +
          `<g transform="translate(44 64)"><circle r="21.5" fill="#fff" stroke="#c9d4e4" stroke-width=".9"/><circle r="18.8" fill="none" stroke="#7fa3d8" stroke-width="1.1"/><path d="${wavy(16.6, 0.9, 18, 144)}" fill="#e8b060" stroke="#b5762a" stroke-width=".9"/><circle r="13.8" fill="#b3202f"/><path d="${STRIPS}" fill="none" stroke="#b5762a" stroke-width="3.9" stroke-linecap="round"/><path d="${STRIPS}" fill="none" stroke="#f0c077" stroke-width="2.8" stroke-linecap="round"/><g transform="rotate(90)"><path d="${STRIPS}" fill="none" stroke="#b5762a" stroke-width="3.9" stroke-linecap="round"/><path d="${STRIPS}" fill="none" stroke="#f0c077" stroke-width="2.8" stroke-linecap="round"/></g></g>`
      ),
  },
};
