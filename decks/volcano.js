// Volcano: an island on fire and its reflection in the sea. The court is an iguana, a
// phoenix and the volcano itself, the suits are broken out of rock, and the aces lie in
// a crater.
import letters from './letters/rocky.js';
import { back, both, hat, ribbon, shape, stamp, twoWay } from './kit.js';

// ---------------- the suits ----------------
const ROCKS = [
  'M-1-15.5L5-9L12-.5L6 7.5L.5 15.5L-5.5 8.5L-11.8 1L-6.5-7Z',
  'M0-8.5L3.5-13L9-14L14-10L14.6-3.5L10 5L4.5 10.5L-.5 14.8L-6 9.5L-11 4L-14.5-3.5L-13.5-10L-8.5-14L-3-12.5Z',
  'M.5-15.5L4.5-10L11-4L14.2 2.5L12.5 8.5L8 11L3.5 10L1.7 7.5L2.7 12L5.2 15H-5.2L-2.7 12L-1.7 7.5L-4 10.5L-8.5 10.9L-13 8L-14.2 1.5L-10-4.5L-4.5-10.5Z',
  'M-4.5-13.5L.5-15.5L5.5-13L7-8L4.5-3.5L9.5-4.7L14-1L14.4 4.5L10.5 9L5.5 9L2 6.5L3 12L5.2 15H-5.2L-3 12L-2 6.5L-6 9.3L-11 8.5L-14.5 4L-13.5-1.5L-9-4.7L-4.5-3.5L-7-8.5Z',
];
const CRACKS = [
  'M5-9L.5-4.5L3.5-.5L.5 4',
  'M9-14L5-8L8.5-3.5L5 .5L6 4',
  'M11-4L5.5-2L7.5 2.5L3.5 5',
  'M14-1L8.5 .5L9.5 4L6 5.5M-4.5-13.5L-1.5-9.5L-3-7',
];

// ---------------- the court ----------------
// the spikes along the iguana's back: where each stands, which way it points and how long it is
const CREST = [
  [38.5, 57.5, 28, 1.2],
  [44, 62.5, 38, 1.35],
  [49, 68, 42, 1.3],
  [54, 74, 44, 1.2],
  [59, 80.5, 48, 1.1],
  [63.5, 87.5, 54, 1],
  [68, 94.5, 52, 0.9],
  [73.5, 100.5, 48, 0.75],
  [79, 107, 60, 0.6],
]
  .map(([x, y, deg, size]) => stamp('M-3.2 3L.8-6.5L3.2 3Z', x, y, deg, size))
  .join('');
const TAIL = ribbon([
  [60, 97, 10],
  [70, 102, 7],
  [77.5, 109, 4.6],
  [79, 116, 3],
  [71, 118.8, 2],
  [60, 117, 0.6],
]);
const WING =
  '<path d="M41 75C32 74 23 65 18 53C16 48.5 14.8 44 14.8 39.5C9 46 7.5 54 10 61.5C6.5 60.5 4.5 58.5 3.5 55.5C1.5 63.5 4 71 10 75.5C7 76 4.5 75.5 2.5 74C3 81.5 8 87.5 15 89C13 90.5 10.5 91 8 91C13.5 98 27 99.5 39 93Z"/>' +
  '<g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.6" d="M36 80C27 76.5 19.5 68 15.5 57M35 84.5C27 83.5 18.5 78.5 12 71M35 89C28.5 90 21 88.5 14.5 84.5"/></g>';
// the fire the phoenix rises from, and the brightest of it
const FIRE =
  'M13 119.5C8 113 9.5 105 15 99C15.5 103 17 105.5 20 107C19.5 101 23 96 28.5 92.5C28 97.5 30 101.5 34 104C34.5 100.5 37 97.5 40.5 95.5C40 99 41.5 101.5 44 103C46.5 101.5 48 99 47.5 95.5C51 97.5 53.5 100.5 54 104C58 101.5 60 97.5 59.5 92.5C65 96 68.5 101 68 107C71 105.5 72.5 103 73 99C78.5 105 80 113 75 119.5Z';
const BRIGHTEST =
  'M22 119.5C19.5 115 21 110.5 25 107.5C26 112 29.5 113 28.5 119.5ZM40 119.5C37 115 39.5 111 44 107.5C48.5 111 51 115 48 119.5ZM59.5 119.5C58.5 113 62 112 63 107.5C67 110.5 68.5 115 66 119.5Z';
