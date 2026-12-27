// Swamp: two frogs on their lily pads, around a water lily. The court is a frog, a
// dragonfly and an alligator, and the aces lie on a lily pad of their own.
import letters from './letters/bayou.js';
import { SOFT, around, back, both, hat, ribbon, shape, stamp, twoWay } from './kit.js';

/** Where something is on a circle around 0,0, `deg` clockwise from the top: 'x y'. */
const spot = (deg, r) =>
  `${(Math.sin((deg * Math.PI) / 180) * r).toFixed(1)} ${(-Math.cos((deg * Math.PI) / 180) * r).toFixed(1)}`;
/** A lily pad around 0,0: a round leaf with a piece missing at the top, or `turn` degrees further round. */
const pad = (r, turn = 0) => `M0 0L${spot(turn + 13, r)}A${r} ${r} 0 1 1 ${spot(turn - 13, r)}Z`;
/** Its veins, from `from` to `to` out of its middle. */
const veins = (from, to) =>
  [40, 80, 120, 160, 200, 240, 280, 320].map((deg) => `M${spot(deg, from)}L${spot(deg, to)}`).join('');
// the pad under an ace, and its veins, each forked in two
const PAD = pad(35, 32);
const FORKED = [72, 112, 152, 192, 232, 272, 312, 352]
  .map((deg) => `M0 0L${spot(deg, 25)}L${spot(deg - 9, 32)}M${spot(deg, 25)}L${spot(deg + 9, 32)}`)
  .join('');

// ---------------- the court ----------------
const LEG =
  '<path d="M35 95C27 85.5 12.5 88 9.5 100.5C8 108 11.5 113 18 114.5L36 116Z"/><path d="M9 119C6.5 117 9 113.5 12.5 114.5C13 111 17.5 110.5 19 113.5C21.5 111 25.5 113 25 116C26.5 118 25 119.5 23 119.5H11C10 119.5 9.5 119.4 9 119Z"/>';
const ARM =
  '<path class="k-edge" d="M29 92C23.5 99 23 106.5 25 113.5C22 114 21 117 23 118.5C23.5 119.5 25.5 119.5 26.5 119.5H34.5C36.5 119.5 37 116.5 34.5 115.5C32.5 109 33 102 35.5 96Z"/>';
const FOREWING = 'M41 68.5C33 58.5 17 47 7.5 47.5C2 48.5 3 57 9.5 61.5C19 67.5 32 71.5 41 72.5Z';
const HINDWING = 'M41.5 74C31 74 13 78 7.5 85.5C4.5 91 9 97 17 95.5C28 92.5 38 84 42.5 77Z';
const WING =
  `<path class="k-soft" d="${FOREWING}${HINDWING}"/>` +
  '<g class="k-cut"><path class="k-line" style="stroke-width:1.1" d="M37 67.5C28 60.5 18 54 9.5 52.5M36.5 70C27 66 18 62.5 10 57.5M29 61.5L25.5 65.5M20.5 56L17 61.5M37 76.5C28 78.5 18 82 11 88M36.5 80C30 85.5 22 90 13.5 92M28 78.5L30 84.5M19.5 82L22 89"/></g><path d="M12 49.5L17.5 51.5L15.5 55L9 52.5Z"/>';
const ABDOMEN = ribbon([
  [44, 82, 4.6],
  [42.5, 92, 3.5],
  [44.5, 102, 3.2],
  [51, 110.5, 3],
  [60, 115, 1.8],
]);
const TAIL = ribbon([
  [71, 105, 10],
  [58, 113.5, 7],
  [41, 115.5, 5.2],
  [24, 113, 3.8],
  [13, 106.5, 2.4],
  [9, 98, 0.5],
]);
// the spikes on the alligator's back: where each stands, and which way it points
const SPIKES = [
  [70.5, 66, 48],
  [76, 74.5, 62],
  [79.5, 84, 74],
  [81, 94, 86],
  [79.5, 104, 104],
]
  .map(([x, y, deg]) => stamp('M-5 2.5L0-5.5L5 2.5Z', x, y, deg))
  .join('');

