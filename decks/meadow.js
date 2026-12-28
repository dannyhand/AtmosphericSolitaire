// Meadow: flowers growing towards a big daisy, from below and from above. The court is a lamb,
// a cow with a tiara and the old oak, the suits have a daisy in them, and a daisy chain lies
// around the aces.
import letters from './letters/country.js';
import { SOFT, around, back, both, hat, round, stamp, twoWay } from './kit.js';

/** Copies of a petal around 0,0, or around x, y, as one path. */
const petals = (petal, n, x = 0, y = 0, size = 1, turn = 0) =>
  Array.from({ length: n }, (_, i) => stamp(petal, x, y, turn + (i * 360) / n, size)).join('');
const PETAL = 'M0-2C-1.7-3-1.7-5.4 0-5.9C1.7-5.4 1.7-3 0-2Z';

// ---------------- the suits and the aces ----------------
// the suits, with a daisy cut out of them
const SUITS = SOFT.map(
  (d, suit) =>
    d +
    petals(
      PETAL,
      9,
      ...[
        [0, 0],
        [0, -1.8],
        [0, 2.4],
        [0, 0.6],
      ][suit],
      [1, 1.1, 1.1, 0.82][suit]
    )
);
// eight daisies, and what they're tied together with
const CHAIN = Array.from({ length: 8 }, (_, i) => {
  const a = (i * Math.PI) / 4;
  return (
    petals(PETAL, 10, Math.sin(a) * 30.5, -Math.cos(a) * 30.5, 0.88, i * 45) +
    round(Math.sin(a) * 30.5, -Math.cos(a) * 30.5, 1.15)
  );
}).join('');
// what holds the daisy chain together: a stem from each daisy to the next, and its end, which sticks out
const TIES = Array.from({ length: 8 }, (_, i) => {
  /** A point of the ring, this many degrees on. */
  const at = (deg, r) =>
    [Math.sin(((i * 45 + deg) * Math.PI) / 180) * r, -Math.cos(((i * 45 + deg) * Math.PI) / 180) * r]
      .map((v) => v.toFixed(1))
      .join(' ');
  return `M${at(12, 30.5)}Q${at(22.5, 32)} ${at(33, 30.5)}M${at(20, 31.3)}Q${at(20.5, 34)} ${at(25, 35.5)}`;
}).join('');

// ---------------- the court ----------------
/** A cloud of circles as one drawing, with an edge around it. */
const cloud = (list) => {
  const d = list.map((c) => round(...c)).join('');
  return `<path class="k-edge" d="${d}"/><path d="${d}"/>`;
};
const FLEECE = [
  [44, 99, 18],
  [26.5, 97, 8.5],
  [23, 106, 8],
  [31, 111, 7.5],
  [61.5, 97, 8.5],
  [65, 106, 8],
  [57, 111, 7.5],
  [44, 112, 7],
];
const CURLS = [
  [44, 69, 11],
  [32, 71, 7],
  [56, 71, 7],
  [35.5, 63, 7],
  [52.5, 63, 7],
  [44, 60.5, 7],
];
// the oak's leaves: a big heap of them, with small ones all around
const FOLIAGE = [
  [44, 72, 18],
  [29, 75, 14],
  [59, 75, 14],
  ...Array.from({ length: 15 }, (_, i) => {
    const a = ((i + 0.5) * Math.PI) / 7.5;
    return [44 + Math.sin(a) * 29, 74.5 - Math.cos(a) * 14.5, 7.2];
  }),
];
const LEAVES = [
  [13.5, 76],
  [20, 66.5],
  [29, 60.5],
  [59, 60.5],
  [68, 66.5],
  [74.5, 76],
  [17, 85],
  [26.5, 90],
  [62, 90.5],
  [71, 85.5],
  [44, 93],
]
  .map(([x, y]) => `M${x - 2.2} ${y}Q${x} ${y + 2.8} ${x + 2.2} ${y}`)
  .join('');
const ACORN =
  '<path d="M-2.8-.5H2.8C2.8 3 1.4 4.5 0 5.5C-1.4 4.5-2.8 3-2.8-.5Z"/><path d="M-3.6-.3C-3.6-3 -1.6-3.9 0-3.9S3.6-3 3.6-.3Z"/><path d="M0-3.5V-5.5" stroke="currentColor" stroke-width="1.1"/>';

