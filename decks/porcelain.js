// Porcelain: a white tile painted in cobalt blue, with a peony and a bird on a branch.
// The court is a teacup, a teapot and a vase, and the aces lie on a painted plate.
import letters from './letters/painted.js';
import { around, back, both, hat, stamp, twoWay } from './kit.js';

/** A little painted flower around 0,0. */
const flower = (x, y, size = 1) =>
  `<g transform="translate(${x} ${y}) scale(${size})">${around(5, '<circle cy="-2.6" r="1.9" fill="currentColor"/>')}</g>`;
const COURTS = {
  // a teacup
  11: (put) =>
    '<g class="k-soft"><path class="k-line" style="stroke-width:2.2" d="M22 66C17.5 61 26 56.5 21.5 50M72.5 69C68 64 76.5 59.5 72 53"/></g>' +
    '<path class="k-line" style="stroke-width:4.6" d="M66 79C79.5 75.5 80.5 94.5 61 98.5"/><path d="M8 109.5H76C74 116 64 118.5 42 118.5S10 116 8 109.5Z"/><path class="k-edge" d="M16.5 70.5H67.5C68 90 61.5 106 51 111H33C22.5 106 16 90 16.5 70.5Z"/>' +
    `<g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.5" d="M18.5 75.5H65.5"/><circle cx="33.5" cy="84" r="3.4"/><circle cx="50.5" cy="84" r="3.4"/><path class="k-line" d="M37.5 89.5Q42 93.5 46.5 89.5"/><g class="k-soft">${flower(25.5, 93, 0.9)}${flower(58.5, 93, 0.9)}</g>${put(42, 101, 11.5)}</g><circle cx="34.4" cy="83.1" r="1.3"/><circle cx="51.4" cy="83.1" r="1.3"/>${hat(11, 41, 71, 1, -4)}`,
  // a teapot
  12: (put) =>
    '<path class="k-line" style="stroke-width:4.6" d="M64 78C81.5 71.5 83 101 62 100.5"/><path d="M27 97C16 95 17.5 81 7 73L14.5 68C22 73 22.5 80 29 80.5Z"/><path d="M33 108H55L58 118H30Z"/><path class="k-edge" d="M44 66C58.5 66 68 75.5 68 89S58.5 112 44 112S20 102.5 20 89S29.5 66 44 66Z"/><path class="k-edge" d="M29.5 69.5C30 61.5 37 58 44 58S58 61.5 58.5 69.5Z"/>' +
    `<g class="k-cut"><path class="k-line" d="M31.5 85Q35.5 89 39.5 85M48.5 85Q52.5 89 56.5 85M32 85.7L29.7 87.5M56 85.7L58.3 87.5"/><path class="k-line" style="stroke-width:1.7" d="M41 91Q44 93.5 47 91"/><path class="k-line k-soft" style="stroke-width:1.5" d="M27 78Q44 72.5 61 78"/><g class="k-soft">${flower(28.5, 95.5)}${flower(59.5, 95.5)}</g>${put(44, 102, 12)}</g>${hat(12, 44, 61.5, 0.86)}`,
  // a vase
  13: (put) => {
    const side = '<path class="k-line" style="stroke-width:3.6" d="M35 62C22 57.5 15.5 70 23.5 79"/>';
    return (
      `${both(side)}<path class="k-edge" d="M34.5 57H53.5C53.5 64.5 55.5 67.5 61 71.5C70.5 78.5 71.5 90.5 66 100C62 106.5 57.5 110 57.5 118.5H30.5C30.5 110 26 106.5 22 100C16.5 90.5 17.5 78.5 27 71.5C32.5 67.5 34.5 64.5 34.5 57Z"/>` +
      '<g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.5" d="M35.5 66.5H52.5M31.5 113.5H56.5M29 74.5Q44 80 59 74.5"/><circle cx="35.5" cy="85.5" r="3.2"/><circle cx="52.5" cy="85.5" r="3.2"/><path d="M44 91.5C41.5 88.8 36.5 89.3 33 93.8C36.5 96.3 41.5 96 44 93.2C46.5 96 51.5 96.3 55 93.8C51.5 89.3 46.5 88.8 44 91.5Z"/>' +
      `${put(44, 104, 12.5)}</g><circle cx="36.3" cy="84.7" r="1.3"/><circle cx="53.3" cy="84.7" r="1.3"/>${hat(13, 44, 59, 0.96)}`
    );
  },
};
// the rim of the aces' plate: flowers with leaves between them
const LEAF = 'M0 0C-2.2 -2.5 -2.2 -5.5 0 -8C2.2 -5.5 2.2 -2.5 0 0Z';
// the painted rim of the plate that an ace lies on
const RIM =
  `<g opacity=".55"><circle class="k-line" style="stroke-width:1.2" r="25"/><circle class="k-line" style="stroke-width:1.6" r="35.3"/>${around(8, `<g transform="translate(0 -30.2)">${around(5, '<circle cy="-2.1" r="1.55"/>')}</g>`)}` +
  `<path d="${Array.from({ length: 8 }, (_, i) => {
    const a = ((i + 0.5) * Math.PI) / 4;
    const [x, y, deg] = [Math.sin(a) * 30.2, -Math.cos(a) * 30.2, (i + 0.5) * 45];
    return stamp(LEAF, x, y, deg + 62, 0.85) + stamp(LEAF, x, y, deg - 62, 0.85);
  }).join('')}"/></g>`;

