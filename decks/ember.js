// Ember: a fire on two logs, in a bed of glowing coals. The court is a box of matches, a
// flame and a stove, a fire burns in the suits, and coals lie around the aces.
import letters from './letters/hewn.js';
import { SOFT, back, both, hat, round, shape, stamp, twoWay } from './kit.js';

// ---------------- the suits and the aces ----------------
const FIRE =
  'M0-9.5C1.5-6 6.5-3.5 6.5 2C6.5 6.5 3.5 9 0 9C-3.5 9-6.5 6.5-6.5 2C-6.5-.5-4.8-2-4-4.5C-2.8-3.5-2.2-2.5-2-1.5C-.5-3.5-.8-7 0-9.5Z';
// where it burns in each, and how big
const FIRES = [
  [0, 1.5, 0.86],
  [0, 0.5, 1.05],
  [0, 0, 1],
  [0, 1.5, 0.86],
];
// the suits, with a fire burning in them
const SUITS = SOFT.map((d, suit) => {
  const [x, y, size] = FIRES[suit];
  return `<path class="pip" d="${d}"/><path class="k-cut" opacity=".5" d="${stamp(FIRE, x, y, 0, size)}"/><path d="${stamp(FIRE, x, y + 3.7 * size, 0, size * 0.54)}"/>`;
});
/** A number between -1 and 1 that looks like chance, and is the same every time. */
const chance = (n) => ((((Math.sin(n * 127.1) * 43758.5) % 1) + 1) % 1) * 2 - 1;
// a ring of coals: how strong, and their shapes
const RING = [0.85, 0.52, 0.28].map((much, k) => [
  much,
  Array.from({ length: 15 }, (_, i) => i)
    .filter((i) => (i * 2 + (i > 7 ? 1 : 0)) % 3 === k)
    .map((i) => {
      /** A corner of the coal: how far round, and how far out. */
      const at = (turn, far, n) => {
        const a = ((i + turn) * Math.PI * 2) / 15;
        const r = far + chance(i * 9 + n) * 0.9;
        return `${(Math.sin(a) * r).toFixed(1)} ${(-Math.cos(a) * r).toFixed(1)}`;
      };
      return `M${at(-0.44, 28, 1)}L${at(-0.46 + chance(i) * 0.06, 32, 2)}L${at(-0.3, 35, 3)}L${at(0.08, 35.3, 4)}L${at(0.42, 34, 5)}L${at(0.44, 30, 6)}L${at(0.26, 27.5, 7)}L${at(-0.12, 27, 8)}Z`;
    })
    .join(''),
]);

