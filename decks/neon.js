// Neon: a striped sunset between two glowing grids, as the 1980s saw the future. The court
// is a cassette, a flamingo in sunglasses and a sports car, the suits are cut like the
// sun, and the sun goes down behind the aces.
import letters from './letters/speedy.js';
import { SOFT, back, both, hat, outline, ribbon, shape, slice, twoWay } from './kit.js';

// the stripes that are left of the sun, thinner towards the bottom: from which height to which
const STRIPES = [
  [-16, -2],
  [-1, 2],
  [3.4, 6],
  [7.8, 10],
  [12.2, 16],
];
/** Those of something with this outline, `size` times as far apart. */
const striped = (points, size = 1) =>
  STRIPES.map(([top, bottom]) => slice(points, top * size, bottom * size)).join('');
/** A circle's outline. */
const circle = (r) =>
  Array.from({ length: 60 }, (_, i) => [Math.sin((i * Math.PI) / 30) * r, -Math.cos((i * Math.PI) / 30) * r]);
const SUITS = SOFT.map((d) => striped(outline(d)));
const SUNSET = striped(circle(34), 2.3);

// ---------------- the court ----------------
const NECK = ribbon([
  [36, 57, 6],
  [45.5, 59.5, 4.4],
  [49.5, 67.5, 3.9],
  [44, 75.5, 4.2],
  [40, 83, 6],
  [45, 91.5, 9],
]);

const COURTS = {
  // a cassette
  11: (put) =>
    '<path class="k-line" style="stroke-width:1.7" d="M26 113.5C22 119.5 12 117.5 10.5 110.5M62 113.5C66 119.5 74 117.5 77.5 110.5"/>' +
    '<rect class="k-edge" x="9" y="60" width="70" height="50" rx="5"/><g class="k-cut"><rect x="15" y="66" width="58" height="29" rx="3"/></g><path d="M20 119.5L24.5 105H63.5L68 119.5Z" class="k-edge"/>' +
    `<rect x="19" y="70" width="50" height="17" rx="8.5"/><g class="k-cut">${both('<circle cx="29.5" cy="78.5" r="6"/>')}<path class="k-line" d="M39.5 80.5Q44 84.5 48.5 80.5"/><path class="k-line k-soft" style="stroke-width:1.3" d="M13 63.5h.1M75 63.5h.1M13 106.5h.1M75 106.5h.1"/>${put(44, 112, 11)}</g>` +
    `<circle cx="30.5" cy="78" r="2.5"/><circle cx="57.5" cy="78" r="2.5"/><path class="k-soft" d="M19 90H69V92H19Z"/><path class="k-line" style="stroke-width:1.5" d="M30 101h.1M58 101h.1"/>${hat(11, 44, 63.5, 0.98, -3)}`,
  // a flamingo
  12: (put) =>
    '<path class="k-line" style="stroke-width:2.3" d="M52 100V119H47.5M56.5 99L68 108.5L53 112"/>' +
    '<path class="k-edge" d="M41 84C46 77.5 56 75.5 64.5 78.5C70.5 80.5 77 79.5 82.5 75.5C82.5 85 78 93 70 98.5C61 104.5 48.5 105 41.5 99.5C36 95 36.5 89 41 84Z"/>' +
    `<path class="k-edge" d="${NECK}"/><path d="M37 87C38.5 82 44 79.5 51 79C58 83 58 96 51 101C43 101.5 36.3 95 37 87Z"/>` +
    '<path class="k-edge" d="M37.5 49.5C43.5 49.5 47.5 54 47 59.5C46.5 65 41.5 68 36.5 67C31 66 28.5 60.5 29.5 56C30.5 52 33.5 49.5 37.5 49.5Z"/>' +
    '<g class="k-gold"><path class="k-edge" style="stroke-width:1.6" fill="currentColor" d="M30.5 55.5C23 54.5 16.5 58 15.5 64.5C15.2 68 17.5 70.5 20.5 72.5C20.5 68 23.5 65.5 31.5 65.5Z"/></g><g class="k-cut"><path d="M15.7 63.5C15 67.5 17 70.5 20.5 72.5C20.5 70 21.5 68 23.5 66.8Z"/></g>' +
    `<g class="k-cut"><path d="M28.5 55.5H46.5V57.5C46 62 43 64 40 64C37 64 35.7 62 35 59.5C34.5 62 33 63.5 31 63.5C29 63.5 28 61 28 58.5Z"/><path class="k-line" style="stroke-width:1.8" d="M46 56.5L48 55.5"/><path class="k-line k-soft" style="stroke-width:1.6" d="M66.5 83.5C71 84 75 83 78.5 81M67.5 89C71 89 74 88 76.5 86.5"/>${put(57, 90.5, 14)}</g><path d="M38 58L41.5 61.5M41.5 57.5L43.5 59.5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>${hat(12, 39.5, 52.5, 0.66, 6)}`,
  // a sports car
  13: (put) =>
    '<path class="k-soft" d="M12 104H26V117C26 118.5 25 119.5 23.5 119.5H14.5C13 119.5 12 118.5 12 117ZM62 104H76V117C76 118.5 75 119.5 73.5 119.5H64.5C63 119.5 62 118.5 62 117Z"/>' +
    '<path d="M27.5 58H60.5C63 58 64.5 59 65.5 61.5L72 77.5H16L22.5 61.5C23.5 59 25 58 27.5 58Z"/><g class="k-cut"><path d="M28.5 61.5H59.5C61 61.5 62 62.3 62.5 63.5L67 75.5H21L25.5 63.5C26 62.3 27 61.5 28.5 61.5Z"/></g><path class="k-soft" d="M30.5 61.5H38L30 75.5H22.5ZM42 61.5H45L37 75.5H34Z"/>' +
    '<path class="k-edge" d="M9.5 72.5H15C16 72.5 16.5 74 16.5 75.5L18 77H70L71.5 75.5C71.5 74 72 72.5 73 72.5H78.5C80 72.5 80 74 79.5 75L76.5 78.5C81 81.5 83 86 83 92V108C83 110.5 81.5 112 79 112H9C6.5 112 5 110.5 5 108V92C5 86 7 81.5 11.5 78.5L8.5 75C8 74 8 72.5 9.5 72.5Z"/>' +
    `<g class="k-cut">${both('<path d="M9.5 88.5L28.5 90.5C30 91 30.5 92 30 93.5C28.5 97.5 24 99 18.5 98.5C12.5 98 9 94.5 9.5 88.5Z"/><path class="k-line" d="M10 83.5L27 86.5"/>')}<path d="M24 102.5H64L61 109H27Z"/><path class="k-line k-soft" style="stroke-width:1.5" d="M20 81.5H68"/>${put(44, 91.5, 14)}</g>` +
    `<g class="k-gold"><path d="M14.5 92.5h9M64.5 92.5h9" fill="none" stroke="currentColor" stroke-width="4.2" stroke-linecap="round"/></g><path d="M31.5 102.5L32.5 106L35 102.5ZM39.5 102.5L41 106L42.5 102.5ZM45.5 102.5L47 106L48.5 102.5ZM53 102.5L55.5 106L56.5 102.5Z"/>${hat(13, 44, 59.5, 0.96)}`,
};

