// Prehistoric: two long-necks around their nest, under branches of ginkgo. The court is a baby
// that's just out of its egg, a long-neck and a triceratops, somebody with three toes has walked
// over the suits, and the aces lie in a nest.
import letters from './letters/mighty.js';
import { SOFT, back, both, hat, ribbon, round, shape, stamp, twoWay } from './kit.js';

// ---------------- the suits and the aces ----------------
/** A foot with three toes. */
const FOOT =
  'M0 8.2C-1.9 8.2-3 7-2.8 5.2C-2.6 3.6-4.2 2.6-6 1.2C-8-.4-9.6-2.6-10-5.2C-7.4-4.6-4.6-2.8-2.4-.4C-3-3.8-2-7.8 0-10.8C2-7.8 3-3.8 2.4-.4C4.6-2.8 7.4-4.6 10-5.2C9.6-2.6 8-.4 6 1.2C4.2 2.6 2.6 3.6 2.8 5.2C3 7 1.9 8.2 0 8.2Z';
// where it stepped on each suit: x, y, how far it's turned and how big
const STEPS = [
  [0, 0.8, 0, 0.62],
  [0, -0.8, 8, 0.84],
  [0, 2, -8, 0.78],
  [0, 0.6, 6, 0.8],
];
const SUITS = SOFT.map(
  (d, suit) =>
    `<path class="pip" d="${d}"/><path class="k-cut" opacity=".8" d="${stamp(FOOT, ...STEPS[suit])}"/>`
);
/** The first `n` of 24 twigs of a nest around 0,0, in one of its three layers: bent, and nearly along a ring, each a little askew. */
const twigs = (layer, n) =>
  Array.from({ length: n }, (_, i) => {
    const nth = i * 3 + layer;
    const deg = nth * 5 + ((nth * 37) % 7) - 3;
    const far = 26.6 + ((nth * 23) % 11) * 0.75;
    const lean = ((nth * 41) % 71) - 35;
    const long = 4.6 + ((nth * 17) % 5) * 0.8;
    return stamp(
      `M${-long} 1.3Q0 ${-1.6} ${long} .9`,
      Math.sin((deg * Math.PI) / 180) * far,
      -Math.cos((deg * Math.PI) / 180) * far,
      deg + lean
    );
  }).join('');
// the nest around an ace
const TWIGS = [0, 1, 2].map((layer) => twigs(layer, 24));

// ---------------- the court ----------------
// a leaf of a tree fern
const FROND = 'M0 0C6-8 15-10 22-3C17-5.5 13-5.4 10-4.2C13-2.8 15-.6 16 2C11.5-1.8 6-1.4 0 0Z';
/** A tree fern: the foot of its trunk is at x, y, and it's this tall. */
const treeFern = (x, y, tall) =>
  `<path d="M${x - 1.7} ${y}L${x - 1.1} ${y - tall}H${x + 1.1}L${x + 1.7} ${y}Z"/><path d="${[-150, -112, -68, -30, 8, 172].map((deg) => stamp(FROND, x, y - tall, deg, 0.66)).join('')}"/>`;
// the knobs on the edge of the triceratops' frill
const NUBS = [-104, -83, -62, -41, 41, 62, 83, 104]
  .map((deg) => {
    const a = (deg * Math.PI) / 180;
    return round(44 + Math.sin(a) * 32, 79 - Math.cos(a) * 26.5, 4.1);
  })
  .join('');
// the long-neck: her tail, her body and her neck
const MOTHER = [
  ribbon([
    [24, 99, 10],
    [11, 97, 4.6],
    [5.5, 89.5, 2.4],
    [6.5, 82.5, 0.6],
  ]),
  'M35 87C48 87 57.5 93 57.5 101.5C57.5 109.5 48 115 35 115S13.5 109.5 13.5 101.5C13.5 93 22 87 35 87Z',
  ribbon([
    [36, 101, 13],
    [50, 97, 10.5],
    [59, 87, 7],
    [61.5, 75, 5.4],
    [58, 63.5, 5.2],
    [56, 58, 5],
  ]),
]
  .map((d) => `<path d="${d}"/>`)
  .join('');