const COURTS = {
  // a lamb
  11: (put) =>
    `<path d="M27 108H34.5V117.5C34.5 119 33.5 119.5 32 119.5H29.5C28 119.5 27 119 27 117.5ZM53.5 108H61V117.5C61 119 60 119.5 58.5 119.5H56C54.5 119.5 53.5 119 53.5 117.5Z"/>${cloud(FLEECE)}` +
    `${both('<path class="k-edge" d="M32.5 73C27 69.5 19.5 70.5 14.5 75.5C18 81.5 26.5 82.5 33 79Z"/>')}${cloud(CURLS)}` +
    `<path class="k-edge" d="M44 67C51.5 67 56 71.5 56 78.5C56 86.5 51.5 93.5 44 93.5S32 86.5 32 78.5C32 71.5 36.5 67 44 67Z"/><g class="k-cut"><path d="M44 68.5C50.5 68.5 54.5 72.5 54.5 78.5C54.5 85.5 50.5 92 44 92S33.5 85.5 33.5 78.5C33.5 72.5 37.5 68.5 44 68.5Z"/>${put(44, 104.5, 14)}` +
    `<path class="k-line k-soft" style="stroke-width:1.5" d="M24 97Q28 95.5 28.5 99.5M22 106.5Q26 105 26.5 109M64 97Q60 95.5 59.5 99.5M66 106.5Q62 105 61.5 109M36 63Q40 61.5 40.5 65.5M52 63Q48 61.5 47.5 65.5"/></g><circle cx="38.8" cy="77.5" r="2.4"/><circle cx="49.2" cy="77.5" r="2.4"/><path d="M41.3 83.5H46.7C46.7 85.7 45.3 86.9 44 86.9S41.3 85.7 41.3 83.5Z"/><path class="k-line" style="stroke-width:1.3" d="M44 86.5V88.3M40.8 88.6Q44 90.6 47.2 88.6"/><g class="k-cut"><circle cx="39.6" cy="76.7" r=".8"/><circle cx="50" cy="76.7" r=".8"/></g>${hat(11, 44, 61.5, 0.94, -4)}`,
  // a cow
  12: (put) =>
    `<path d="M17 119.5C18 110 23 104 31 101H57C65 104 70 110 71 119.5Z"/>${both('<path class="k-edge" d="M27.5 69C21 63.5 11.5 63.5 6 68.5C9.5 76.5 19 79.5 28 76Z"/><path class="k-edge" d="M35 63C27 62 21.5 56 22.5 47C26.5 52.5 32 54.5 39 55.5Z"/>')}` +
    '<path class="k-edge" d="M44 56.5C54.5 56.5 61.5 62 61.5 71C61.5 77 60 81.5 59 86H29C28 81.5 26.5 77 26.5 71C26.5 62 33.5 56.5 44 56.5Z"/><path class="k-edge" d="M44 83.5C55 83.5 64 88 64 95.5S55.5 108 44 108S24 103 24 95.5S33 83.5 44 83.5Z"/>' +
    `<g class="k-cut"><path class="k-soft" d="M52.5 58C58 60.5 61.5 65 61.5 71C61.5 75 60.9 78.5 60.1 81.5C54 82.5 48.5 79.5 48 73.5C47.5 67.5 50 61.5 52.5 58Z"/><path class="k-soft" d="M12 69.5C16 67 21.5 68 25.5 71C21.5 74 15.5 73.5 12 69.5ZM76 69.5C72 67 66.5 68 62.5 71C66.5 74 72.5 73.5 76 69.5Z"/>${both('<ellipse cx="35.5" cy="93.5" rx="2.6" ry="3.2" transform="rotate(18 35.5 93.5)"/><path class="k-line" style="stroke-width:2.3" d="M30 76.5Q34 80.5 38 76.5"/><path class="k-line" style="stroke-width:1.4" d="M30.3 77L28.2 78.6M32.3 78.8L31.2 81"/>')}<path class="k-line" style="stroke-width:1.8" d="M37 101Q44 105 51 101"/>${put(44, 69, 13)}</g>` +
    `<path class="k-line" style="stroke-width:3.6;stroke:var(--card-face)" d="M50 102C56 107 63 107.5 70 103.5"/><path class="k-line" style="stroke-width:1.7" d="M50 102C56 107 63 107.5 70 103.5"/><path class="k-edge" d="${petals(PETAL, 9, 73, 101.5, 1.35)}"/><path d="${petals(PETAL, 9, 73, 101.5, 1.35)}"/><g class="k-gold"><circle cx="73" cy="101.5" r="2.7"/></g>${hat(12, 44, 58.5, 0.84)}`,
  // the old oak
  13: (put) =>
    '<path class="k-soft" d="M5 119.5C12 114.5 26 112.5 44 112.5S76 114.5 83 119.5Z"/><path class="k-edge" d="M35.5 86H52.5V108C53 112 55.5 113 60.5 113.5C64 114 66.5 116.5 67 119.5H21C21.5 116.5 24 114 27.5 113.5C32.5 113 35 112 35.5 108Z"/><path class="k-line" style="stroke-width:1.5" d="M9 119L7 114M11.5 118.5L12.5 112.5M15 118.5L17.5 114.5M79 119L81 114M76.5 118.5L75.5 112.5M73 118.5L70.5 114.5"/>' +
    `${cloud(FOLIAGE)}<g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.7" d="${LEAVES}"/><circle cx="35.5" cy="71" r="4.4"/><circle cx="52.5" cy="71" r="4.4"/><path class="k-line" d="M29.5 63.5L38.5 64.8M58.5 63.5L49.5 64.8"/>` +
    `<path d="M44 80.5C41 76.8 33 77 27.5 83.5C33.5 87.5 41 87 44 83.8C47 87 54.5 87.5 60.5 83.5C55 77 47 76.8 44 80.5Z"/><path class="k-line k-soft" style="stroke-width:1.3" d="M39 98.5V101M49 97V101.5M30 117.5C34 116.5 37 115.5 38.5 113M58 117.5C54 116.5 51 115.5 49.5 113"/>${put(44, 106.5, 13)}</g><circle cx="36.3" cy="71.5" r="2.3"/><circle cx="51.7" cy="71.5" r="2.3"/>` +
    `<g class="k-gold">${[
      [21, 76],
      [67.5, 75],
      [71.5, 93],
      [28, 97],
    ]
      .map((p) => `<g transform="translate(${p.join(' ')})">${ACORN}</g>`)
      .join('')}</g>${hat(13, 44, 56.5, 0.86)}`,
};