// ---------------- the back ----------------
const [PINK, CYAN] = ['#ff3fd8', '#36e8ff'];
// the lower grid: its lines meet on the horizon and spread towards the edge
const GRID =
  Array.from({ length: 17 }, (_, i) => `M${44 + (i - 8) * 3} 64L${44 + (i - 8) * 21} 126`).join('') +
  [66, 69, 73.5, 79.5, 87.5, 98, 111].map((y) => `M0 ${y}H88`).join('');

// the sun between them: its stripes get thinner both ways
const SUN = [
  [-3.5, 3.5],
  [4.9, 8.3],
  [10.2, 13],
  [15.5, 17.6],
  [20.6, 23],
]
  .map(([from, to], i) => slice(circle(23), from, to) + (i ? slice(circle(23), -to, -from) : ''))
  .join('');

export default {
  colours: {
    face: '#1d0a3d',
    red: '#ff74c4',
    back: '#1a0538',
    line: PINK,
    emblem: '#ffd23f',
    gold: '#ffd23f',
    edge: '#b23fd0',
  },
  art: {
    letters,
    // cut like the sun
    pip: (suit) => shape(SUITS, suit),
    // the sun going down
    ace: () => `<path opacity=".4" d="${SUNSET}"/>`,
    // a cassette, a flamingo and a sports car
    court: (rank, put) => COURTS[rank](put),
    // the sunset and the grids
    back: (c) =>
      back(
        c,
        '<rect x="5" y="22" width="78" height="84" fill="url(#dusk)"/>' +
          twoWay(`<path d="${GRID}" fill="none" stroke="${PINK}" stroke-width=".9" opacity=".85"/>`, 'grid') +
          `<circle cx="44" cy="64" r="32" fill="url(#halo)"/><path transform="translate(44 64)" d="${SUN}" fill="url(#sun)"/>` +
          `<path d="M5 64H83" stroke="${CYAN}" stroke-width="1.3"/><path d="M5 64H83" stroke="${CYAN}" stroke-width="4" opacity=".25"/>` +
          twoWay(
            `<path d="M5 5H83V13.5H5Z" fill="#2c0a5c"/><path d="M5 11.5${Array.from({ length: 13 }, () => 'l3-4l3 4').join('')}" fill="none" stroke="${CYAN}" stroke-width="1.7" stroke-linejoin="round"/><path d="M5 14H83M5 5.5H83" stroke="${PINK}" stroke-width="1.6"/>`,
            'edge'
          ),
        {
          defs: '<linearGradient id="dusk" gradientUnits="userSpaceOnUse" x1="0" y1="14" x2="0" y2="114"><stop stop-color="#1a0538"/><stop offset=".5" stop-color="#8a1a86"/><stop offset="1" stop-color="#1a0538"/></linearGradient><linearGradient id="sun" gradientUnits="userSpaceOnUse" x1="0" y1="-23" x2="0" y2="23"><stop stop-color="#ff4fa0"/><stop offset=".5" stop-color="#ffd23f"/><stop offset="1" stop-color="#ff4fa0"/></linearGradient><radialGradient id="halo"><stop offset=".6" stop-color="#ff5fb0" stop-opacity=".6"/><stop offset="1" stop-color="#ff5fb0" stop-opacity="0"/></radialGradient>',
        }
      ),
  },
};
