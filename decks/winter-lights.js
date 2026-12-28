// Winter Lights: a village in the snow, under strings of coloured lights. The court is a
// gingerbread man, a fir tree and a snowman, there's snow on the suits, and a string of
// lights goes around the aces.
import letters from './letters/festive.js';
import { SOFT, back, both, hat, outline, round, slice, stamp, twoWay } from './kit.js';

// ---------------- the suits ----------------
/** Where the snow on a suit ends, at x: it hangs down in drops. */
const drops = (x) => 1.7 * Math.cos(x * 0.92) - 0.5 * Math.cos(x * 0.41);
/** Points with the edge of the snow, around the height `y`, made straight (-1), or bent again (1). */
const bent = (points, y, way) => points.map(([px, py]) => [px, py + way * (y + drops(px))]);
/** The part of a suit above the edge of the snow (-1) or below it (1), with a gap between them: a path. */
function part(points, y, side) {
  const cut = side * 0.6;
  const straight = outline(slice(bent(points, y, -1), Math.min(cut, side * 40), Math.max(cut, side * 40)));
  // the cut needs points on its way, to be bent
  const fine = straight.flatMap((p, i) => {
    const before = straight.at(i - 1);
    const n = p[1] === cut && before[1] === cut ? Math.ceil(Math.abs(p[0] - before[0])) : 1;
    return Array.from({ length: n }, (_, k) => p.map((v, j) => before[j] + ((v - before[j]) * (k + 1)) / n));
  });
  return `M${bent(fine, y, 1)
    .map((p) => p.map((v) => v.toFixed(1)).join(' '))
    .join('L')}Z`;
}
// the suits, with snow on them
const SUITS = SOFT.map((d, suit) => {
  const y = [-4.5, -4.5, -4, -6][suit];
  const points = outline(d);
  return `<path opacity=".74" d="${part(points, y, 1)}"/><path d="${part(points, y, -1)}"/>`;
});

// a light on its string, which is at 0,0
const BULB = 'M-1.3 0L1.3 0L1.3 1.7C3.2 3.2 2.6 6.2 0 8C-2.6 6.2-3.2 3.2-1.3 1.7Z';
/** Every second light of the ring around the aces, beginning with `first`. */
const ring = (first) =>
  Array.from({ length: 7 }, (_, i) => {
    const a = ((i * 2 + first) * Math.PI) / 7;
    return stamp(BULB, Math.sin(a) * 27.3, -Math.cos(a) * 27.3, ((i * 2 + first) * 360) / 14 + 180, 1);
  }).join('');
const RINGS = [ring(0), ring(1)];

// ---------------- the court ----------------
const TREE =
  'M44 53C49 61 54 66.5 60.5 71C58 72.5 55.5 73 53 72.8C57.5 79.5 63.5 85 70 89C67 90.5 64 91 61 90.7C66 98 72 103.5 79 108C70.5 112.5 57 114 44 114S17.5 112.5 9 108C16 103.5 22 98 27 90.7C24 91 21 90.5 18 89C24.5 85 30.5 79.5 35 72.8C32.5 73 30 72.5 27.5 71C34 66.5 39 61 44 53Z';
const LIGHTS = [
  [36, 74.5],
  [44, 77],
  [52, 74.5],
  [25.5, 93.5],
  [62.5, 93.5],
  [18.5, 106],
  [31, 109],
  [57, 109],
  [69.5, 106],
]
  .map(([x, y]) => round(x, y, 1.9))
  .join('');
const SNOW = [
  [12, 58, 1.5],
  [22, 50, 1.2],
  [74, 52, 1.5],
  [66, 62, 1.2],
  [13, 82, 1.3],
  [76, 80, 1.3],
]
  .map(([x, y, r]) => round(x, y, r))
  .join('');