const SPOTS = [
  [56.5, 71.5, 1.2],
  [57, 77.5, 1.3],
  [54.8, 83.5, 1.5],
  [50.5, 89, 1.7],
  [44.5, 92.2, 1.8],
  [18.5, 97, 1.6],
  [52.5, 101, 1.4],
]
  .map((p) => round(...p))
  .join('');
const COURTS = {
  // a baby in its shell
  11: (put) =>
    `<path class="k-edge" d="${ribbon([
      [53, 104, 7.5],
      [55, 95, 7],
      [55, 84, 7],
    ])}"/><path class="k-cut k-line k-soft" style="stroke-width:1.5" d="M48.6 89.5Q51 91 53.5 89.8M48.6 93.7Q51 95.2 53.5 94"/>` +
    '<path class="k-edge" d="M50 56.5C60.5 57 68.5 65 67.5 74.5C66.8 82 61 87 53 87H33C22 87.5 14.5 83.5 14 77.5C13.6 72.5 18 69 24.5 68C28.5 61 39 56 50 56.5Z"/><path class="k-cut" opacity=".28" d="M50 56.5C60.5 57 68.5 65 67.5 74.5C66.8 82 61 87 53 87C59 82 61 75 57.5 68C55.5 63.5 53.5 60 50 56.5Z"/>' +
    '<g class="k-cut"><circle cx="38.5" cy="71.5" r="6.4"/><circle cx="20.5" cy="74.3" r="1.3"/><path class="k-line" style="stroke-width:1.9" d="M17.5 80Q24.5 84.6 32.5 81.2"/></g><circle cx="37.2" cy="72" r="4"/><g class="k-cut"><circle cx="35.9" cy="70.4" r="1.5"/><circle cx="38.8" cy="73.8" r=".7"/></g>' +
    '<path class="k-edge" d="M17.5 99.5L23.5 93.5L30.5 100L38 92.5L45.5 99.5L52.5 92.5L60 99.5L67.5 94.5C70.5 108 60 119.5 43.5 119.5S15.5 111 17.5 99.5Z"/><path class="k-edge" d="M27.5 97.5C25.5 94 27 91.8 29 92.8C29.3 90.5 32.3 90.5 32.6 92.8C34.6 92 36 94.2 34 97.5C33 101 28.5 101 27.5 97.5Z"/>' +
    `<g class="k-cut"><path opacity=".75" d="${[
      [22.5, 103.5, 1.7],
      [26.5, 111, 1.9],
      [32.8, 104.4, 1.3],
      [57.5, 104, 1.8],
      [63.6, 101.5, 1.3],
      [61.5, 110.3, 1.7],
      [34, 115.5, 1.3],
      [54.5, 114.8, 1.4],
    ]
      .map((p) => round(...p))
      .join(
        ''
      )}"/><circle cx="45" cy="109" r="7.6"/></g>${put(45, 109, 11.5)}${hat(11, 47.5, 60.3, 0.94, 4)}`,
  // a long-neck
  12: (put) =>
    `<g class="k-soft">${treeFern(18, 98, 33)}</g><path class="k-edge" d="M21 104H30.5V117.5C30.5 118.6 29.6 119.5 28.5 119.5H22C20.9 119.5 20 118.6 20 117.5ZM45 104H54.5L55.5 117.5C55.5 118.6 54.6 119.5 53.5 119.5H47C45.9 119.5 45 118.6 45 117.5Z"/><g class="k-edge">${MOTHER}</g>${MOTHER}` +
    '<path class="k-edge" d="M55.5 51C61 50 66 52 69 55.3C73.5 55.8 77.5 58.2 77.3 61.6C77 65.4 72 67.3 66 67H57C51.5 67 48 63.5 48.3 59C48.5 55 51.5 51.7 55.5 51Z"/>' +
    `<g class="k-cut"><circle cx="61" cy="58.4" r="3.5"/><circle cx="73.9" cy="59.4" r=".8"/><path class="k-line" style="stroke-width:1.4" d="M75.2 62.9Q70.5 65.2 65.6 63.2M57.6 57L55.3 55.9M58.7 55.1L57.2 53.1"/><path class="k-line k-soft" style="stroke-width:1.4" d="M65.2 72.5Q63.2 74 61 73.4M65.6 77.3Q63.4 78.8 61.2 78.2M65.2 82.2Q63 83.6 60.8 82.8M63.8 87Q61.4 88.2 59.2 87"/><path opacity=".5" d="${SPOTS}"/><circle cx="34" cy="101.3" r="9.6"/></g><circle cx="61.8" cy="58.7" r="1.9"/>${put(34, 101.3, 14)}<path class="k-cut k-line" style="stroke-width:1.1" d="M23 117H27.8M48 117H52.8"/>${hat(12, 57.5, 54, 0.66, -4)}`,
  // a triceratops
  13: (put) =>
    `<path class="k-edge" d="M21 119.5C20 109 27 102 37 101H51C61 102 68 109 67 119.5Z"/><path class="k-edge" d="${NUBS}"/><path class="k-edge" style="stroke-width:1.2" d="M44 53.5C62 53.5 74.5 63 74.5 78C74.5 90 68 99 58 101H30C20 99 13.5 90 13.5 78C13.5 63 26 53.5 44 53.5Z"/>` +
    `<path class="k-cut k-line k-soft" style="stroke-width:1.5" d="M25 95.5C19.5 91 18 84.5 18 78C18 67 27.5 58.5 44 58.5S70 67 70 78C70 84.5 68.5 91 63 95.5"/><path class="k-edge" d="M44 63.5C55 63.5 61.5 71 61.5 81C61.5 87 59 91 56.3 94.5C54.5 98 53.3 105.5 49.8 109.6C47 112.8 41 112.8 38.2 109.6C34.7 105.5 33.5 98 31.7 94.5C29 91 26.5 87 26.5 81C26.5 71 33 63.5 44 63.5Z"/>` +
    `<g class="k-cut">${both('<path class="k-edge" fill="currentColor" style="stroke:none" d="M28.8 80.5C22.5 74.5 18.3 66 18 57C25.5 61 32 67.5 35.8 75.5C36.8 79.5 31.8 83 28.8 80.5Z"/><circle cx="35" cy="86" r="3.7"/><ellipse cx="41.3" cy="100.4" rx="1.1" ry="1.5" transform="rotate(20 41.3 100.4)"/>')}<path d="M39.3 96.5C39.8 91.5 41.8 87 44 83.6C46.2 87 48.2 91.5 48.7 96.5C46.5 98.4 41.5 98.4 39.3 96.5Z"/><path class="k-line" style="stroke-width:1.5" d="M35.8 103.2Q40 106.6 44 104.4Q48 106.6 52.2 103.2"/></g>` +
    `${both('<circle cx="35.9" cy="86.4" r="2"/>')}<g class="k-cut">${put(44, 74, 11)}<path class="k-line k-soft" style="stroke-width:1.4" d="M27 119V115.5M31.5 119V115.5M56.5 119V115.5M61 119V115.5"/></g>${hat(13, 44, 58, 0.98)}`,
};