const COURTS = {
  // a frog
  11: (put) =>
    `${both(LEG)}<path d="M23 82C21 97 25 113 35 117H53C63 113 67 97 65 82Z"/>${both(ARM)}` +
    '<path class="k-edge" d="M44 58.5C40 58.5 38 57.5 36.5 55.5C34 51.5 30.5 50 27 50C21 50 16.5 55 17.5 61.5C16 65 15 69 15 73C15 84 28 91 44 91S73 84 73 73C73 69 72 65 70.5 61.5C71.5 55 67 50 61 50C57.5 50 54 51.5 51.5 55.5C50 57.5 48 58.5 44 58.5Z"/>' +
    `<g class="k-cut">${both('<circle cx="27" cy="60" r="6"/><circle class="k-soft" cx="24.7" cy="83.7" r="3.1"/>')}<path class="k-line" d="M20 74C28 85 60 85 68 74"/><path class="k-line" style="stroke-width:2.2" d="M41 69.5h.1M47 69.5h.1"/>${put(44, 105, 14.5)}</g>` +
    `<ellipse cx="28" cy="60" rx="3.4" ry="2.7"/><ellipse cx="60" cy="60" rx="3.4" ry="2.7"/>${hat(11, 43.5, 60.5, 0.74, -4)}`,
  // a dragonfly
  12: (put) =>
    `${both(WING)}<path class="k-edge" d="${ABDOMEN}"/><path class="k-line" style="stroke-width:1.7" d="M59.5 114L64.5 112.5M59 116L63 118.5"/><g class="k-cut"><path class="k-line" style="stroke-width:1.4" d="M39 89.5L46 89M39.5 95.5L46.5 94.5M41 102.5L47.5 100M45 108.5L50 104.5M51.5 113.5L55 109"/></g>` +
    '<path class="k-edge" d="M44 62.5C51 62.5 54 68 53.5 74.5C53 81 49 86 44 86S35 81 34.5 74.5C34 68 37 62.5 44 62.5Z"/><path class="k-edge" d="M44 48.5C54 45.5 60 51 58.5 58.5C57 65 49.5 67.5 44 63.5C38.5 67.5 31 65 29.5 58.5C28 51 34 45.5 44 48.5Z"/>' +
    `<g class="k-cut">${both('<path class="k-line" style="stroke-width:1.7" d="M33.5 57.5Q37 61 40.5 57.5M34 58L31.8 59.5"/>')}<path class="k-line" style="stroke-width:1.5" d="M42 61.5Q44 63 46 61.5"/>${put(44, 74.5, 13)}</g>${hat(12, 44, 52.6, 0.78)}`,
  // an alligator
  13: (put) =>
    `<path d="${SPIKES}"/><path d="M66 61C73 67 80 80 80 94C80 106 74 116 62 118H46C35 116 31 107 35 98C37.5 93 42 91 44.5 87L50 66Z"/>` +
    `<path class="k-edge" d="${TAIL}"/><circle cx="71.5" cy="103.5" r="10.5"/>` +
    '<path class="k-edge" d="M67 61.5C70 69 67 79 60.5 84.5C53 90.5 42 90.5 34 88.5L14 84.5C8.5 83.5 6 79.5 6.5 75C6 70 7.5 65.5 11 63.5C14 62 17 63.5 18.5 66C27 67.5 37 66.5 46 62.5C46.5 56.5 50.5 53.5 55 53.5S64 56 67 61.5Z"/>' +
    '<g class="k-cut"><path class="k-line" style="stroke-width:1.7" d="M8 75.5C22 78.5 40 80 56 77.5"/><path d="M13 76.5L15.5 82L18.5 77.5ZM23 78L26 83.5L28.8 78.7ZM33.5 79L36.7 84L39.5 79.2ZM44 79.2L47.5 83.5L50 78.5Z"/><circle cx="54.5" cy="61.5" r="4.7"/><path class="k-line" style="stroke-width:1.9" d="M12.5 68.5h.1"/>' +
    `<path class="k-line k-soft" style="stroke-width:1.7" d="M36.5 98.5C40 101 44 101.5 47.5 100.5M35 105C39 107.5 44 108 48.5 107"/>${put(68.8, 97.5, 13.3)}</g><ellipse cx="53.5" cy="61.8" rx="1.7" ry="2.9"/>${hat(13, 64.5, 57.5, 0.8, 16)}`,
};

// ---------------- the back ----------------
/** A lily pad for the back: x, y, its size, which way its gap points and its green. */
const leaf = (x, y, r, turn, green, vein) =>
  `<g transform="translate(${x} ${y}) rotate(${turn})"><path d="${pad(r)}" fill="${green}"/><path d="${veins(r * 0.14, r * 0.8)}" fill="none" stroke="${vein}" stroke-width=".7" stroke-linecap="round"/><path d="M${spot(60, r * 0.92)}A${(r * 0.92).toFixed(1)} ${(r * 0.92).toFixed(1)} 0 0 1 ${spot(170, r * 0.92)}" fill="none" stroke="#d6f59a" stroke-opacity=".5" stroke-width=".8" stroke-linecap="round"/></g>`;