// ---------------- the back ----------------
const [DARK, MIDDLE, PALE] = ['#1b48a0', '#5b83d0', '#bccff2'];
/** `n` round petals around 0,0, each `far` out and `r` big. */
const petals = (n, far, r, fill, turn = 0) =>
  `<g fill="${fill}" stroke="${DARK}" stroke-width=".7" transform="rotate(${turn})">${around(n, `<path d="M0-1C-${r}-${far * 0.4}-${r}-${far}-${r * 0.25}-${far}L0-${far * 0.9}L${r * 0.25}-${far}C${r}-${far} ${r}-${far * 0.4} 0-1Z"/>`)}</g>`;
const BIG_LEAF = 'M0 0C-4.5 -3 -5 -9 0 -14C5 -9 4.5 -3 0 0Z';
// leaves along the branches: x, y, how far turned, how big
const LEAVES = [
  [27, 48, -60, 0.7],
  [21, 41, -100, 0.7],
  [18.5, 33, -20, 0.75],
  [15, 44, 160, 0.6],
  [61, 47, 60, 0.7],
  [68, 40, 110, 0.75],
  [72, 33, 30, 0.65],
  [73, 47, 170, 0.65],
  [38, 38, 20, 0.6],
  [52, 37, -30, 0.6],
];

export default {
  colours: { red: '#c22f37', back: '#f7f9ff', line: MIDDLE, emblem: DARK, gold: '#c9962e', edge: '#b9c8e4' },
  art: {
    letters,
    // the rim of a plate
    ace: () => RIM,
    // a teacup, a teapot and a vase
    court: (rank, put) => COURTS[rank](put),
    // a peony with branches, a bird on one of them, and a border of scallops
    back: (c) =>
      back(
        c,
        twoWay(
          `<path d="M4 4H84V11.5${Array.from({ length: 10 }, () => 'a4 4.2 0 0 1-8 0').join('')}Z" fill="${DARK}"/><path d="M8 10.5${Array.from({ length: 9 }, () => 'm0 0h.1m7.9 0').join('')}M4 7H84" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>` +
            `<path d="M33 53C24 50 17 43 18.5 34S28 24 26 19M55 53C63 50 71 45 71 36S62 27 62 20M44 46C43 38 50 34 47 27" fill="none" stroke="${DARK}" stroke-width="1.2" stroke-linecap="round"/><path d="M26 19c-1.5-3 2-4.5 3-2.5s-1.5 3-2 1.5M18.5 37c-4.5 0-6-4.5-3-5.5s3.5 3 1.5 3M71 38c4 1 6.5-3 4-5s-4 1.5-2 2.5" fill="none" stroke="${DARK}" stroke-width="1"/>` +
            `<path d="${LEAVES.map(([x, y, deg, size]) => stamp(BIG_LEAF, x, y, deg, size)).join('')}" fill="${MIDDLE}" stroke="${DARK}" stroke-width=".7"/>` +
            `<g transform="translate(17 25)">${petals(7, 6, 2.6, PALE)}<circle r="1.7" fill="${DARK}"/></g><g transform="translate(72 27)">${petals(7, 6, 2.6, PALE)}<circle r="1.7" fill="${DARK}"/></g>` +
            // the bird
            `<g transform="translate(46 25.5)"><path d="M-9.5-1.5C-8-6-3.5-7-.5-4.5C3-3 7 .5 12.5 4.5C8 5 5.5 5 3 4.5C-.5 6.5-6 5-7.5 1L-11.5-.5Z" fill="${MIDDLE}" stroke="${DARK}" stroke-width=".8" stroke-linejoin="round"/><path d="M-3-1C0-2 5 0 7.5 3C3.5 4-1.5 3-3-1Z" fill="${DARK}"/><circle cx="-6" cy="-2.5" r=".9" fill="${DARK}"/></g>`
        ) +
          `<g transform="translate(44 64)">${petals(10, 21, 5.5, PALE)}${petals(10, 16, 4.8, MIDDLE, 18)}${petals(8, 10.5, 4, PALE)}<circle r="3.6" fill="${DARK}"/>${around(8, '<circle cy="-5.6" r=".9" fill="#fff"/>')}<circle r="1.3" fill="#fff"/></g>`
      ),
  },
};