// ---------------- the back ----------------
/** A daisy, `r` across from its middle. */
const daisy = (x, y, r, n = 12) =>
  `<path d="${petals(PETAL, n, x, y, r / 5.9)}" fill="#fff" stroke="#c9d6c0" stroke-width=".4"/><circle cx="${x}" cy="${y}" r="${(r * 0.36).toFixed(1)}" fill="#ffc72e" stroke="#d98f16" stroke-width=".5"/>`;
/** A poppy. */
const poppy = (x, y, r) =>
  `<g transform="translate(${x} ${y}) scale(${r / 6})"><path d="M-6-1C-7-5-3-7 0-5.5C3-7 7-5 6-1C7.5 3 4 6 0 5C-4 6-7.5 3-6-1Z" fill="#e53a2c"/><path d="M-6-1C-3-2.5 3-2.5 6-1C4.5 2 2 3 0 3S-4.5 2-6-1Z" fill="#c42a20"/><circle r="1.7" cy=".3" fill="#2a1b22"/><path d="M0-2.4V-1.7M2.3-1.3L1.7-.8M-2.3-1.3L-1.7-.8" stroke="#2a1b22" stroke-width=".6" stroke-linecap="round"/></g>`;
const CORN = 'M0-.5L-2.3-4.2L-1.1-3.9L0-5.9L1.1-3.9L2.3-4.2Z';
/** A cornflower. */
const cornflower = (x, y, r) =>
  `<path d="${petals(CORN, 8, x, y, r / 5.9)}" fill="#3f68d8" stroke="#2c4aa8" stroke-width=".4"/><circle cx="${x}" cy="${y}" r="${(r * 0.27).toFixed(1)}" fill="#5b3aa6"/>`;