const [LIGHT, MIDDLE, DEEP] = ['#86c94f', '#5fae48', '#3d8a45'];
// the frog as seen from above, around 0,0, looking up
const FROG =
  '<g stroke="#2f6a2b" stroke-width=".9" stroke-linejoin="round" fill="#c6ec62">' +
  '<path d="M-5 5C-11 3-14 8-11 12C-13 13-13 15.5-10.5 15.5L-4 12ZM5 5C11 3 14 8 11 12C13 13 13 15.5 10.5 15.5L4 12ZM-5-3C-9-4-11-1-10 2.5L-6.5 2ZM5-3C9-4 11-1 10 2.5L6.5 2Z"/><path d="M0-12C4-12 7-9.5 7.3-6C8.5 0 7.5 13 0 13S-8.5 0-7.3-6C-7-9.5-4-12 0-12Z"/><circle cx="-5" cy="-8.8" r="2.7"/><circle cx="5" cy="-8.8" r="2.7"/></g>' +
  '<path d="M-5-9.4h.1M5-9.4h.1" stroke="#1c3a1a" stroke-width="2.2" stroke-linecap="round"/><path d="M-2.5 0h.1M3 2.5h.1M-1.5 6h.1M2-3.5h.1" stroke="#7fb53c" stroke-width="2" stroke-linecap="round"/>';
const LILY =
  around(
    8,
    '<path d="M0 0C-6.5-7-6-15 0-21C6-15 6.5-7 0 0Z" fill="#f08bb8" stroke="#a94a7c" stroke-width=".6"/>'
  ) +
  `<g transform="rotate(22.5)">${around(8, '<path d="M0 0C-5.5-6-5-12 0-17C5-12 5.5-6 0 0Z" fill="#fbbfd9" stroke="#c06a97" stroke-width=".6"/>')}</g>` +
  around(
    8,
    '<path d="M0 0C-4-4-3.5-8 0-11.5C3.5-8 4-4 0 0Z" fill="#fff0f6" stroke="#dc93b8" stroke-width=".5"/>'
  ) +
  '<circle r="4.2" fill="#ffd24d"/><g fill="#d98a1f">' +
  around(8, '<circle cy="-2.7" r=".7"/>') +
  '</g>';

export default {
  colours: {
    face: '#1b3a2c',
    red: '#ff8a90',
    back: '#1d5a41',
    line: '#8fd16a',
    emblem: '#f7a8cb',
    gold: '#ffd667',
    edge: '#4f7d5c',
  },
  art: {
    letters,
    // soft ones
    pip: (suit) => shape(SOFT, suit),
    // a lily pad
    ace: () =>
      `<path opacity=".14" d="${PAD}"/><path class="k-line" style="stroke-width:1.5" opacity=".55" d="${PAD}"/><path class="k-line" style="stroke-width:1.2" opacity=".4" d="${FORKED}"/>`,
    // a frog, a dragonfly and an alligator
    court: (rank, put) => COURTS[rank](put),
    // the pond from above
    back: (c) =>
      back(
        c,
        '<g fill="none" stroke="#7fd3a2" stroke-opacity=".28" stroke-width=".8"><circle cx="44" cy="64" r="25"/><circle cx="44" cy="64" r="30"/></g>' +
          twoWay(
            leaf(9, 9, 10.5, 200, DEEP, '#8fd16a') +
              leaf(79, 10, 10, 150, DEEP, '#8fd16a') +
              leaf(25, 7, 9.5, 170, LIGHT, '#4d8f3a') +
              leaf(62, 6.5, 10, 190, LIGHT, '#4d8f3a') +
              leaf(43.5, 6, 10.5, 180, MIDDLE, '#a5dd70') +
              leaf(77, 48, 8, 250, DEEP, '#8fd16a') +
              leaf(10, 52, 7, 80, MIDDLE, '#a5dd70') +
              leaf(28, 31.5, 14.5, 65, MIDDLE, '#a5dd70') +
              `<g transform="translate(28 32) rotate(130) scale(.86)">${FROG}</g>` +
              leaf(63, 27, 7, 120, LIGHT, '#4d8f3a')
          ) +
          `<g transform="translate(44 64)">${LILY}</g>`,
        {
          field: 'url(#pond)',
          defs: '<radialGradient id="pond" gradientUnits="userSpaceOnUse" cx="44" cy="64" r="68"><stop stop-color="#2f7d58"/><stop offset="1" stop-color="#0f3a2f"/></radialGradient>',
        }
      ),
  },
};
