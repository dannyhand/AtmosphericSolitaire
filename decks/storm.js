// Storm: lightning over the farm, with dark clouds above the wheat. The court is an umbrella,
// a farm windmill and a tornado, the suits stand in the rain, and gusts of wind go around the aces.
import letters from './letters/warning.js';
import { SOFT, around, back, both, hat, outline, ribbon, shape, twoWay, within } from './kit.js';

// ---------------- the suits and the aces ----------------
/** Some of the drops of a shower, as slanting lines: `n` in a row, in rows `step` apart, over x and y from -15 to 15. */
const shower = (n, step, long) =>
  Array.from({ length: Math.ceil(30 / step) + 1 }, (_, row) =>
    Array.from({ length: n }, (_, i) => {
      const x = -14 + ((i + (row % 2) / 2) * 30) / n;
      const y = -15 + row * step + ((i * 7) % 5) * 0.7;
      return Array.from({ length: 7 }, (_, k) => [x - (k / 6) * long * 0.28, y + (k / 6) * long]);
    })
  ).flat();
const SUITS = SOFT.map(
  (d) =>
    `<path class="pip" d="${d}"/><path class="k-cut k-line" opacity=".34" style="stroke-width:1.15" d="${within(outline(d), shower(6, 5.5, 4.2))}"/>`
);
// a gust: thin, thick and thin again, further and further out
const gust = (deg, near, far, thick) =>
  ribbon(
    Array.from({ length: 7 }, (_, i) => {
      const a = ((deg * i) / 6 / 180) * Math.PI;
      const r = near + ((far - near) * i) / 6;
      return [Math.sin(a) * r, -Math.cos(a) * r, 0.15 + thick * Math.sin((i / 6) * Math.PI) ** 0.8];
    })
  );
const WIND = `<path d="${gust(62, 25.5, 33, 1.05)}"/><path opacity=".55" transform="rotate(26)" d="${gust(38, 30, 36, 0.75)}"/>`;