// ---------------- the back ----------------
// a leaf of ginkgo on its stalk, hanging from 0,0, and its veins
const GINKGO =
  'M0 3C-1.2 5.2-5.4 6.4-7.4 9.8C-6.6 12.6-2.4 13.2-.5 11.4L0 9.6L.5 11.4C2.4 13.2 6.6 12.6 7.4 9.8C5.4 6.4 1.2 5.2 0 3Z';
const VEINS = 'M0 4.4L-4.8 10.2M0 4.4L-2.4 11.2M0 4.4L4.8 10.2M0 4.4L2.4 11.2M0 0L0 4.4';
const GREENS = ['#b9cf45', '#8fb133', '#d3dd6a', '#7a9f2b'];
/** A leaf at x, y. */
const ginkgo = (x, y, deg, size, i) =>
  `<path d="${stamp(GINKGO, x, y, deg, size)}" fill="${GREENS[i % 4]}" stroke="#4c6b1c" stroke-width=".6" stroke-linejoin="round"/><path d="${stamp(VEINS, x, y, deg, size)}" fill="none" stroke="#4c6b1c" stroke-width=".55" stroke-linecap="round" opacity=".75"/>`;
/** A fern: a stalk from x, y, with leaflets that get smaller towards its end. */
const fern = (x, y, deg, size, colour) => {
  const leaflets = Array.from({ length: 9 }, (_, i) => {
    const long = 6.6 * (1 - i / 10.5);
    const at = -(3 + i * 2.7);
    return `M0 ${at}Q${long * 0.7} ${at - 0.4} ${long} ${at - 3.4}Q${long * 0.4} ${at - 3.2} 0 ${at - 1.6}ZM0 ${at}Q${-long * 0.7} ${at - 0.4} ${-long} ${at - 3.4}Q${-long * 0.4} ${at - 3.2} 0 ${at - 1.6}Z`;
  }).join('');
  return `<path d="${stamp(leaflets, x, y, deg, size)}" fill="${colour}"/><path d="${stamp('M0 0L0-28', x, y, deg, size)}" stroke="${colour}" stroke-width="1.1" stroke-linecap="round"/>`;
};
const NECK = ribbon([
  [70, 130, 10.5],
  [70.5, 110, 9.6],
  [68.5, 90, 8.4],
  [63.5, 71, 7.2],
  [58.5, 54, 6.2],
  [57, 42, 5.6],
]);
// the lighter underside of the neck
const THROAT = ribbon([
  [63.2, 130, 3],
  [63.8, 110, 2.9],
  [62.4, 91, 2.5],
  [57.8, 72.5, 2.2],
  [53.4, 55, 1.9],
  [52.6, 44, 1.6],
]);
const LONGNECK =
  `<path d="${NECK}" fill="#e9a54d" stroke="#8a4d1c" stroke-width="1"/><path d="${THROAT}" fill="#fdeac4"/><path d="M61.3 118.5q2.4 1.4 4.8 0M61.6 111q2.3 1.4 4.6 0M61.2 103.5q2.3 1.4 4.5 0M60.4 96q2.2 1.3 4.3 0M58.8 88.5q2.1 1.2 4 0M56.6 81q2 1.2 3.8 0M54.6 74q1.9 1.1 3.6 0M52.9 67q1.8 1 3.3 0M51.7 60q1.7 1 3.1 0M51 53.5q1.6 .9 2.9 0" fill="none" stroke="#e3bd86" stroke-width=".8" stroke-linecap="round"/>` +
  `<path d="${[
    [75.5, 104, 2.1],
    [72, 96, 1.6],
    [74, 89, 1.9],
    [69.5, 82, 1.6],
    [69.5, 74.5, 1.7],
    [65, 68, 1.4],
    [64.6, 60.5, 1.5],
    [60.5, 54.5, 1.2],
    [61, 47.5, 1.2],
  ]
    .map((p) => round(...p))
    .join('')}" fill="#b9682a"/>` +
  '<path d="M58.5 30.3C64 31.5 66 37 64 42.5C62.5 46.5 58.5 48.5 54 48.2L41.5 47.6C35 47.6 30.4 45 30.5 41.4C30.6 38 34.8 36.6 39.5 36.8C43.5 32 51.5 28.8 58.5 30.3Z" fill="#e9a54d" stroke="#8a4d1c" stroke-width="1"/><path d="M58.5 30.3C64 31.5 66 37 64 42.5C61.8 37.5 58 33.7 52.5 30.2C54.6 29.8 56.6 29.9 58.5 30.3Z" fill="#cd8438"/><path d="M39.5 36.8C41 39.5 40.8 43 38.4 45.6C33.8 45.6 30.8 44 30.5 41.4C30.6 38 34.8 36.6 39.5 36.8Z" fill="#fbd79a"/>' +
  '<circle cx="49.5" cy="38" r="3.4" fill="#fff"/><circle cx="48.8" cy="38.2" r="2.3" fill="#3b2412"/><circle cx="48" cy="37.3" r=".8" fill="#fff"/><circle cx="34.2" cy="40" r=".7" fill="#8a4d1c"/><path d="M32 44.4Q37.5 46.6 43.5 44.6M50.6 33.2L51.4 31.6M53 34.4L54.6 33.2" fill="none" stroke="#8a4d1c" stroke-width=".9" stroke-linecap="round"/><ellipse cx="50.5" cy="43.8" rx="2.4" ry="1.5" fill="#f08a5a" opacity=".6"/>';