// ---------------- the court ----------------
const COURTS = {
  // a box of matches, one of them lit
  11: (put) =>
    `${[
      [24, -13, 46],
      [31, -6, 47],
      [38, 0, 43.5],
      [52, 5, 46],
      [59, 9, 48.5],
      [65.5, 15, 54],
    ]
      .map(
        ([x, lean, y], i) =>
          `<g transform="rotate(${lean} ${x} 80)"><path class="k-line" style="stroke-width:2.7" d="M${x} ${y + 4}V80"/>${i ? '' : `<g class="k-gold"><path d="${stamp(FIRE, x, y + 1.5, 0, 1.05)}"/></g>`}<ellipse class="k-edge" style="stroke-width:1.5" cx="${x}" cy="${y + (i ? 0 : 5)}" rx="${i ? 3.6 : 3.1}" ry="${i ? 4.6 : 3.9}"/></g>`
      )
      .join('')}` +
    '<path class="k-edge" d="M14 72.5H74V82H14Z"/><path class="k-edge" d="M11 78.5H77V119.5H11Z"/><g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.3" d="M18 75.7H70M15.5 82.5H72.5V108H15.5Z"/><path class="k-line" style="stroke-width:1.3" d="M11 111.5H77"/><path class="k-line k-soft" style="stroke-width:.9" d="M13 118L17 113M18 118L22 113M23 118L27 113M28 118L32 113M33 118L37 113M38 118L42 113M43 118L47 113M48 118L52 113M53 118L57 113M58 118L62 113M63 118L67 113M68 118L72 113M73 118L76 114"/>' +
    `<circle cx="33.5" cy="90" r="3.9"/><circle cx="54.5" cy="90" r="3.9"/><path class="k-line" style="stroke-width:1.9" d="M39.5 94.5Q44 98.3 48.5 94.5"/>${put(44, 103.2, 9.5)}</g><circle cx="34.6" cy="88.9" r="1.4"/><circle cx="55.6" cy="88.9" r="1.4"/>${hat(11, 45, 74, 1.02, -2)}`,
  // a flame
  12: (put) =>
    '<path class="k-edge" d="M44 119.5C23 119.5 11 109 11 94C11 82 18.5 76 20 65C24.5 68 27 71.5 28 76C31 69 28.5 60 33 52C35 47.5 38 43 41.5 38.5C42 45 45 49 49 53C50.5 50.5 51 47 50.5 44C56 49 59.5 57 59.5 66C62 64 63.5 61 64 57.5C70 67 77 80 77 94C77 109 65 119.5 44 119.5Z"/>' +
    `<g class="k-cut"><path opacity=".24" d="M44 116.5C32 116.5 24.5 110.5 24.5 102.5C24.5 95.5 29 92.5 30.5 86C34 88.5 36.5 92 37.5 96C40 92 40 87 44 82C48 87 48 92 50.5 96C51.5 92 54 88.5 57.5 86C59 92.5 63.5 95.5 63.5 102.5C63.5 110.5 56 116.5 44 116.5Z"/><path class="k-line k-soft" style="stroke-width:1.5" d="M35.5 63C37 57.5 38 54 40.5 50M52 62C53.5 60 54 57.5 54 55"/>` +
    `<path class="k-line" style="stroke-width:2.1" d="M31 81Q35 85.2 38.7 81M49.3 81Q53 85.2 57 81"/><path class="k-line" style="stroke-width:1.3" d="M31.2 81.5L29.3 83.2M33.3 83.4L32.4 85.6M56.8 81.5L58.7 83.2M54.7 83.4L55.6 85.6"/><path class="k-line" style="stroke-width:1.7" d="M41 89.5Q44 92 47 89.5"/>${put(44, 105, 15)}</g>${hat(12, 44, 73, 1)}`,
  // a stove
  13: (put) =>
    '<path class="k-edge" d="M56 66V51C56 44 60 40.5 66.5 40.5H81V50H69.5C67 50 66 51 66 53.5V66Z"/><path class="k-cut k-line" style="stroke-width:1.3" d="M75.5 41V49.5M56.5 57.5H65.5"/><path class="k-edge" d="M23 108L17.5 119.5H27L31 108ZM65 108L70.5 119.5H61L57 108Z"/><path class="k-edge" d="M22 67H66C74.5 75 75.5 97 67.5 108H20.5C12.5 97 13.5 75 22 67Z"/>' +
    `<path class="k-edge" d="M19 62H69C71.5 62 71.5 68.5 69 68.5H19C16.5 68.5 16.5 62 19 62ZM19 106.5H69C71.5 106.5 71.5 113 69 113H19C16.5 113 16.5 106.5 19 106.5Z"/><g class="k-cut"><circle cx="34.5" cy="76" r="4.2"/><circle cx="53.5" cy="76" r="4.2"/><path d="M44 83.8C41 80.1 33.5 80.4 28.5 86.1C34 89.8 41 89.3 44 86.6C47 89.3 54 89.8 59.5 86.1C54.5 80.4 47 80.1 44 83.8Z"/><path d="M26.5 104.3V97.5C26.5 93 29 90.5 33.5 90.5H54.5C59 90.5 61.5 93 61.5 97.5V104.3Z"/><path class="k-line k-soft" style="stroke-width:1.3" d="M19.5 82C18.3 89 19 96.5 22 102.5M68.5 82C69.7 89 69 96.5 66 102.5"/></g><circle cx="35.4" cy="76.5" r="2.1"/><circle cx="52.6" cy="76.5" r="2.1"/>` +
    `<g class="k-gold"><path d="${stamp(FIRE, 32.3, 98.8, 0, 0.55)}${stamp(FIRE, 55.7, 98.8, 0, 0.55)}"/></g>${put(44, 97.4, 11)}${hat(13, 38, 63.5, 1, -2)}`,
};

