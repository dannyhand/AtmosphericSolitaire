// Embroidery: bright silk on black cloth. Two peacocks spread their tails over the back, with a
// ribbon of flowers between them. The court is a little bird, a pot of tulips and a llama in its
// best blanket, the suits are sewn thread by thread, and a garland hangs around the aces.
import letters from './letters/folk.js';
import { SOFT, back, both, hat, outline, round, shape, stamp, twoWay } from './kit.js';

// ---------------- the suits and the aces ----------------
/** Points along the edge of a shape (the path `d`), this far from each other: each [x, y, which way the edge goes there]. */
function along(d, far) {
  const points = outline(d, 10);
  const found = [];
  let left = 0; // how far it is to the next one
  points.forEach((to, i) => {
    const from = points.at(i - 1);
    const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
    const long = Math.hypot(dx, dy);
    for (; left < long; left += far)
      found.push([from[0] + (dx * left) / long, from[1] + (dy * left) / long, Math.atan2(dy, dx)]);
    left -= long;
  });
  return found;
}
// around which point each suit is sewn, and how big the smaller one is that's in it
const MIDDLES = [
  [0, 0, 0.56],
  [0, -2.2, 0.56],
  [0, 1.4, 0.56],
  [0, -0.4, 0.56],
];
// The threads go from the edge to a smaller one of the same kind
const SUITS = SOFT.map((d, suit) => {
  const [x, y, size] = MIDDLES[suit];
  const threads = along(d, 2.35)
    // (none where it would run along the edge, as at the sides of a foot)
    .filter(([px, py, way]) => Math.abs(Math.sin(Math.atan2(py - y, px - x) - way)) > 0.5)
    .map(([px, py]) => {
      /** A point on the thread that starts here, this much of the way out. */
      const at = (much) => `${(x + (px - x) * much).toFixed(1)} ${(y + (py - y) * much).toFixed(1)}`;
      return `M${at(size)}L${at(1.02)}`;
    })
    .join('');
  return `<path class="pip" d="${d}"/><path class="k-cut k-line" style="stroke-width:.62" d="${threads}"/><path class="k-cut k-line" style="stroke-width:3" transform="translate(${(x * (1 - size)).toFixed(2)} ${(y * (1 - size)).toFixed(2)}) scale(${size})" d="${d}"/>`;
});
const LEAF = 'M0 0C4-2.4 4.8-7 0-11.4C-4.8-7-4-2.4 0 0Z';
const TULIP =
  'M0 1C-5.6 1-7.6-2.6-7.4-6.4C-7.3-8.8-7.8-10.8-9-12.6C-5.8-12.2-3.8-10.8-2.6-8.8L0-13L2.6-8.8C3.8-10.8 5.8-12.2 9-12.6C7.8-10.8 7.3-8.8 7.4-6.4C7.6-2.6 5.6 1 0 1Z';
// the line in it, where the petal in front ends
const CUP = 'M-3.4-7.4C-3.6-4.6-2-2 0-1.4C2-2 3.6-4.6 3.4-7.4';
/** A point on the garland around an ace: so many degrees from the top, this far out. */
const on = (deg, r = 29.5) => [Math.sin((deg * Math.PI) / 180) * r, -Math.cos((deg * Math.PI) / 180) * r];
// its right half: a stem from the flower at the bottom to a tulip, with leaves and berries
const HALF = `<path class="k-line" style="stroke-width:1.7" d="M0 29.5A29.5 29.5 0 0 0 ${on(48)
  .map((v) => v.toFixed(1))
  .join(' ')}"/><path d="${[
  [82, 40, 0.82],
  [82, 118, 0.74],
  [106, 66, 0.82],
  [106, 146, 0.74],
  [132, 92, 0.82],
  [132, 172, 0.74],
]
  .map(([deg, turn, size]) => stamp(LEAF, ...on(deg), turn - 78 + (turn > deg ? 26 : 0), size))
  .join(
    ''
  )}"/><path d="${stamp(TULIP, ...on(47), 36, 0.98)}"/><path class="k-cut k-line" style="stroke-width:1.1" d="${stamp(CUP, ...on(47), 36, 0.98)}"/><path d="${[
  [64, 34.6],
  [68.4, 33.8],
  [119, 34.4],
  [123, 33.6],
]
  .map(([deg, r]) => round(...on(deg, r), 1.35))
  .join('')}"/>`;