const PHOENIX = ribbon([
  [41, 57, 6],
  [45.5, 67, 4.7],
  [43.5, 77, 7.5],
  [44, 87, 11],
  [44, 97, 7],
  [44, 104, 2],
]);
// the lava on the volcano's sides
const LAVA_FLOWS = [
  [
    [31.5, 63, 2.6],
    [30, 71, 2.2],
    [26.5, 80, 2.5],
    [25, 88.5, 3.2],
    [24.3, 93, 2.7],
    [24.1, 95.3, 1.5],
    [24.1, 96.2, 0.1],
  ],
  [
    [57, 63, 2.6],
    [58.5, 70.5, 2.1],
    [61.5, 77, 2.8],
    [62.7, 80.7, 2.5],
    [63.1, 83, 1.4],
    [63.2, 83.8, 0.1],
  ],
  [
    [49, 64, 2.1],
    [49.3, 69, 2.1],
    [49.4, 71.5, 2.4],
    [49.4, 73.3, 1.4],
    [49.4, 74.2, 0.1],
  ],
]
  .map((flow) => ribbon(flow))
  .join('');

const COURTS = {
  // an iguana
  11: (put) =>
    '<path class="k-soft" d="M6 119.5L11 110.5L24 107.5L43 110L58 106L70 111L77 119.5Z"/>' +
    `<path d="${CREST}"/><path d="M14.5 63C16.5 59 21 56.5 26 55.5C32 54.5 38 56 42 60.5C49 67.5 57 77.5 63 87.5C68 96 68 105 60 109L36 110.5C29 107 25.5 98 27.5 89.5C24 88.5 21 84.5 20 78.5C16.5 77.5 13.5 75 13 71.5C12.5 68.5 13 65.5 14.5 63Z"/><path d="${TAIL}"/>` +
    '<path class="k-edge" d="M38 90C43 92 45 97.5 42.5 102L34.5 109.5C37 110.5 37.5 113 35.5 114.5H18.5C16.5 113 17.5 110 20 109.5L28.5 107L32.5 96Z"/><path class="k-edge" d="M55.5 92C62 92 66.5 97 65.5 103C64.5 108 60 111 55 110.5C57 111.5 57 113.5 55.5 114.5H41C39 113.5 39.5 110.5 42 110L49.5 108.5C46.5 101 48.5 93.5 55.5 92Z"/>' +
    `<g class="k-cut"><circle cx="24.5" cy="64" r="3.9"/><path class="k-line" style="stroke-width:1.9" d="M13.5 71C19 73 25 73.5 31.5 71.5"/><path class="k-line" style="stroke-width:1.6" d="M16.5 66h.1"/><circle class="k-soft" cx="35" cy="66.5" r="2.5"/><path class="k-line k-soft" style="stroke-width:1.6" d="M22 79C25 80.5 28 80.5 31 79M27 85.5C29 86.5 31.5 86.5 33.5 85.5"/>${put(47.8, 82.5, 12)}</g>` +
    `<circle cx="23.7" cy="64.3" r="1.6"/>${hat(11, 29, 57, 0.74, 2)}`,
  // a phoenix
  12: (put) =>
    `${both(WING)}<path class="k-edge" d="M43 53C48.5 51.5 52 47.5 52.5 42.5C56.5 46 57.5 51 55.5 55C59 54 61 51.5 61.8 48.5C64.5 55 61 62 53 64L46 63Z"/>` +
    `<path class="k-edge" d="${PHOENIX}"/><circle cx="41.3" cy="58" r="6.9"/>` +
    '<g class="k-gold"><path class="k-edge" style="stroke-width:1.6" fill="currentColor" d="M36 55C32 54.5 28.5 57 27.5 60.5C27.3 61.7 28.3 62.2 29.2 61.5C31 60.5 33.5 60.7 36 62Z"/></g>' +
    `<g class="k-cut"><path class="k-line" style="stroke-width:1.7" d="M38.5 58Q41 60.5 43.8 58.2M43.6 58.5L45.3 59.5"/><path class="k-line k-soft" style="stroke-width:1.5" d="M41 69.5C42.3 71 43.8 71 45.3 69.5C46.8 71 48.3 71 49.6 69.5M36.5 78C39 80.5 41.5 80.5 44 78C46.5 80.5 49 80.5 51.5 78"/>${put(44, 87.5, 13)}</g>` +
    `<g class="k-gold"><path class="k-edge" fill="currentColor" d="${FIRE}"/></g><g class="k-cut"><path class="k-soft" d="${BRIGHTEST}"/></g>${hat(12, 41.5, 53, 0.62, -4)}`,
  // the volcano
  13: (put) =>
    '<path class="k-soft" d="M20 58C13.5 59.5 9.5 53.5 13.5 49.5C11 44 18 39.5 22 43C26.5 39 33 43.5 30.5 49C33 53.5 27 59.5 20 58ZM68 57C62 58.5 58.5 53 62 49C60.5 44 67 40.5 70.5 43.5C75 40 81 44.5 78.5 49.5C81.5 53.5 75 59 68 57Z"/>' +
    '<path class="k-edge" d="M28.5 61.5C26 82 18 102 5.5 119.5H82.5C70 102 62 82 59.5 61.5Z"/><ellipse class="k-edge" cx="44" cy="61.5" rx="15.5" ry="4.6"/>' +
    `<g class="k-gold"><path class="k-edge" style="stroke-width:1.6" fill="currentColor" d="${LAVA_FLOWS}"/></g><ellipse cx="44" cy="61" rx="15.5" ry="3.6"/>` +
    `<g class="k-cut"><ellipse cx="44" cy="60.5" rx="11.5" ry="1.9"/><circle cx="37" cy="84.5" r="4.2"/><circle cx="51" cy="84.5" r="4.2"/><path class="k-line" d="M31.5 78L40 80.5M56.5 78L48 80.5"/><path class="k-line" d="M36 94Q44 99.5 52 94"/><path class="k-line k-soft" style="stroke-width:1.7" d="M14 113L20 105M74 113L68 105M23 114.5L26.5 108M65 114.5L61.5 108M64 98L61 92"/>${put(44, 109, 14)}</g>` +
    `<circle cx="37.8" cy="83.7" r="1.6"/><circle cx="51.8" cy="83.7" r="1.6"/>${hat(13, 44, 59, 0.86)}`,
};

