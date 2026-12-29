// Noir: a detective in the spotlight, a hound, twice, in front of a city in the rain, between two
// blinds. The court is a press camera, a telephone and the detective, light falls through a
// blind on the suits, and the aces lie under a magnifying glass.
import letters from './letters/typed.js';
import { SOFT, around, back, both, hat, outline, shape, slice, twoWay } from './kit.js';

// ---------------- the suits and the aces ----------------
const SLANT = 18; // how far the light leans, in degrees
/** Points turned around 0,0. */
const turned = (points, deg) => {
  const [s, c] = [Math.sin((deg * Math.PI) / 180), Math.cos((deg * Math.PI) / 180)];
  return points.map(([x, y]) => [x * c - y * s, x * s + y * c]);
};
// what the light falls on, bar by bar
const SUITS = SOFT.map((d) => {
  const points = turned(outline(d), SLANT);
  const bars = Array.from({ length: 8 }, (_, i) => slice(points, -17.8 + i * 4.7, -14.4 + i * 4.7));
  return `<path class="pip" opacity=".48" d="${d}"/><path transform="rotate(${-SLANT})" d="${bars.join('')}"/>`;
});

// ---------------- the court ----------------
const COURTS = {
  // a press camera
  11: (put) =>
    '<g class="k-line k-soft" style="stroke-width:1.5"><path d="M17.5 42.5V38.5M8 47L5 44M27 47L30 44M8 67L5.5 69.5"/></g><path class="k-edge" d="M15 63H20V76H15Z"/><circle class="k-edge" cx="17.5" cy="56.5" r="10"/><path class="k-edge" d="M61 66H71V74H61ZM32 73L35.5 61.5H52.5L56 73Z"/><path class="k-edge" d="M14 72H74C77.5 72 79.5 74 79.5 77.5V113.5C79.5 117 77.5 119 74 119H14C10.5 119 8.5 117 8.5 113.5V77.5C8.5 74 10.5 72 14 72Z"/>' +
    `<g class="k-cut"><circle cx="17.5" cy="56.5" r="3"/><path class="k-line k-soft" style="stroke-width:1.2" d="M17.5 51V49M12.5 54L11 53M22.5 54L24 53M13.5 60.5L12.5 62M21.5 60.5L22.5 62"/><path class="k-line" style="stroke-width:1.3" d="M9 88H28M60 88H79"/><path class="k-line k-soft" style="stroke-width:1.3" d="M13 113.5H25M63 113.5H75"/><circle cx="27" cy="80.5" r="3.6"/><circle cx="61" cy="80.5" r="3.6"/></g><circle cx="28" cy="79.5" r="1.3"/><circle cx="62" cy="79.5" r="1.3"/>` +
    `<circle class="k-edge" cx="44" cy="97" r="18.5"/><g class="k-cut"><circle cx="44" cy="97" r="12.8"/><g transform="translate(44 97)">${around(12, '<path class="k-line" style="stroke-width:1.3" d="M0-14.9V-16.6"/>')}</g></g>${put(44, 97, 16)}${hat(11, 44, 63.5, 0.98, -3)}`,
  // a telephone
  12: (put) =>
    '<path class="k-line" style="stroke-width:1.6" d="M15 74C8 78 17 81.5 11 85.5C5.5 89.5 15 92.5 9.5 97C5 101 14 103.5 10 108C8 110.5 12 113.5 18 113"/><path class="k-edge" d="M29.5 66V80H58.5V66L53 72H35Z"/><path class="k-edge" d="M29 78H59C62 89 68 101 71 112C72.3 117 70 119.5 65.5 119.5H22.5C18 119.5 15.7 117 17 112C20 101 26 89 29 78Z"/>' +
    '<path class="k-edge" d="M10 63C10 57.5 14 55.5 18.5 56.5C28 59 60 59 69.5 56.5C74 55.5 78 57.5 78 63C78 71 74.5 76 69 76C63 76 60.5 72 59.5 68C50 66.3 38 66.3 28.5 68C27.5 72 25 76 19 76C13.5 76 10 71 10 63Z"/>' +
    `<g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.3" d="M14 71.5H24M64 71.5H74"/><path class="k-line" style="stroke-width:2" d="M33.3 82Q36.7 85.8 39.9 82M48.1 82Q51.3 85.8 54.7 82"/><path class="k-line" style="stroke-width:1.3" d="M33.5 82.5L31.8 84M35.3 84.2L34.5 86.2M54.5 82.5L56.2 84M52.7 84.2L53.5 86.2"/><path class="k-line" style="stroke-width:1.5" d="M41.7 87Q44 88.9 46.3 87"/></g>` +
    `<circle class="k-edge" cx="44" cy="105" r="14"/><g class="k-cut"><g transform="translate(44 105)">${around(10, '<circle cy="-10.6" r="2.1"/>', 36, 396)}</g>${put(44, 105, 11)}</g>${hat(12, 44, 59.5, 0.92)}`,
  // the detective, a hound
  13: (put) =>
    '<path class="k-edge" d="M5 119.5C5 107 15 101.5 28 98.5L44 106L60 98.5C73 101.5 83 107 83 119.5Z"/><path class="k-cut" d="M28 68H60V84C60 92 53 98 44 98S28 92 28 84Z"/>' +
    '<path d="M32.5 76.5C35 74 39.5 74.5 41.5 78C38.5 80 34.5 79.5 32.5 76.5ZM55.5 76.5C53 74 48.5 74.5 46.5 78C49.5 80 53.5 79.5 55.5 76.5Z"/>' +
    `${both('<path class="k-edge" d="M27.5 93L17 102L31 117.5L44 106.5Z"/><path class="k-cut k-line k-soft" style="stroke-width:1.3" d="M27.6 97.4L22 102.4L31.6 112.4"/>')}` +
    '<path class="k-edge" d="M44 79.6C48.4 79.6 50.4 82.6 53 86.2C57.4 92.4 55.6 100.4 49.4 100.8C46.8 101 45 99.8 44 98C43 99.8 41.2 101 38.6 100.8C32.4 100.4 30.6 92.4 35 86.2C37.6 82.6 39.6 79.6 44 79.6Z"/>' +
    `<g class="k-cut"><path d="M38.4 84.6C38.4 82.4 41 81.8 44 81.8S49.6 82.4 49.6 84.6C49.6 87.6 46 89.8 44 89.8S38.4 87.6 38.4 84.6Z"/><path class="k-line" style="stroke-width:1.6" d="M44 89.8V96.6"/>${both('<path class="k-line k-soft" style="stroke-width:1.9" d="M36.8 91.6h.1M39.6 94h.1M36.4 95.8h.1"/>')}</g>` +
    `${both('<path class="k-edge" d="M29.4 70C21.6 71 17.4 79 18 88C18.4 95.4 24.4 98.6 28 94C31.4 89.4 31.8 79 31 70Z"/><path class="k-cut k-line k-soft" style="stroke-width:1.3" d="M23 80.6C22 84.6 22.2 88.4 23.8 90.6"/>')}` +
    `<path class="k-edge" d="M27 65C27.5 54.5 31.5 48.5 37 48.5C40.5 48.5 41.5 51 44 51S47.5 48.5 51 48.5C56.5 48.5 60.5 54.5 61 65Z"/><path class="k-cut" d="M27.3 59.5C38 62 50 62 60.7 59.5L61 65H27Z"/><path class="k-edge" d="M9 69.5C15 62 32 63.5 44 63.5S73 62 79 69.5C80.5 72.5 74 74 67.5 72.5C52 69 36 69 20.5 72.5C14 74 7.5 72.5 9 69.5Z"/><g class="k-cut">${put(13.6, 112.6, 8.6)}</g>${hat(13, 44, 53.3, 0.75)}`,
};