// a flower with two rows of petals
const FLOWER = `<g transform="translate(0 29.4)"><circle class="k-edge" r="6.4"/><path class="k-cut k-line" style="stroke-width:1" d="${Array.from(
  { length: 12 },
  (_, i) => {
    const [x, y] = on(i * 30, 1);
    return `M${(x * 4.1).toFixed(1)} ${(y * 4.1).toFixed(1)}L${(x * 6.4).toFixed(1)} ${(y * 6.4).toFixed(1)}`;
  }
).join('')}"/><circle class="k-cut k-line" style="stroke-width:1.1" r="2.9"/></g>`;
const GARLAND = `${HALF}<g transform="scale(-1 1)">${HALF}</g>${FLOWER}`;

// ---------------- the court ----------------
// what they stand on: a ribbon sewn along the lower edge
const RIBBON =
  '<path class="k-gold k-line" style="stroke-width:1.8" stroke-dasharray="3.4 3" d="M13.5 118H75"/>';
const FEATHER = 'M0 0C5.4-5 6-15 0-23C-6-15-5.4-5 0 0Z';
/** Some of the bird's feathers from one point, each turned this far, with a line in the middle. */
const feathers = (x, y, turns, size) =>
  turns
    .map(
      (deg) =>
        `<path class="k-edge" d="${stamp(FEATHER, x, y, deg, size)}"/><path class="k-cut k-line k-soft" style="stroke-width:1.2" d="${stamp('M0-6L0-18', x, y, deg, size)}"/>`
    )
    .join('');
