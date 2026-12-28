// Newspaper: engraved pictures, shaded with fine lines, as in a paper of long ago. The court
// is a typewriter, a hot-air balloon and a steam locomotive, a woven band as on old banknotes
// goes around the aces, and the back is a front page about a ship.
import letters from './letters/headline.js';
import { SOFT, back, both, hat, outline, round, slice, stamp, twoWay } from './kit.js';

/** How far to the right an outline reaches at a height, and where that part of it begins. */
function reach(points, y) {
  const xs = points
    .flatMap(([x, py], i) => {
      const [bx, by] = points.at(i - 1);
      return (py - y) * (by - y) < 0 ? [bx + ((x - bx) * (y - by)) / (py - by)] : [];
    })
    .sort((a, b) => a - b);
  return xs.length < 2 ? null : xs.slice(-2);
}
/**
 * The light on the right side of something, the way an engraver does it: fine lines that end in a
 * point, a path. They're `long`, `step` apart and `thick` where they begin, `rim` inside the edge.
 */
function shine(points, long, step = 2, thick = 1.15, rim = 1.2) {
  const heights = points.map((p) => p[1]);
  let d = '';
  for (let y = Math.min(...heights) + rim + step / 2; y < Math.max(...heights) - rim; y += step) {
    const near = [-rim, 0, rim].map((by) => reach(points, y + by));
    if (near.includes(null)) continue;
    const right = Math.min(...near.map((x) => x[1])) - rim;
    const left = Math.max(right - long, Math.max(...near.map((x) => x[0])) + rim);
    if (right - left > 1)
      d += `M${right.toFixed(1)} ${(y - thick / 2).toFixed(2)}V${(y + thick / 2).toFixed(2)}L${left.toFixed(1)} ${y.toFixed(1)}Z`;
  }
  return d;
}
// the suits, with their right sides in the light
const SUITS = SOFT.map((d) => d + shine(outline(d), 12, 2.3, 1.5, 1.3));

/** A line around 0,0 that goes out and in `n` times, `turn` of a wave further on. */
const woven = (n, r, deep, turn) =>
  `M${Array.from({ length: n * 12 }, (_, i) => {
    const a = (i * Math.PI) / (n * 6);
    const far = r + deep * Math.cos(n * a + turn * 2 * Math.PI);
    return `${(Math.sin(a) * far).toFixed(1)} ${(-Math.cos(a) * far).toFixed(1)}`;
  }).join('L')}Z`;
const BAND = [0, 0.25, 0.5, 0.75].map((turn) => woven(14, 31, 4.2, turn)).join('');

// ---------------- the court ----------------
const MACHINE = 'M21 84H67L78 109V116.5C78 118.3 76.8 119.5 75 119.5H13C11.2 119.5 10 118.3 10 116.5V109Z';
const BALLOON =
  'M44 57C60 57 70.5 67 70.5 80C70.5 92 56 100 51 108H37C32 100 17.5 92 17.5 80C17.5 67 28 57 44 57Z';
const BOILER =
  'M44 63.5C56 63.5 65 72.5 65 84C65 95.5 56 104.5 44 104.5C32 104.5 23 95.5 23 84C23 72.5 32 63.5 44 63.5Z';
// the light on each of them
const SHINE = [
  shine(outline(MACHINE), 5.5),
  shine(outline(BALLOON, 16), 8.5),
  // (only above his eyes)
  shine(outline(slice(outline(stamp(BOILER, 8.8, 16.8, 0, 0.8), 16), 66, 75)), 11, 1.7, 1.05, 0.15),
];
const KEYS = [
  [22, 105, 6.3],
  [18.5, 111.5, 6.4],
]
  .map(([x, y, gap], row) => Array.from({ length: 8 + row }, (_, i) => round(x + i * gap, y, 2)).join(''))
  .join('');
// the rivets around the front of the locomotive
const RIVETS = Array.from({ length: 20 }, (_, i) => {
  const a = (i * Math.PI) / 10;
  return round(44 + Math.sin(a) * 18.7, 84 - Math.cos(a) * 18.7, 0.7);
}).join('');