// ---------------- the aces ----------------
/** Rocks in a ring around 0,0: a path. Each has its own way of being uneven. */
const CRATER = [2, -3, 1, 3, -2, 0, 3, -1, 2, -2, 1]
  .map((odd, i, all) => {
    const step = 360 / all.length;
    // a corner of the i-th rock: `part` of the way to the next, `r` from the middle
    const at = (part, r) => {
      const a = ((i + part) * step * Math.PI) / 180;
      return `${(Math.sin(a) * r).toFixed(1)} ${(-Math.cos(a) * r).toFixed(1)}`;
    };
    return `M${at(0.05 + odd * 0.015, 25.5)}L${at(0.03 - odd * 0.02, 31 + odd * 0.4)}L${at(0.24, 35 + odd * 0.4)}L${at(0.62 + odd * 0.04, 34.5 - odd * 0.5)}L${at(0.88 + odd * 0.015, 31 - odd * 0.3)}L${at(0.86, 26 + odd * 0.3)}L${at(0.45, 24.7)}Z`;
  })
  .join('');

// ---------------- the back ----------------
const [LAVA, BRIGHT] = ['#ff7a2e', '#ffd45e'];
/** A band of triangles along the top edge. */
const BAND = Array.from(
  { length: 13 },
  (_, i) => `M${5 + i * 6} 12.5L${8 + i * 6} 6.5L${11 + i * 6} 12.5Z`
).join('');