const COURTS = {
  // a bird
  11: (put) =>
    `${RIBBON}<path class="k-line" style="stroke-width:2.2" d="M45 99V115.6M45 115.4L40.4 117.4M45 115.4L49.6 117.4M53.6 99V115.6M53.6 115.4L49 117.4M53.6 115.4L58.2 117.4"/>` +
    `<path d="${[
      [-54, 29],
      [-84, 29],
      [-114, 29],
      [-69, 24.4],
      [-99, 24.4],
    ]
      .map(([deg, r]) => {
        const a = (deg * Math.PI) / 180;
        return round(38 + Math.sin(a) * r, 89 - Math.cos(a) * r, 2.1);
      })
      .join('')}"/>${feathers(38, 89, [-54, -84, -114], 1.08)}${feathers(47, 83, [-58, -36, -14], 1.04)}` +
    '<path class="k-edge" d="M66.4 58.8L76.4 63.2L66 67.6Z"/><path class="k-edge" d="M57.4 53.4C63.8 53.4 67.6 58 67.4 63.6C67.2 68 65.8 71 66.4 76C67.2 82 66 90 61 95.8C55.2 102.2 45.4 103 38 98.4C32.6 95 29 90.6 27 85.6C33 87 37.6 85.2 41 80.8C44.8 75.8 47 71.6 47.4 66C47.6 58.4 51.2 53.4 57.4 53.4Z"/>' +
    `<g class="k-cut"><circle cx="59" cy="63.4" r="4.1"/><path class="k-line k-soft" style="stroke-width:1.5" d="M63 76.6L59.4 78M63.2 81.4L59.2 82.4M62.4 86.2L58.6 86.6M60.4 90.8L57 90.4"/>${put(47.6, 89.4, 14)}</g><circle cx="60.2" cy="64" r="2.1"/>${hat(11, 56, 56.4, 0.8, -4)}`,
  // a pot of tulips
  12: (put) =>
    // the stems and leaves
    `${RIBBON}${both(`<path class="k-line" style="stroke-width:2.4" d="M36 89C33 86.6 27.6 87 22 83"/><path class="k-soft" d="${stamp(LEAF, 24, 88, -122, 1.5)}${stamp(LEAF, 35.4, 86, -16, 1.24)}"/>`)}<path class="k-line" style="stroke-width:2.6" d="M44 90V74"/>` +
    // the flowers
    `${both(`<path class="k-edge" d="${stamp(TULIP, 21.6, 83, -30, 1.24)}"/><path class="k-cut k-line" style="stroke-width:1.5" d="${stamp(CUP, 21.6, 83, -30, 1.24)}"/>`)}<path class="k-edge" d="${stamp(TULIP, 44, 76.4, 0, 1.62)}"/><g class="k-cut">${put(44, 67.2, 11.5)}</g>` +
    // the pot
    '<path class="k-edge" d="M25 92.4H63L59.2 116.8C58.9 118.5 57.6 119.5 55.9 119.5H32.1C30.4 119.5 29.1 118.5 28.8 116.8Z"/><path class="k-edge" d="M24 86.4H64C65.4 86.4 66.4 87.4 66.4 88.8V92.4C66.4 93.8 65.4 94.8 64 94.8H24C22.6 94.8 21.6 93.8 21.6 92.4V88.8C21.6 87.4 22.6 86.4 24 86.4Z"/><path class="k-cut k-line" style="stroke-width:1.5" d="M26 91.8L29 89.4L32 91.8L35 89.4L38 91.8L41 89.4L44 91.8L47 89.4L50 91.8L53 89.4L56 91.8L59 89.4L62 91.8"/>' +
    `<g class="k-cut"><path class="k-line" style="stroke-width:2" d="M32.6 101.4Q36.2 105.4 39.8 101.4M48.2 101.4Q51.8 105.4 55.4 101.4"/><path class="k-line" style="stroke-width:1.4" d="M32.8 101.9L31.2 103.3M34.4 103.6L33.6 105.4M55.2 101.9L56.8 103.3M53.6 103.6L54.4 105.4"/><path class="k-line" style="stroke-width:1.8" d="M40.6 109.4Q44 112.2 47.4 109.4"/></g>${hat(12, 44, 56.6, 0.78)}`,
  // a llama
  13: (put) =>
    // its ears, with tassels, and its neck
    `${both('<path class="k-edge" d="M37.6 62C29.6 61 23.4 55 23.4 47.2C23.4 43.4 25 40.6 27.4 39C28.6 38.3 29.8 39.2 29.8 40.4C29.8 47.2 36.4 50.8 40 57Z"/><path class="k-cut k-soft" d="M34.6 57.4C29.8 55.4 26.6 51.6 26.6 47.2C26.6 46 26.8 45 27.2 44C28.6 49.4 32.4 52.6 35.6 56.4Z"/><path class="k-line" style="stroke-width:1.5" d="M27.4 57.4C23.4 59 20.6 62 19.8 66"/><circle class="k-gold" cx="19.6" cy="66.8" r="2.7"/><path class="k-gold k-line" style="stroke-width:1.5" d="M18 69.2L17 74.4M19.6 69.4V75M21.2 69.2L22.2 74.4"/>')}` +
    '<path class="k-edge" d="M34 76C30 77.6 29 82 31.6 84.4C28 86.2 27.4 91 30.4 93.4C26.6 95 25 99 26.6 102.4C20 104.4 15.4 110 15 119.5H73C72.6 110 68 104.4 61.4 102.4C63 99 61.4 95 57.6 93.4C60.6 91 60 86.2 56.4 84.4C59 82 58 77.6 54 76Z"/><path class="k-cut k-line k-soft" style="stroke-width:1.3" d="M31.4 89.4C32.4 91 34.2 91 35 89.6M53 89.6C53.8 91 55.6 91 56.6 89.4M36 96.4C37 98.2 39 98.2 40 96.6M48 96.6C49 98.2 51 98.2 52 96.4"/>' +
    // its blanket
    `<path class="k-edge" d="M26.4 101.4C33 105.4 55 105.4 61.6 101.4L70.6 119.5H17.4Z"/><g class="k-cut"><path class="k-line" style="stroke-width:1.5" d="M25.6 109L28.6 113.4L31.6 110L34.4 114.4M62.4 109L59.4 113.4L56.4 110L53.6 114.4M22 117.2H35.4M52.6 117.2H66"/>${put(44, 113.5, 10)}</g><path class="k-gold" d="${[
      [27, 102.4],
      [33.4, 104.8],
      [40.4, 105.9],
      [47.6, 105.9],
      [54.6, 104.8],
      [61, 102.4],
    ]
      .map(([x, y]) => round(x, y, 1.9))
      .join('')}"/>` +
    // its head: a face with a split lip, and wool that hangs over it
    '<path class="k-edge" d="M44 62C51 62 55.6 65.4 55.6 71.6C55.6 77 53 79.4 52 83.6C51 89 48.6 92 44 92S37 89 36 83.6C35 79.4 32.4 77 32.4 71.6C32.4 65.4 37 62 44 62Z"/>' +
    `<g class="k-cut"><path opacity=".24" d="M44 78.6C49 78.6 51.4 81.2 50.8 84.8C50.2 88.6 48 90.6 44 90.6S37.8 88.6 37.2 84.8C36.6 81.2 39 78.6 44 78.6Z"/>${both('<circle cx="37.2" cy="74" r="3.9"/><path class="k-line" style="stroke-width:1.4" d="M33.9 71.8L31.8 70.8"/>')}<path class="k-line" style="stroke-width:1.8" d="M40.4 81L42.7 82.8M47.6 81L45.3 82.8M44 84V86M39.9 86.2C40.5 88.6 43.2 88.8 44 86.4C44.8 88.8 47.5 88.6 48.1 86.2"/></g><circle cx="38.2" cy="74.5" r="2"/><circle cx="51.8" cy="74.5" r="2"/>` +
    `<path class="k-edge" d="M31.8 71.4C28 70.8 26.8 66 29.6 63.6C27.8 59.8 30.8 56 34.6 56.8C36 53.2 41 52.4 44 55C47 52.4 52 53.2 53.4 56.8C57.2 56 60.2 59.8 58.4 63.6C61.2 66 60 70.8 56.2 71.4C53.6 71.8 51.8 70.4 51.2 68.4C49.4 70.8 45.8 70.8 44 68.4C42.2 70.8 38.6 70.8 36.8 68.4C36.2 70.4 34.4 71.8 31.8 71.4Z"/><path class="k-cut k-line k-soft" style="stroke-width:1.3" d="M32.8 62.6C33.4 64.8 35.8 65.2 37 63.6M41.8 62C42.4 64 45.4 64 46.2 62M51 63.6C52.2 65.2 54.6 64.8 55.2 62.6"/>${hat(13, 44, 58.2, 0.74)}`,
};