// ---------------- the court ----------------
// the tornado, from the bottom up: each turn's middle, top, half its width and its height
const TURNS = [
  [48, 112, 5.5, 7.5],
  [43.5, 106.5, 10, 9],
  [47.5, 100.5, 15, 11],
  [42.5, 92.5, 21.5, 14.5],
  [46, 80.5, 28.5, 19.5],
  [44, 62, 36, 25],
].map(([x, y, w, h]) => [
  `M${x - w} ${y}C${x - w} ${y - w * 0.18} ${x + w} ${y - w * 0.18} ${x + w} ${y}C${x + w} ${y + h * 0.55} ${x + w * 0.6} ${y + h} ${x} ${y + h}S${x - w} ${y + h * 0.55} ${x - w} ${y}Z`,
  `M${x - w * 0.86} ${y + h * 0.34}C${x - w * 0.55} ${y + h * 0.66} ${x - w * 0.2} ${y + h * 0.72} ${x - w * 0.05} ${y + h * 0.73}M${x + w * 0.9} ${y + h * 0.28}C${x + w * 0.72} ${y + h * 0.52} ${x + w * 0.56} ${y + h * 0.62} ${x + w * 0.4} ${y + h * 0.68}`,
]);
const COURTS = {
  // an umbrella
  11: (put) =>
    '<path class="k-line k-soft" style="stroke-width:1.5" d="M13.5 102L11 110.5M24.5 98.5L22 106.5M31.5 108L29 116.5M20 113L18.5 118M66 98.5L63.5 106.5M77 102L74.5 110.5M70 111.5L68 118"/><path class="k-line" style="stroke-width:3.6" d="M44 86V110.5C44 119 57.5 119 57.5 110"/>' +
    '<path class="k-edge" d="M5.5 93.5C5.5 71 23 57 44 57S82.5 71 82.5 93.5Q70.5 84.5 58.5 93Q44 84 29.5 93Q17.5 84.5 5.5 93.5Z"/><g class="k-cut"><path class="k-line" style="stroke-width:1.3" d="M44 57C52 63 58 77 58.5 93M44 57C36 63 30 77 29.5 93"/>' +
    `<circle cx="38.3" cy="75" r="3.3"/><circle cx="49.7" cy="75" r="3.3"/><path class="k-line" style="stroke-width:1.8" d="M39.5 81.8Q44 85.5 48.5 81.8"/><g transform="rotate(-10 19 80)">${put(19, 80, 12)}</g><g transform="rotate(10 69 80)">${put(69, 80, 12)}</g></g><circle cx="39.3" cy="74" r="1.2"/><circle cx="50.7" cy="74" r="1.2"/>${hat(11, 43.5, 61, 0.98, -3)}`,
  // a windmill
  12: (put) =>
    '<g transform="translate(-5 0)"><path class="k-line" style="stroke-width:2.5" d="M35.5 88L25 118.3M42.5 88L53 118.3"/><path class="k-line" style="stroke-width:1.5" d="M32.2 98H45.8M29.4 106H48.6M32.2 98L48.6 106M45.8 98L29.4 106M29.4 106L52 116M48.6 106L26 116"/><path class="k-line k-soft" style="stroke-width:1.7" d="M13 119Q11.5 111.5 14 106M17.5 119Q18 113 15.5 109M62 119Q61.5 112 64 107M66.5 119Q67 114 65 110.5M72 119Q71 110.5 73.5 105M76.5 119Q77.5 113 75.5 109"/>' +
    `<path class="k-line" style="stroke-width:2.6" d="M39 75.5H66"/><path class="k-edge" d="M63 75.5L69.5 65H86L82.5 75.5L86 86H69.5Z"/><g class="k-cut">${put(74, 75.5, 13)}<circle cx="39" cy="75.5" r="21.5"/></g>` +
    `<g transform="translate(39 75.5)">${around(16, '<path d="M-1.5-11.5H1.5L2.9-20H-2.9Z"/>')}<circle class="k-line" style="stroke-width:1" r="17"/><circle class="k-edge" r="12.3"/></g>` +
    `<g class="k-cut">${`<path class="k-line" style="stroke-width:1.9" d="M31 75Q34.2 78.6 37 75M41 75Q43.8 78.6 47 75"/><path class="k-line" style="stroke-width:1.2" d="M31.2 75.5L29.6 77M33 77L32.2 78.9M46.8 75.5L48.4 77M45 77L45.8 78.9"/><path class="k-line" style="stroke-width:1.5" d="M36.3 81.5Q39 83.7 41.7 81.5"/>`}</g>${hat(12, 39, 60, 0.88)}</g>`,
  // a tornado
  13: (put) =>
    '<path class="k-line k-soft" style="stroke-width:1.6" d="M22 118.5H36M58 118.5H74M10 115H17M66 114.5H70"/><g class="k-soft"><path transform="rotate(16 72 101)" d="M64 101L72 94.5L80 101H78V109H66V101ZM69.5 103V106.5H74.5V103Z"/><path transform="rotate(-24 14 97)" d="M6 95H22V97.6H6ZM9 92H11.5V101H9ZM16.5 92H19V101H16.5Z"/><path d="M18 108.5C21 106 24 107 25 109.5C22 111.5 19.5 111 18 108.5Z"/></g>' +
    `${TURNS.map(([turn, line]) => `<path class="k-edge" d="${turn}"/><path class="k-cut k-line" opacity=".4" style="stroke-width:1.5" d="${line}"/>`).join('')}` +
    `<g class="k-cut"><path opacity=".3" d="M44 57.5C62 57.5 77 59.5 77 62S62 66.5 44 66.5S11 64.5 11 62S26 57.5 44 57.5Z"/><circle cx="34" cy="74" r="4.6"/><circle cx="54" cy="74" r="4.6"/><path class="k-line" style="stroke-width:2" d="M27.5 67.8L38.5 70.8M60.5 67.8L49.5 70.8"/><path class="k-line" style="stroke-width:1.9" d="M37.5 82.5Q44 78.8 50.5 82.5"/>${put(46, 94.3, 10)}</g><circle cx="35" cy="75" r="2.3"/><circle cx="53" cy="75" r="2.3"/>${hat(13, 44, 63, 1.12)}`,
};

// ---------------- the back ----------------
/** A row of cloud: all there is above a line of round bumps, each this wide, from the right to the left. */
const cloud = (y, bumps) =>
  `M3 3H85V${y}${bumps.map((w) => `a${w * 0.56} ${w * 0.5} 0 0 1${-w} 0`).join('')}H3Z`;
const FLASH = 'M63 28L58.5 38.5L62.5 38L58.5 47L62 46.5L57.5 58L65.5 44.5L61.8 45L66.5 36L62.3 36.5L66.5 28Z';