export default {
  colours: {
    face: '#fffef5',
    ink: '#2c3f1b',
    red: '#c1432a',
    back: '#5fae96',
    line: '#b9cf45',
    emblem: '#e9a54d',
    gold: '#e29a1f',
    edge: '#c3d19c',
  },
  art: {
    letters,
    // with a footprint
    pip: (suit, place) => (place === 'middle' ? SUITS[suit] : shape(SOFT, suit)),
    // a nest
    ace: () =>
      `<g class="k-line"><path opacity=".28" style="stroke-width:1.8" d="${TWIGS[0]}"/><path opacity=".42" style="stroke-width:1.5" d="${TWIGS[1]}"/><path opacity=".6" style="stroke-width:1.2" d="${TWIGS[2]}"/></g>`,
    // a baby in its shell, a long-neck and a triceratops
    court: (rank, put) => COURTS[rank](put),
    // two long-necks and their nest
    back: (c) =>
      back(
        c,
        '<circle cx="44" cy="64" r="33" fill="#fdf6d8" opacity=".35"/><circle cx="44" cy="64" r="24" fill="#fdf6d8" opacity=".55"/>' +
          twoWay(
            '<path d="M9 50H17M22 55H28M8 60H13M11 72H19M8 80H15M20 88H26M31 104H39M24 111H33" stroke="#eafaf0" stroke-width=".9" stroke-linecap="round" opacity=".7"/>',
            'ripples'
          ) +
          twoWay(
            fern(3, 112, 38, 0.92, '#2f7a4f') +
              fern(5, 126, 14, 1.05, '#3f9159') +
              fern(33, 127, -22, 0.8, '#2f7a4f') +
              fern(43, 127, 16, 0.86, '#3f9159'),
            'ferns'
          ) +
          '<circle cx="44" cy="64" r="9.3" fill="#5a3a1c"/>' +
          twoWay(
            `<g transform="translate(44 64) scale(.355)" fill="none" stroke-linecap="round"><path d="${twigs(0, 12)}" stroke="#7a4d24" stroke-width="3.8"/><path d="${twigs(1, 12)}" stroke="#a0703a" stroke-width="3.2"/><path d="${twigs(2, 12)}" stroke="#cf9a58" stroke-width="2.6"/></g>`,
            'nest'
          ) +
          twoWay(
            '<g transform="translate(40.4 64.6) rotate(-16)"><path d="M0-6.2C2.6-6.2 4.2-2.2 4.2 .8C4.2 3.6 2.4 5.2 0 5.2S-4.2 3.6-4.2 .8C-4.2-2.2-2.6-6.2 0-6.2Z" fill="#fff6e0" stroke="#8a4d1c" stroke-width=".7"/><path d="M-1.6-2.4h.01M1.4-3.2h.01M.2-.2h.01M-2.4 1.4h.01M2.6 .8h.01M.4 3h.01" stroke="#4f8fa3" stroke-width="1.2" stroke-linecap="round"/></g>',
            'eggs'
          ) +
          twoWay(LONGNECK, 'neck') +
          twoWay(
            `<path d="M-2 5.5C12 10.5 26 4 44 6.5S74 9.5 90 4.5" fill="none" stroke="#6b4a26" stroke-width="2" stroke-linecap="round"/>${[
              [7, 7, 16, 0.86],
              [15, 7.6, -8, 1],
              [23, 6.8, 22, 0.84],
              [30.5, 6, -4, 0.98],
              [38.5, 6, 18, 0.86],
              [46, 6.6, -12, 1],
              [54, 7.4, 14, 0.86],
              [62, 7.8, -4, 1],
              [70, 7.6, 20, 0.84],
              [78, 6.6, -10, 0.96],
              [84, 5.6, 14, 0.8],
            ]
              .map(([x, y, deg, size], i) => ginkgo(x, y, deg, size, i))
              .join('')}`,
            'leaves'
          ),
        {
          field: 'url(#lake)',
          defs: '<linearGradient id="lake" x2="0" y2="1"><stop stop-color="#58a68f"/><stop offset=".5" stop-color="#8fd0b8"/><stop offset="1" stop-color="#58a68f"/></linearGradient>',
        }
      ),
  },
};