// ---------------- the back ----------------
/** A number from -1 to 1 that looks like chance, but is always the same for the same n. */
const chance = (n) => {
  const far = Math.sin(n * 127.1) * 43758.5453;
  return (far - Math.floor(far)) * 2 - 1;
};
/**
 * `n` threads around x, y, from one distance to another, each a little longer or shorter than the next, but
 * the same on opposite sides: a path to draw as a line.
 * petals: how many of them there are, with a little room in between.
 */
const threads = (x, y, n, from, to, petals = 0) =>
  Array.from({ length: n }, (_, i) => {
    // where it is in its petal, from -1 to 1: those in the middle are longer
    const t = petals ? (((i + 0.5) * petals) / n) % 1 : 0.5;
    const side = t * 2 - 1;
    const a = petals
      ? ((Math.floor(((i + 0.5) * petals) / n) + 0.5 + side * 0.43) / petals) * Math.PI * 2
      : (i / n) * Math.PI * 2;
    const far = to * (1 - 0.13 * side ** 2 + 0.05 * chance((i % (n / 2)) + x + y));
    const near = from * (1 + 0.08 * chance((i % (n / 2)) * 3 + x));
    /** A point on it. */
    const at = (r) => `${(x + Math.sin(a) * r).toFixed(1)} ${(y - Math.cos(a) * r).toFixed(1)}`;
    return `M${at(near)}L${at(far)}`;
  }).join('');