const COURTS = {
  // a typewriter
  11: (put) =>
    '<g class="k-cut"><path d="M29 57H59V80H29Z"/></g><path class="k-line" style="stroke-width:1.3" d="M29 80V57H59V80"/><path class="k-line k-soft" style="stroke-width:1" d="M32.5 64.5H36.5M51.5 64.5H55.5M32.5 68H36.5M51.5 68H55.5M32.5 71.5H36.5M51.5 71.5H55.5M32.5 75H55.5"/>' +
    `${put(44, 67.5, 12.5)}<path d="M9 79.5H15V84.5H9ZM73 79.5H79V84.5H73Z"/><path class="k-edge" d="${MACHINE}"/><rect class="k-edge" x="14" y="77.5" width="60" height="8.5" rx="3"/>` +
    `<g class="k-cut"><path d="${SHINE[0]}${KEYS}"/><path class="k-line k-soft" style="stroke-width:1.2" d="M18 80.5H70"/>${both('<circle cx="30.5" cy="94" r="5.3"/>')}<path class="k-line" style="stroke-width:1.7" d="M39 96.5Q44 101.5 49 96.5M41 90.5L44 88.5L47 90.5"/></g>${both('<circle cx="31.3" cy="94.5" r="2.9"/>')}<g class="k-cut"><circle cx="32.3" cy="93.5" r="1"/><circle cx="57.7" cy="93.5" r="1"/></g>${hat(11, 44, 60, 0.96, -3)}`,
  // a hot-air balloon
  12: (put) =>
    '<path class="k-line" style="stroke-width:1.2" d="M38 107L39.5 113M50 107L48.5 113M44 107V113"/><path d="M37 112.5H51L49.5 119.5H38.5Z"/>' +
    `<path class="k-edge" d="${BALLOON}"/><g class="k-cut"><path d="${SHINE[1]}"/><path class="k-line k-soft" style="stroke-width:1.2" d="M37 107C32 98 27 90 27 79C27 70 31 62.5 38 58.5M51 107C56 98 61 90 61 79C61 70 57 62.5 50 58.5"/><path d="M37 113.8H51V115H37ZM38 117H50V118H38Z"/>` +
    `${both('<path class="k-line" style="stroke-width:2.2" d="M30.5 79.5Q35 84 39.5 79.5"/><path class="k-line" style="stroke-width:1.4" d="M30.8 80L28.7 81.8M33 81.8L32 84"/>')}<path class="k-line" style="stroke-width:1.8" d="M41 86.5Q44 89 47 86.5"/>${put(44, 97.5, 12.5)}</g>` +
    `<g class="k-soft"><path d="M8 109.5C8 107 10.5 106 12.5 106.8C13.5 103.5 19 103.5 20 106.5C23 105.5 26 107 26 109.5ZM60 114C60 111.5 62.5 110.5 64.5 111.3C65.5 108 71 108 72 111C75 110 78 111.5 78 114Z"/><path class="k-line" style="stroke-width:1.3" d="M8.5 66Q10.5 64 12 66Q13.5 64 15.5 66M72.5 59.5Q74.3 57.7 75.7 59.5Q77.1 57.7 79 59.5"/></g>${hat(12, 44, 59.5, 1)}`,
  // a steam locomotive
  13: (put) =>
    '<path class="k-soft" d="M17 104V72C17 69 19 67 22 67H66C69 67 71 69 71 72V104Z"/><g class="k-cut"><path d="M20 71H25V79H20ZM63 71H68V79H63Z"/></g>' +
    '<path class="k-edge" d="M37.5 66L39 60L36.5 57H51.5L49 60L50.5 66Z"/><path class="k-edge" d="M8.5 100.5H79.5V109H8.5Z"/>' +
    `<path class="k-edge" d="${BOILER}"/><g class="k-cut"><path d="${RIVETS}${SHINE[2]}"/>${both('<circle cx="35.5" cy="78" r="4"/>')}</g>${both('<circle cx="36.3" cy="78.5" r="2.1"/>')}` +
    `<path class="k-edge" d="M24 109H64L73 119.5H15Z"/><g class="k-cut"><path d="M44 87.3C41 83.5 32 84 26.5 90.5C33 94.5 41 93.7 44 90.5C47 93.7 55 94.5 61.5 90.5C56 84 47 83.5 44 87.3Z"/><path class="k-line" style="stroke-width:1.5" d="M30.5 111L25 118.5M37.2 111L34.5 118.5M44 111V118.5M50.8 111L53.5 118.5M57.5 111L63 118.5"/></g>` +
    `${both('<circle class="k-edge" cx="16.5" cy="104.5" r="6"/><g class="k-cut"><circle cx="16.5" cy="104.5" r="2.7"/></g>')}<circle class="k-edge" cx="44" cy="101.5" r="8.5"/><g class="k-cut">${put(44, 101.5, 11.5)}</g>${hat(13, 44, 58.5, 0.94)}`,
};

// ---------------- the back ----------------
const [INK, PAPER] = ['#201e1b', '#efe9d8'];
// the shapes that stand for letters in the headlines: none is one
const TYPE = [
  'M0 0H4V5.6H2.7V1.5H1.3V5.6H0Z',
  'M0 0H1.3V4.1H2.7V0H4V5.6H0Z',
  'M0 0H4V5.6H0ZM1.3 1.5V4.1H2.7V1.5Z',
  'M0 0H4V1.5H1.3V2.3H3.4V3.5H1.3V5.6H0Z',
  'M0 0H1.3V5.6H0ZM2.3 0H4V1.5H2.3ZM2.3 2.4H4V5.6H2.3Z',
];
/** A headline: `text` picks the shapes, and a space is a space. */
const headline = (x, y, text) =>
  [...text]
    .map((n, i) =>
      n === ' ' ? '' : `<path transform="translate(${(x + i * 4.9).toFixed(1)} ${y})" d="${TYPE[n]}"/>`
    )
    .join('');