// ---------------- the back ----------------
// the city's houses: where each begins, how wide and how tall it is, and its windows with a light on
const CITY = [
  [
    3,
    11,
    21,
    [
      [6, 50],
      [9.5, 57],
    ],
  ],
  [
    14,
    9,
    31,
    [
      [17, 39],
      [20, 46.5],
    ],
  ],
  [23, 8, 17, []],
  [57, 9, 23, [[60, 46]]],
  [
    66,
    10,
    34,
    [
      [69, 35.5],
      [73, 42],
      [69, 49],
    ],
  ],
  [
    76,
    9,
    19,
    [
      [79, 51],
      [82, 57.5],
    ],
  ],
];
/** One slat of the blind, at the height `y`. */
const slat = (y) =>
  `<path d="M3 ${y}H85V${y + 3.1}H3Z" fill="#26343a"/><path d="M3 ${y}H85" stroke="#4dd0e1" stroke-width=".8"/>`;

export default {
  colours: {
    face: '#101112',
    ink: '#ffffff',
    red: '#ff6f74',
    back: '#050607',
    line: '#4dd0e1',
    emblem: '#ffd54f',
    gold: '#ffd54f',
    edge: '#6f8f96',
  },
  art: {
    letters,
    // with the light of a blind on them
    pip: (suit, place) => (place === 'court' ? shape(SOFT, suit) : SUITS[suit]),
    // a magnifying glass
    ace: () =>
      '<g class="k-line"><path style="stroke-width:3.5" d="M22 22L26 26"/><path style="stroke-width:7" d="M26 26L34 34"/><path class="k-cut" style="stroke-width:1.3" d="M27 31.6L31.6 27"/><circle r="30.5" style="stroke-width:3.4"/><circle r="26.8" class="k-soft" style="stroke-width:.8"/><path opacity=".6" style="stroke-width:1.9" d="M-23.6-5A24.2 24.2 0 0 1-15-19M-12-21A24.2 24.2 0 0 1-9-22.5"/></g>',
    // a camera, a telephone and a detective
    court: (rank, put) => COURTS[rank](put),
    // the detective, twice
    back: (c) =>
      back(
        c,
        twoWay(
          `<rect x="3" y="3" width="82" height="61.2" fill="url(#night)"/>${CITY.map(([x, w, h, lights]) => `<path d="M${x} 64.2V${64 - h}H${x + w}V64.2Z" fill="#0d1417" stroke="#33484f" stroke-width=".8"/>${lights.map(([lx, ly]) => `<path d="M${lx} ${ly}h2.2v2.8h-2.2Z" fill="#ffd54f"/>`).join('')}`).join('')}<path d="M17 33V29.5H20.5V33M16.2 29.5L18.7 27L21.3 29.5Z" fill="#0d1417" stroke="#33484f" stroke-width=".8"/>`,
          'city'
        ) +
          `<g fill="#4dd0e1" opacity=".1" transform="rotate(-${SLANT} 44 64)">${[-3, -2, -1, 0, 1, 2, 3].map((i) => `<rect x="-20" y="${(62 + i * 10.5).toFixed(1)}" width="128" height="4"/>`).join('')}</g>` +
          '<circle cx="44" cy="64" r="28.5" fill="#d9f5f9"/><circle cx="44" cy="64" r="30.5" fill="none" stroke="#4dd0e1" stroke-width="1"/>' +
          twoWay(
            // (all in the dark, but for his eyes, his nose, his collar and the band on his hat)
            '<path d="M15 64.3L16 62C22 60.4 27 59.8 32 59.4L44 56L56 59.4C61 59.8 66 60.4 72 62L73 64.3Z" fill="#0d1012"/><path d="M35.6 44H52.4L53 53C53 58 49.4 60.6 44 60.6S35 58 35 53Z" fill="#0d1012"/><path d="M36.4 43.4C30.6 43.6 26.4 48 26 53C25.7 56.8 28.4 58.8 31 57.6C34.4 56 36.2 51 36.8 45.6ZM51.6 43.4C57.4 43.6 61.6 48 62 53C62.3 56.8 59.6 58.8 57 57.6C53.6 56 51.8 51 51.2 45.6Z" fill="#0d1012" stroke="#d9f5f9" stroke-width=".8"/><path d="M34.4 39.4C34.8 34.8 37.4 32 40.6 31.8C42.4 31.8 42.6 33 44 33S45.6 31.8 47.4 31.8C50.6 32 53.2 34.8 53.6 39.4Z" fill="#0d1012"/><path d="M34.2 39H53.8V41.2H34.2Z" fill="#ffd54f"/><path d="M24.6 43.8C28.6 40.6 38 41 44 41S59.4 40.6 63.4 43.8C64 45.6 60 46 56 45.2C48 43.8 40 43.8 32 45.2C28 46 24 45.6 24.6 43.8Z" fill="#0d1012"/><path d="M38.4 47.8H41.8M46.2 47.8H49.6" stroke="#ffd54f" stroke-width="1.4" stroke-linecap="round"/><path d="M41.2 51.2C41.2 50 46.8 50 46.8 51.2C46.8 52.8 45.2 54 44 54S41.2 52.8 41.2 51.2Z" fill="#d9f5f9"/><path d="M44 54V55.4M39.8 55.4Q42.2 57.8 44 55.4Q45.8 57.8 48.2 55.4" fill="none" stroke="#6f8f96" stroke-width=".9" stroke-linecap="round" stroke-linejoin="round"/>',
            'hound'
          ) +
          twoWay(
            `<path d="M8 28L6.5 33M27 24L25.5 29M37 27L35.5 32M52 25L50.5 30M63 27L61.5 32M80 30L78.5 35M12 40L10.5 45M82 42L80.5 47M29 34L27.5 39M57.5 35L56 40" stroke="#9fe6ef" stroke-width=".7" stroke-linecap="round" opacity=".6"/>${[4, 8.7, 13.4, 18.1].map(slat).join('')}<path d="M20 3V22.5M68 3V22.5" stroke="#0a0c0d" stroke-width="1.7"/><path d="M20 3V22.5M68 3V22.5" stroke="#7fa3aa" stroke-width=".7"/>`,
            'blind'
          ),
        {
          defs: '<linearGradient id="night" gradientUnits="userSpaceOnUse" x1="0" y1="20" x2="0" y2="64"><stop stop-color="#050607"/><stop offset="1" stop-color="#15262b"/></linearGradient>',
        }
      ),
  },
};