/** Threads next to each other that fill a round. */
const filled = (x, y, r, apart = 0.9) => {
  const n = Math.floor((2 * r) / apart);
  return Array.from({ length: n }, (_, i) => {
    const up = apart * (i - (n - 1) / 2);
    const half = Math.sqrt(r * r - up * up);
    return `M${(x - half).toFixed(1)} ${(y + up).toFixed(1)}h${(2 * half).toFixed(1)}`;
  }).join('');
};
/** A path of threads in a colour, this wide. */
const sewn = (d, colour, wide = 0.95) => `<path d="${d}" stroke="${colour}" stroke-width="${wide}"/>`;
// the eyes in the peacock's tail, each [x, y, how big]: as far as the edge of the card
const EYES = [
  [12.6, 12.6, 6.6],
  [28.3, 12.2, 6.6],
  [44, 12, 6.8],
  [59.7, 12.2, 6.6],
  [75.4, 12.6, 6.6],
  [12.2, 28.4, 6.4],
  [75.8, 28.4, 6.4],
  [12.2, 44, 6.2],
  [75.8, 44, 6.2],
  [27.6, 27.8, 6],
  [60.4, 27.8, 6],
  [44, 26.4, 5.4],
  [26.6, 42.6, 5.4],
  [61.4, 42.6, 5.4],
];
/** All of them together: one path for what's the same in each. */
const eyes = (part) => EYES.map((eye) => part(...eye)).join('');
/** The feathers they're on: a line from the bird to each eye, with threads slanting off on both sides. */
const PLUMES = EYES.map(([x, y, r]) => {
  const long = Math.hypot(x - 44, y - 58);
  const [dx, dy] = [(x - 44) / long, (y - 58) / long];
  /** A point on it: this far along, and this far to the side. */
  const at = (far, by) => `${(44 + dx * far - dy * by).toFixed(1)} ${(58 + dy * far + dx * by).toFixed(1)}`;
  const n = Math.floor((long - r - 12) / 1.5);
  return Array.from({ length: Math.max(n, 0) }, (_, i) => {
    const far = 12 + i * 1.5;
    const wide = 1.2 + (2.6 * i) / Math.max(n, 1);
    return `M${at(far + 1.6, wide)}L${at(far, 0)}L${at(far + 1.6, -wide)}`;
  }).join('');
}).join('');
// the bird: its body, neck and head, one outline
const BIRD =
  'M44 58.6C37.6 58.6 34.4 54.6 35 49.2C35.4 45 38 42.6 40 40C41.4 38 41 36.4 41 34.4C41.2 31.4 43 29.8 45.4 29.8C48 29.8 49.6 31.6 49.4 34C49.2 36.4 47.6 37.6 48 40C50 42.6 52.6 45 53 49.2C53.6 54.6 50.4 58.6 44 58.6Z';