const COURTS = {
  // a gingerbread man
  11: (put) =>
    '<path class="k-edge" d="M44 54C52.5 54 58.5 60 58.5 67.5C58.5 71.5 57 75 54 77.5C60.5 78 66 77.5 70 76.3C75 75 79 78 79 82.5C79 86.5 76 89.3 71.5 89.3H60C59 93.5 60 98 62.5 103L66 109.5C68 113.5 66 118 62 119.3C58.5 120.2 55 118.8 53 115.7L44 103.5L35 115.7C33 118.8 29.5 120.2 26 119.3C22 118 20 113.5 22 109.5L25.5 103C28 98 29 93.5 28 89.3H16.5C12 89.3 9 86.5 9 82.5C9 78 13 75 18 76.3C22 77.5 27.5 78 34 77.5C31 75 29.5 71.5 29.5 67.5C29.5 60 35.5 54 44 54Z"/>' +
    `<g class="k-cut">${both('<circle cx="37.5" cy="66.5" r="2.9"/><path class="k-line" style="stroke-width:1.6" d="M18.5 77.5L21 80.2L18.5 83L21 85.8L18.5 88.5M25 105.5L28.5 105.8L29.5 109L33 109.2L34 112.5"/>')}<path class="k-line" style="stroke-width:1.7" d="M39.5 72Q44 76 48.5 72"/>${put(44, 90, 15)}</g><circle cx="38.4" cy="65.5" r="1"/><circle cx="51.4" cy="65.5" r="1"/>${hat(11, 44, 59.3, 0.92, -4)}`,
  // a fir tree
  12: (put) =>
    `<path class="k-soft" d="${SNOW}"/><path d="M39 111H49V119.5H39Z"/><path class="k-edge" d="${TREE}"/>` +
    `<g class="k-cut"><path class="k-line" style="stroke-width:1.2" d="M33.5 73Q44 80.5 54.5 73M23.5 92Q26 95.5 30.5 97M64.5 92Q62 95.5 57.5 97M15 103.5Q22 110 36 111M73 103.5Q66 110 52 111"/>${both('<path class="k-line" style="stroke-width:2.2" d="M31 87.5Q35.5 92 40 87.5"/><path class="k-line" style="stroke-width:1.4" d="M31.3 88L29 89.8M33.5 89.8L32.3 92.2"/>')}<path class="k-line" style="stroke-width:1.8" d="M41 93.5Q44 96 47 93.5"/>${put(44, 104, 13)}</g>` +
    `<g class="k-gold"><path fill="currentColor" d="${LIGHTS}"/></g>${hat(12, 44, 60, 0.96)}`,
  // a snowman
  13: (put) =>
    `<path class="k-soft" d="${SNOW}M8 119.5C12 115.5 20 114 27 114H61C68 114 76 115.5 80 119.5Z"/>${both('<path class="k-line" style="stroke-width:2.2" d="M26 95L10.5 84M15.5 87.5L14 80.5M12.5 85.5L7 87"/>')}` +
    '<circle class="k-edge" cx="44" cy="100" r="19.5"/><circle class="k-edge" cx="44" cy="71" r="14"/>' +
    `<g class="k-cut"><circle cx="38" cy="68" r="2.2"/><circle cx="50" cy="68" r="2.2"/><path d="M44 77.7C41.5 75.2 35.5 75.5 32 79.5C36 82.3 41.5 82 44 80C46.5 82 52 82.3 56 79.5C52.5 75.5 46.5 75.2 44 77.7Z"/><path d="M29.5 83C38 88.5 50 88.5 58.5 83L61 88C58 90.5 54.5 91.8 51 92.5L53 106.5H45.5L44 93C37.5 93 31.5 91.5 27 88Z"/></g><path class="k-soft" d="M33 85L31.5 89.9L35.5 91.3L36.8 86.2ZM42 87L42 92.8L46.3 92.8L46 87ZM51.5 86.3L53.5 91.3L57 89.7L55 84.7ZM46 96.5L46.5 100.3L52 100.3L51.5 96.5Z"/>` +
    `<g class="k-cut">${put(35.5, 104, 13)}</g><g class="k-gold"><path fill="currentColor" d="M43 70.5C44.5 69.7 46.3 71 46 72.7C45.7 74 44.5 74.5 43.5 74.3L31.5 73.8Z"/></g>${hat(13, 44, 60.5, 0.86)}`,
};

// ---------------- the back ----------------
const COLOURS = ['#ff5f66', '#ffd05e', '#4fd694', '#64b8ff'];
// the lights along the edge
const STRING = COLOURS.map((colour, n) => {
  const some = Array.from({ length: 9 }, (_, i) =>
    i % 4 === n ? stamp(BULB, 9.6 + i * 8.6, i % 2 ? 7 : 6.2, 0, 0.92) : ''
  );
  const glow = Array.from({ length: 9 }, (_, i) => (i % 4 === n ? round(9.6 + i * 8.6, 10.5, 4.3) : ''));
  return `<path fill="${colour}" opacity=".22" d="${glow.join('')}"/><path fill="${colour}" d="${some.join('')}"/>`;
}).join('');
/** A fir tree with snow on it, its foot at x, y and `size` times as big. */
const fir = (x, y, size) =>
  `<g transform="translate(${x} ${y}) scale(${size})"><path fill="#3a2f35" d="M-1.2-3H1.2V0H-1.2Z"/><path fill="#1f5a55" d="M0-22L5-14.5H3L7-8.5H4.5L9-2.5H-9L-4.5-8.5H-7L-3-14.5H-5Z"/><path fill="#e6f0ff" d="M0-22L3-17.5L1.5-18L0-16.5L-1.5-18L-3-17.5ZM-3-14.5L3-14.5L5.2-11.2L2.5-12.5L0-10.7L-2.5-12.5L-5.2-11.2ZM-4.5-8.5L4.5-8.5L7-5.2L3.5-6.5L0-4.5L-3.5-6.5L-7-5.2Z"/></g>`;