// the lines of the three columns: how long each is
const LINES = [1, 0.92, 1, 0.97, 0.6, 1, 0.94, 1];
// three columns of text, with every line a little longer or shorter than the next
const COLUMNS = [9.5, 33.8, 58]
  .map((x, c) =>
    LINES.map(
      (_, i) => `M${x} ${(21 + i * 2.1).toFixed(1)}h${(LINES[(i + c * 3) % 8] * 20.5).toFixed(1)}`
    ).join('')
  )
  .join('');
/** A square sail that hangs from a mast at `x`, `wide` at the top. */
const sail = (x, y, wide, tall) =>
  `M${x - wide / 2} ${y}H${x + wide / 2}Q${x + wide / 2 + 0.6} ${y + tall * 0.6} ${x + wide / 2 + 1.4} ${y + tall}Q${x} ${y + tall - 1.6} ${x - wide / 2 - 1.4} ${y + tall}Q${x - wide / 2 - 0.6} ${y + tall * 0.6} ${x - wide / 2} ${y}Z`;
const SAILS =
  sail(33.5, 47, 5.5, 3.5) +
  sail(33.5, 51, 7, 4) +
  sail(43.5, 44, 6, 4) +
  sail(43.5, 48.5, 8, 5.5) +
  sail(53.5, 46.5, 5.5, 3.5) +
  sail(53.5, 50.5, 7, 4);
const SHIP =
  'M27 55.5C31 57 54 57 59.5 55C61 54.5 62 54 63 53.3C62.5 56.5 61 58.8 59 60H31.5C29 59 27.5 57.5 27 55.5ZM43.5 42.5L47.5 41.3L43.5 40.9ZM33.5 45.5L37 44.5L33.5 44ZM53.5 45L57 44L53.5 43.5Z';
// the shade on the sails and along the ship, and the lines of the sky, which leave room for it
const RIGGING =
  'M35 48.5H37M35.5 49.7H37.6M35.5 52.5H38M36 53.7H38.5M45.5 45.7H47.5M45.5 46.9H48M46 50.5H48.8M46 51.8H49.2M46.5 53.1H49.6M55 48H57M55.5 49.2H57.6M55.5 52H58M56 53.2H58.5M30 58.2H60';
const SKY = [
  [42, 39, 50],
  [44, 31, 59],
  [46, 29, 60],
  [48, 28, 61.5],
  [50, 27.5, 63.5],
  [52, 26, 67.5],
  [54, 25, 67.5],
  [56, 25, 65.5],
]
  .map(([y, from, to]) => `M12 ${y}H${from}M${to} ${y}H76`)
  .join('');
/** A row of little waves across the picture. */
const waves = (y, from) => `M${from} ${y}${'q1.5-1.5 3 0'.repeat(Math.floor((76 - from) / 3))}`;

export default {
  colours: {
    face: '#f7f4ea',
    ink: '#1f1d1a',
    red: '#b3261e',
    back: INK,
    line: '#4a4640',
    emblem: '#b3261e',
    gold: '#bd8a24',
    edge: '#8d877a',
  },
  art: {
    letters,
    // engraved
    pip: (suit) => `<path class="pip" fill-rule="evenodd" d="${SUITS[suit]}"/>`,
    // a woven band
    ace: () => `<path class="k-line" opacity=".6" style="stroke-width:.8" d="${BAND}"/>`,
    // a typewriter, a hot-air balloon and a steam locomotive
    court: (rank, put) => COURTS[rank](put),
    // the front page
    back: (c) =>
      back(
        c,
        twoWay(
          `<g fill="${PAPER}">${headline(10.5, 6.7, '021 34201 2401')}<path d="M5 14H83V15.2H5ZM5 16.2H83V16.7H5Z"/><path d="${SHIP}"/><path d="${SAILS}"/></g>` +
            `<g fill="none" stroke="${PAPER}"><path stroke-width=".85" opacity=".8" d="${COLUMNS}"/><path stroke-width=".5" d="M31.9 20V37M56.1 20V37"/><path stroke-width=".45" opacity=".55" d="${SKY}"/><path stroke-width=".8" d="M33.5 45.5V56M43.5 42.5V56M53.5 45V56M60 55.5L66 51.5M53.5 46L63.5 53"/><path stroke-width=".8" stroke-linecap="round" d="${waves(59.7, 12)}${waves(61.6, 13.5)}${waves(63.5, 12)}"/><path stroke-width="1" d="M11.5 64V40H76.5V64"/></g>` +
            `<path fill="none" stroke="${INK}" stroke-width=".55" d="${RIGGING}"/>`,
          'page'
        )
      ),
  },
};