export default {
  colours: {
    face: '#2c2038',
    red: '#ff7f57',
    back: '#43204a',
    line: '#ff8a3d',
    emblem: BRIGHT,
    gold: '#ffc65c',
    edge: '#80607f',
  },
  art: {
    letters,
    // broken out of rock, with a crack in it
    pip: (suit) =>
      `${shape(ROCKS, suit)}<g class="k-cut"><path class="k-line" style="stroke-width:1.2" d="${CRACKS[suit]}"/></g>`,
    // the edge of a crater
    ace: () => `<path opacity=".42" d="${CRATER}"/>`,
    // an iguana, a phoenix and the volcano
    court: (rank, put) => COURTS[rank](put),
    // the volcano, and its reflection
    back: (c) =>
      back(
        c,
        twoWay(
          // smoke, and what flies out
          '<g fill="#6d3f80"><circle cx="35" cy="22" r="6"/><circle cx="53" cy="21" r="6.5"/><circle cx="61" cy="24" r="4.5"/><circle cx="27.5" cy="20" r="4.5"/><circle cx="44" cy="17" r="6"/><circle cx="68" cy="19.5" r="3.5"/></g><g fill="#94589a"><circle cx="37" cy="24.5" r="4"/><circle cx="51" cy="24.5" r="4.5"/></g>' +
            '<g fill="#5b3a78"><path d="M9 32H24C26 32 26 34.3 24 34.3H9C7 34.3 7 32 9 32ZM66 39H81C83 39 83 41.2 81 41.2H66C64 41.2 64 39 66 39Z"/></g>' +
            `<path d="M39.5 32.5C37 28 38 23.5 35.5 19C39.5 21 41 24 41.5 26.5C43 22.5 42.5 18.5 44.5 14.5C46.5 18.5 46 22.5 47 26.5C48 23.5 49.5 21 53 19.5C50.5 23.5 51 28 48.5 32.5Z" fill="${LAVA}"/><path d="M42 32.5C41 29 42.5 26 44.2 22.5C46 26 47 29 46 32.5Z" fill="${BRIGHT}"/><path d="M30.5 27.5h.1M58 28.5h.1M27.5 32.5h.1M61 34h.1M33.5 14.8h.1M55.5 15.3h.1" stroke="${BRIGHT}" stroke-width="1.9" stroke-linecap="round"/>` +
            // the mountain, its lighter side and its lava
            '<path d="M36.5 31.5C33 42 21.5 52 6 57.6V60H82V57.6C66.5 52 55 42 51.5 31.5C48 33.5 40 33.5 36.5 31.5Z" fill="#2d1539"/><path d="M36.5 31.5C33 42 21.5 52 6 57.6V60H22C31 51.5 37.5 42 39.5 32.7Z" fill="#5a2c5e"/>' +
            `<path d="M38 32.2C36 41.5 30.5 49.5 22.5 58.5H28.5C35 50.5 40.5 42 42 33ZM43 33C43.5 38 41 43 42.5 48.5C43.5 52 42.5 55 41.5 58.5H47C48 54.5 48.5 51 47 47C45.5 43 47 38 46.5 33ZM48 32.8C49.5 40.5 54 48.5 61.5 58.5H67C59 49.5 53 41 50.8 31.9Z" fill="${LAVA}"/>` +
            `<path d="M39.8 33C38 42 32.5 50 25.5 58.5H26.7C33.5 50.5 39 42 40.7 33.2ZM44.3 33.2C44.7 38.5 42.7 43 44 48C45 52 44 55 43.3 58.5H44.7C45.7 55 46.5 51.5 45.3 47.5C44 43 45.8 38.5 45.5 33.2ZM49 32.7C50.7 40.5 55.5 49 63.5 58.5H64.8C57 49 51.5 40.5 50 32.3Z" fill="${BRIGHT}"/>`
        ) +
          // the sea between them
          '<rect x="5" y="57.5" width="78" height="13" fill="#27133f"/><path d="M5 57.5H83M5 70.5H83" stroke="#ff9a4a" stroke-width=".8" opacity=".7"/>' +
          `<path d="M33 64H55M26 61H36M50 61H60M28 67H38M52 67H62M11 63H18M70 65H77" stroke="${LAVA}" stroke-width="1.3" stroke-linecap="round"/><path d="M39 64H49M42 61H46M42 67H46" stroke="${BRIGHT}" stroke-width="1.3" stroke-linecap="round"/>` +
          twoWay(
            `<path d="M5 5H83V14.2H5Z" fill="#2a1236"/><path d="${BAND}" fill="${LAVA}"/><path d="M5 14.2H83" stroke="${BRIGHT}" stroke-width="1.2"/>`,
            'band'
          ),
        {
          field: 'url(#sky)',
          defs: '<linearGradient id="sky" gradientUnits="userSpaceOnUse" x1="0" y1="8" x2="0" y2="120"><stop stop-color="#3a1f5c"/><stop offset=".5" stop-color="#e0553f"/><stop offset="1" stop-color="#3a1f5c"/></linearGradient>',
        }
      ),
  },
};