// ---------------- the back ----------------
const HEAT = ['#ff9a42', '#f0671f', '#b8431a', '#6b2e1c', '#40261e', '#2e1d18'];
// half the bed of coals: hot in the middle, and burnt out along the edge
const COALS = Array.from({ length: 6 }, (_, row) =>
  Array.from({ length: 8 }, (_, col) => {
    const n = row * 8 + col;
    /** A corner between coals: every one of them shares it, so that they fit. */
    const corner = (c, r) => [
      0.5 + (c + (r % 2 ? 0.42 : 0)) * 11.6 + chance(c * 7 + r * 31) * 2.1,
      r === 6 ? 64 : 2 + r * 10.3 + chance(c * 13 + r * 17 + 5) * 1.9,
    ];
    const corners = [corner(col, row), corner(col + 1, row), corner(col + 1, row + 1), corner(col, row + 1)];
    const [mx, my] = [0, 1].map((k) => corners.reduce((sum, p) => sum + p[k], 0) / 4);
    // a bit smaller than its place, and with its corners knocked off
    const points = corners
      .flatMap(([x, y], i) => {
        const [ax, ay] = corners.at(i - 1);
        const [bx, by] = corners[(i + 1) % 4];
        return [
          [x + (ax - x) * 0.24, y + (ay - y) * 0.24],
          [x + (bx - x) * 0.22, y + (by - y) * 0.22],
        ];
      })
      .map(([x, y]) => [mx + (x - mx) * 0.93, my + (y - my) * 0.9]);
    const heat = Math.hypot((mx - 44) * 1.25, my - 64) / 14.5 + chance(n + 3) * 1.15;
    /** Some points as a closed path. */
    const d = (list) => `M${list.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}Z`;
    return `<path d="${d(points)}" fill="${HEAT[Math.max(0, Math.min(5, Math.round(heat)))]}"/><path d="${d([points[7], points[0], points[1], points[2], [mx, my]])}" fill="#fff" opacity=".09"/>`;
  }).join('')
).join('');
/** A log around the middle, turned by `deg`. */
const log = (deg) =>
  `<g transform="translate(44 64) rotate(${deg})"><rect x="-17" y="-3.7" width="34" height="7.4" rx="1.5" fill="#6b4226" stroke="#1a1210" stroke-width="1"/><path d="M-11-1.2H-2M3 1.2H12M-8 1.5H-4M4-1.5H8" stroke="#4a2c18" stroke-width="1" stroke-linecap="round"/><ellipse cx="-17" rx="2.2" ry="3.7" fill="#d9a066" stroke="#1a1210" stroke-width=".9"/><ellipse cx="17" rx="2.2" ry="3.7" fill="#d9a066" stroke="#1a1210" stroke-width=".9"/></g>`;

export default {
  colours: {
    face: '#241814',
    ink: '#fbefe9',
    red: '#ff8558',
    back: '#1a1210',
    line: '#ff7a45',
    emblem: '#ffd166',
    gold: '#ffd166',
    edge: '#b06c48',
  },
  art: {
    letters,
    // with a fire in them
    pip: (suit, place) => (place === 'court' ? shape(SOFT, suit) : SUITS[suit]),
    // coals
    ace: () => RING.map(([much, d]) => `<path opacity="${much}" d="${d}"/>`).join(''),
    // matches, a flame and a stove
    court: (rank, put) => COURTS[rank](put),
    // the fire in its bed
    back: (c) =>
      back(
        c,
        '<rect x="3" y="3" width="82" height="122" fill="url(#glow)"/>' +
          twoWay(COALS, 'coals') +
          '<circle cx="44" cy="64" r="26" fill="#1a1210" stroke="#ff7a45" stroke-width="1.3"/>' +
          twoWay(
            `<path d="${stamp(FIRE, 44, 52.5, 0, 1.45)}${stamp(FIRE, 33.5, 57, -14, 0.85)}${stamp(FIRE, 54.5, 57, 14, 0.85)}" fill="#e8451c"/><path d="${stamp(FIRE, 44, 54.5, 0, 1.08)}${stamp(FIRE, 34, 58.5, -10, 0.56)}${stamp(FIRE, 54, 58.5, 10, 0.56)}" fill="#ff8a2e"/><path d="${stamp(FIRE, 44, 57, 0, 0.7)}" fill="#ffd166"/><path d="${round(30, 48.5, 0.8)}${round(57, 46.5, 0.9)}${round(50.5, 42.5, 0.7)}${round(37, 44, 0.6)}" fill="#ffd166"/>`,
            'flames'
          ) +
          log(-14) +
          log(14),
        {
          defs: '<radialGradient id="glow" gradientUnits="userSpaceOnUse" cx="44" cy="64" r="70"><stop stop-color="#ffd166"/><stop offset=".55" stop-color="#ff8a2e"/><stop offset="1" stop-color="#d9481a"/></radialGradient>',
        }
      ),
  },
};