export default {
  colours: {
    face: '#282f3c',
    ink: '#f0f3f7',
    red: '#ff9188',
    back: '#353d4b',
    line: '#6cc0ff',
    emblem: '#ffd84d',
    gold: '#ffd84d',
    edge: '#8294b0',
  },
  art: {
    letters,
    // in the rain
    pip: (suit, place) => (place === 'court' ? shape(SOFT, suit) : SUITS[suit]),
    // gusts of wind
    ace: () => `<g class="k-soft">${around(8, WIND)}</g>`,
    // an umbrella, a windmill and a tornado
    court: (rank, put) => COURTS[rank](put),
    // lightning over the farm
    back: (c) =>
      back(
        c,
        twoWay(
          '<rect x="3" y="3" width="82" height="61.2" fill="url(#sky)"/>' +
            `<path d="${cloud(28, [14, 19, 12, 21, 16])}" fill="#5d6a80"/><path d="${cloud(21, [20, 13, 18, 15, 16])}" fill="#46526a"/><path d="${cloud(12, [12, 17, 13, 19, 12, 9])}" fill="#333c50"/><path d="${cloud(12, [12, 17, 13, 19, 12, 9]).replace(/^.*?V/, 'M85 ').replace(/a/, 'a').replace(/H3Z$/, '')}" fill="none" stroke="#6cc0ff" stroke-width="1"/>` +
            `<path d="${FLASH}" fill="none" stroke="#6cc0ff" stroke-width="3.5" stroke-linejoin="round" opacity=".35"/><path d="${FLASH}" fill="#fff6c4"/><path d="M61.5 46.5L69 51.5L68 54.5M60 39L52 43.5L51.5 47" fill="none" stroke="#fff6c4" stroke-width=".8" stroke-linejoin="round" opacity=".8"/>` +
            '<path d="M14 26L12 33M25 30L23 37M34 27L32 34M9 40L7 47M31 41L29 48M42 34L40 41M75 30L73 37M81 39L79 46M50 28L48 35" stroke="#cfe4ff" stroke-width=".8" stroke-linecap="round" opacity=".6"/>',
          'weather'
        ) +
          twoWay(
            '<path d="M3 58C20 56.5 60 56.5 85 58V64.3H3Z" fill="#6f6530"/><path d="M71 58V50.5L76.5 45.5L82 50.5V58Z" fill="#1d232e"/><path d="M73.3 52H76V55H73.3ZM77.8 52H80.5V55H77.8Z" fill="#ffd84d"/><path d="M17.5 38L13 58.5M18.5 38L23 58.5M16.5 44.5H19.5M15.3 50H20.7M16.5 44.5L20.7 50M19.5 44.5L15.3 50L22 56.5M20.7 50L14 56.5" stroke="#1d232e" stroke-width="1.1" fill="none"/>' +
              `<path d="M18 38H27L30.5 35V41L27 38" fill="#e4574c" stroke="#1d232e" stroke-width=".8" stroke-linejoin="round"/><g transform="translate(18 38)" fill="#b9c6d8">${around(12, '<path d="M-.7-1.8H.7L1.5-7.2H-1.5Z"/>')}<circle r="1.7" fill="#1d232e"/></g>`,
            'farm'
          ) +
          twoWay(
            `<g stroke="#e3c05c" stroke-width="1" stroke-linecap="round">${Array.from({ length: 26 }, (_, i) => `<path d="M${(4 + i * 3.2).toFixed(1)} 64.5Q${(4.3 + i * 3.2).toFixed(1)} 61.5 ${(5.5 + i * 3.2).toFixed(1)} ${(59.5 + (i % 3) * 0.8).toFixed(1)}" fill="none" opacity="${i % 2 ? 0.95 : 0.6}"/>`).join('')}</g>`,
            'wheat'
          ) +
          '<circle cx="44" cy="64" r="14" fill="#282f3c" stroke="#ffd84d" stroke-width="1.7"/><circle cx="44" cy="64" r="11.5" fill="none" stroke="#6cc0ff" stroke-width=".7"/><path d="M48 53.5L37.5 65.8H43.3L40 74.5L50.5 62.2H44.7Z" fill="#ffd84d"/>',
        {
          defs: '<linearGradient id="sky" gradientUnits="userSpaceOnUse" x1="0" y1="20" x2="0" y2="59"><stop stop-color="#46546a"/><stop offset=".6" stop-color="#7f8f9b"/><stop offset="1" stop-color="#d8cc93"/></linearGradient>',
        }
      ),
  },
};