const STALKS = [
  [13, 97],
  [24, 88],
  [35, 101],
  [47, 95],
  [57, 103],
  [67, 91],
  [77, 99],
];
// the blades of grass along the lower edge
const GRASS = Array.from({ length: 34 }, (_, i) => {
  const [x, tall, lean] = [3 + i * 2.5, 9 + ((i * 7) % 5) * 1.9, ((i * 5) % 7) - 3];
  return `M${x} 124Q${x + 0.3} ${(124 - tall * 0.6).toFixed(1)} ${x + lean} ${(124 - tall).toFixed(1)}Q${x + 1.8} ${(124 - tall * 0.5).toFixed(1)} ${x + 2.2} 124Z`;
}).join('');

export default {
  colours: {
    face: '#fffef9',
    ink: '#26407f',
    red: '#d6342a',
    back: '#4d9f3c',
    line: '#3f9e3a',
    emblem: '#ee9a2a',
    gold: '#eba723',
    edge: '#a5cc98',
  },
  art: {
    letters,
    // with a daisy
    pip: (suit) => `<path class="pip" fill-rule="evenodd" d="${SUITS[suit]}"/>`,
    // a daisy chain
    ace: () =>
      `<g opacity=".55"><path d="${CHAIN}"/><path class="k-line" style="stroke-width:1.3" d="${TIES}"/></g>`,
    // a lamb, a cow and an oak
    court: (rank, put) => COURTS[rank](put),
    // the flowers
    back: (c) =>
      back(
        c,
        twoWay(
          '<rect x="3" y="63.5" width="82" height="62" fill="url(#air)"/><path d="M58 79A4.5 4.5 0 0 1 62 72.5A6 6 0 0 1 73 71A4.5 4.5 0 0 1 80 75A3 3 0 0 1 79 79ZM8 85A3.5 3.5 0 0 1 11 79.5A5 5 0 0 1 20 78.5A3.5 3.5 0 0 1 25 82A2.5 2.5 0 0 1 24.5 85Z" fill="#fff"/>' +
            '<path d="M3 95C16 88 30 88 44 91S72 93 85 87V125H3Z" fill="#8cc65a"/><path d="M3 101C20 95 34 98 50 99S74 96 85 95V125H3Z" fill="#6db546"/>' +
            `<path d="${STALKS.map(([x, y]) => `M${x} ${y}Q${x + 1.2} ${(y + 125) / 2} ${x - 0.5} 125`).join('')}" fill="none" stroke="#2f7a2c" stroke-width="1.1"/><path d="${GRASS}" fill="#3f8f34"/>` +
            `${poppy(24, 88, 6.6)}${poppy(77, 99, 5.2)}${poppy(47, 95, 4.6)}${daisy(13, 97, 6)}${daisy(57, 103, 5.4)}${daisy(35, 101, 5)}${cornflower(67, 91, 6.4)}${cornflower(24, 104, 4.2)}${cornflower(46, 107, 3.8)}` +
            `<path d="${GRASS}" fill="#57a83f" transform="translate(1.3 3)"/>${[8, 17.5, 27, 36.5, 46, 55.5, 65, 74.5, 84].map((x, i) => (i % 3 === 1 ? poppy(x, 117.5, 3.7) : i % 3 ? cornflower(x, 118, 3.7) : daisy(x, 118, 3.9, 10))).join('')}`,
          'meadow'
        ) +
          `<g transform="translate(44 64)"><circle r="17" fill="#fff" opacity=".25"/>${around(16, '<path d="M0-4C-2.7-6-2.7-13.5 0-14.5C2.7-13.5 2.7-6 0-4Z" fill="#fff" stroke="#c9d6c0" stroke-width=".5"/>')}<circle r="5.6" fill="#ffc72e" stroke="#d98f16" stroke-width=".8"/>${around(10, '<circle cy="-3.3" r=".55" fill="#d98f16"/>')}</g>`,
        {
          defs: '<linearGradient id="air" gradientUnits="userSpaceOnUse" x1="0" y1="64" x2="0" y2="96"><stop stop-color="#6fbdf0"/><stop offset="1" stop-color="#d9f0ff"/></linearGradient>',
        }
      ),
  },
};