/** A house with snow on its roof: its left foot, how wide and how high its walls are, its colour, and its windows. */
const house = (x, y, w, h, colour, panes) =>
  `<path fill="${colour}" d="M${x} ${y}V${y - h}L${x + w / 2} ${y - h - w * 0.42}L${x + w} ${y - h}V${y}Z"/><path fill="none" stroke="#e6f0ff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M${x - 1} ${y - h + 0.6}L${x + w / 2} ${y - h - w * 0.42}L${x + w + 1} ${y - h + 0.6}"/><path fill="#ffd676" d="${panes.map(([px, py, pw, ph]) => `M${x + px} ${y - py}h${pw}v${ph}h${-pw}z`).join('')}"/>`;
// the snow that's falling
const FALLING = [
  [10, 20, 0.8],
  [19, 27, 0.6],
  [27, 19, 0.9],
  [34, 28, 0.6],
  [39, 20.5, 0.6],
  [57, 19, 0.8],
  [62, 29, 0.6],
  [70, 21, 0.9],
  [78, 28, 0.7],
  [54, 27, 0.6],
  [10, 33, 0.6],
]
  .map(([x, y, r]) => round(x, y, r))
  .join('');
// one arm of a snowflake
const ARM = 'M0 0V-8.6M0-3.2L-2.2-5.2M0-3.2L2.2-5.2M0-5.9L-1.9-7.6M0-5.9L1.9-7.6';
const FLAKE = [0, 60, 120, 180, 240, 300]
  .map((deg) => `<path transform="rotate(${deg})" d="${ARM}"/>`)
  .join('');

export default {
  colours: {
    face: '#182a4d',
    ink: '#f2f7ff',
    red: '#ff8b90',
    back: '#13213d',
    line: '#8fd0ff',
    emblem: '#ffcf5a',
    gold: '#ffcf5a',
    edge: '#6b93cf',
  },
  art: {
    letters,
    // with snow on them
    pip: (suit) => `<g class="pip">${SUITS[suit]}</g>`,
    // a string of lights
    ace: () =>
      `<path opacity=".8" d="${RINGS[0]}"/><path opacity=".4" d="${RINGS[1]}"/><circle class="k-line" opacity=".55" style="stroke-width:1" r="27"/>`,
    // a gingerbread man, a fir tree and a snowman
    court: (rank, put) => COURTS[rank](put),
    // the village
    back: (c) =>
      back(
        c,
        twoWay(
          `<rect x="3" y="3" width="82" height="61" fill="url(#night)"/><path fill="#f2f7ff" d="${FALLING}"/><path fill="#3a5890" d="M3 47L16 36L27 44L41 33L56 45L68 37L85 48V60H3Z"/><path fill="#c9d9f7" d="M16 36L20 39L17 39.5L14.5 38.5L12 39.5ZM41 33L46 37L42.5 37L40 36L36 37ZM68 37L72.5 39.5L69 40L66.5 39L64.5 39.5Z"/>` +
            '<path fill="#a9c0ea" d="M3 53C18 49 34 50.5 48 52C62 53.5 74 51 85 49V64H3Z"/>' +
            house(11, 55, 13, 9, '#8d4452', [
              [2, 7, 3, 3],
              [8, 7, 3, 3],
            ]) +
            house(35.5, 54, 9, 12, '#a87a45', [[3, 9, 3, 6]]) +
            '<path fill="#a87a45" d="M44 54V32H50.5V54Z"/><path fill="#dce9ff" d="M43.3 32.5L47.25 22L51.2 32.5Z"/><circle cx="47.25" cy="36.5" r="1.9" fill="#ffe9b0"/><path d="M47.25 36.5V35.2M47.25 36.5L48.2 37" stroke="#4a3a30" stroke-width=".5"/>' +
            house(58, 55, 14, 8, '#2f6a78', [
              [2, 6.5, 3, 3],
              [9, 6.5, 3, 3],
            ]) +
            fir(30, 56, 0.86) +
            fir(54.5, 57, 0.68) +
            fir(78, 57.5, 1) +
            fir(8, 58, 0.74) +
            '<path fill="#e6f0ff" d="M3 57C20 53.5 32 57 45 57.5C60 58 72 55 85 56V64H3Z"/>' +
            `<path fill="#13213d" d="M3 3H85V5H3Z"/><path fill="none" stroke="#5f80b8" stroke-width=".8" d="M3 5.2Q9.6 7.5 18.2 6.5T35.4 6.5T52.6 6.5T69.8 6.5T87 5.5"/>${STRING}`,
          'village'
        ) +
          '<path fill="#7fa9e8" d="M3 60.3C18 58.5 70 58.5 85 60.3V67.7C70 69.5 18 69.5 3 67.7Z"/><path stroke="#dcebff" stroke-width=".8" stroke-linecap="round" d="M10 62.5H22M66 65.5H78M14 65.5H19M69 62.5H74"/>' +
          `<g transform="translate(44 64)"><circle r="12" fill="#13213d" stroke="#e6f0ff" stroke-width="1.5"/><g fill="none" stroke="#f2f7ff" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">${FLAKE}</g></g>`,
        {
          defs: '<linearGradient id="night" gradientUnits="userSpaceOnUse" x1="0" y1="10" x2="0" y2="56"><stop stop-color="#13213d"/><stop offset="1" stop-color="#3f63a8"/></linearGradient>',
        }
      ),
  },
};