export default {
  colours: {
    face: '#201a1b',
    ink: '#fbf3ea',
    red: '#ff6f5e',
    back: '#141011',
    line: '#ffb52e',
    emblem: '#3fd0bf',
    gold: '#ffc04a',
    edge: '#b8443e',
  },
  art: {
    letters,
    // sewn thread by thread
    pip: (suit, place) => (place === 'middle' ? SUITS[suit] : shape(SOFT, suit)),
    // a garland
    ace: () => GARLAND,
    // a bird, a pot of tulips and a llama
    court: (rank, put) => COURTS[rank](put),
    // two peacocks
    back: (c) =>
      back(
        c,
        `<g fill="none" stroke-linecap="round">${twoWay(
          sewn(PLUMES, '#3f8a3a', 0.8) +
            sewn(
              eyes((x, y, r) => threads(x, y, 26, r * 0.62, r)),
              '#d9a72c',
              1.05
            ) +
            sewn(
              eyes((x, y, r) => threads(x + 0.01, y, 13, r * 0.7, r * 0.98)),
              '#8fc044',
              0.8
            ) +
            sewn(
              eyes((x, y, r) => threads(x, y, 18, r * 0.36, r * 0.66)),
              '#24c2b0',
              1.05
            ) +
            sewn(
              eyes((x, y, r) => filled(x, y, r * 0.38)),
              '#9a5cf0',
              1
            ),
          'tail'
        )}${twoWay(
          // its crest and its legs
          `<path d="M44.6 31L41.4 25.6M45 30.4L44 24.4M45.6 30.4L46.8 24.4M46.2 31L49.4 25.8" stroke="#ffb52e" stroke-width=".8"/><path d="${round(41.2, 25.2, 1.1)}${round(43.9, 23.8, 1.1)}${round(46.9, 23.8, 1.1)}${round(49.6, 25.4, 1.1)}" fill="#ff5aa0"/><path d="M41.4 58V62M46.6 58V62" stroke="#ffb52e" stroke-width="1.2"/>` +
            // its wings
            `<path d="M36.6 44C32.6 46 30.8 50.4 31.6 55.2C32 57.6 33 59 34.6 60C36 56.4 37.6 50.4 36.6 44ZM51.4 44C55.4 46 57.2 50.4 56.4 55.2C56 57.6 55 59 53.4 60C52 56.4 50.4 50.4 51.4 44Z" fill="#ff8a2a" stroke="${c.back}" stroke-width="1.2"/><path d="M33.6 49L36.4 50.4M32.9 52L35.8 53.2M33.2 55L35.2 56M54.4 49L51.6 50.4M55.1 52L52.2 53.2M54.8 55L52.8 56" stroke="#ffd06a" stroke-width=".9"/>` +
            `<path d="${BIRD}" fill="#3f6cf0" stroke="${c.back}" stroke-width="1.5" stroke-linejoin="round"/><path d="M35.8 47C38.6 50 49.4 50 52.2 47C54.4 53.4 50.6 58 44 58S33.6 53.4 35.8 47Z" fill="#1fb9a8"/>` +
            '<path d="M39.6 43.4L41.4 45L43.2 43.4M44.8 43.4L46.6 45L48.4 43.4M38 47.4L39.8 49L41.6 47.4M42.2 47.4L44 49L45.8 47.4M46.4 47.4L48.2 49L50 47.4M39.8 51.4L41.6 53L43.4 51.4M44.6 51.4L46.4 53L48.2 51.4M42.2 55L44 56.6L45.8 55" stroke="#ffd06a" stroke-width=".8" stroke-linejoin="round"/><path d="M49 33L54 34.4L49.2 36Z" fill="#ffb52e"/><circle cx="46.2" cy="33.2" r="1.7" fill="#fff6e4"/><circle cx="46.6" cy="33.3" r=".9" fill="#141011"/>',
          'bird'
        )}` +
          // the ribbon between them, with a red flower in the middle
          `<path d="M5 57H83V71H5Z" fill="${c.back}"/><path d="M6 57.7H83M6 70.3H83" stroke="#ffb52e" stroke-width="1.4" stroke-dasharray="2.4 2.2"/><path d="M5 64Q8.9 56.4 12.8 64T20.6 64T28.4 64T36.2 64T44 64T51.8 64T59.6 64T67.4 64T75.2 64T83 64" stroke="#ef3b35" stroke-width="1.4"/>` +
          twoWay(
            `${sewn(threads(27.6, 64, 11, 1.2, 4.6), '#fff3dc', 1.6)}${sewn(threads(12.2, 64, 11, 1.2, 4.6), '#4f8cff', 1.6)}<path d="${round(27.6, 64, 1.4)}${round(12.2, 64, 1.4)}" fill="#ffb52e"/>`,
            'daisies'
          ) +
          `<circle cx="44" cy="64" r="11" fill="${c.back}"/>${sewn(threads(44, 64, 48, 5.6, 10.6, 6), '#ef3b35', 1.05)}${sewn(threads(44, 64, 42, 4.4, 7.2, 6), '#ff8a2a', 0.95)}${sewn(threads(44, 64, 18, 2.7, 4, 6), '#fff3dc', 1)}${sewn(filled(44, 64, 2.1), '#ffc04a')}</g>`
      ),
  },
};
