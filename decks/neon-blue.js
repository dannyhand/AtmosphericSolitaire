// Neon Blue: the city at night and its reflection, under a row of neon signs. The court are
// signs too, bent from glass tubes: a bowl of noodles, an airship and a skyscraper. So are
// the suits, and the frame around the aces.
import letters from './letters/tubes.js';
import { SOFT, back, both, hat, round, stamp, twoWay } from './kit.js';

/** A glowing tube along a path: a thin line on a wide faint one. */
const tube = (d, wide = 2.3) =>
  `<path class="k-line" opacity=".18" style="stroke-width:${wide * 3}" d="${d}"/><path class="k-line" style="stroke-width:${wide}" d="${d}"/>`;

// the suits' outlines, a little smaller, so that a tube on them is as big as the suit
const TUBES = SOFT.map((d) => stamp(d, 0, 0, 0, 0.88));

// ---------------- the court ----------------
const BOWL = 'M12 82H76C76 99 65 111.5 52 112.5V118H36V112.5C23 111.5 12 99 12 82Z';
const NOODLES =
  'M17 80C15.5 73 22 68.5 27.5 71C30 65.5 38 64.5 41 69C45 64 53 65 54.5 70.5M22.5 80C22.5 76 27 74 30 77M36 80C35.5 74.5 42 72.5 45.5 76.5';
const HULL =
  'M11 71C11 60.5 27 53.5 44 53.5C58 53.5 69 59 74.5 66L82.5 60.5V81.5L74.5 76C69 83 58 88.5 44 88.5C27 88.5 11 81.5 11 71Z';
const TOWER = 'M20 119.5V88H27V73.5H33V60.5H55V73.5H61V88H68V119.5';

const COURTS = {
  // a bowl of noodles
  11: (put) =>
    `<path opacity=".16" d="${BOWL}"/>${tube(NOODLES, 1.9)}<g class="k-gold">${tube('M54 68L74 47M60.5 70L79.5 51.5', 1.9)}</g><g class="k-cut"><circle cx="62" cy="75" r="9.5"/></g>${tube(round(62, 74.5, 8), 1.7)}<g class="k-cut"><path d="M11 82H77V88H11Z"/></g>${tube(BOWL)}` +
    `${tube('M25 92.5Q29 88.5 33 92.5M55 92.5Q59 88.5 63 92.5M37.5 97.5Q44 103 50.5 97.5', 1.9)}<path class="k-line k-soft" style="stroke-width:1.5" d="M20.5 100C24 104.5 28.5 107.5 33.5 109M67.5 100C64 104.5 59.5 107.5 54.5 109"/>${put(62, 74.5, 8.5)}${hat(11, 34, 65.5, 0.84, -6)}`,
  // an airship
  12: (put) =>
    `<path opacity=".16" d="${HULL}"/><path class="k-line k-soft" style="stroke-width:1.5" d="M16 63C34 58.5 58 58.5 72 64M16 79C34 83.5 58 83.5 72 78"/>${tube(HULL)}${tube('M32 89L34.5 97.5H53.5L56 89', 2)}` +
    `${tube('M18.5 69.5Q22 73.5 25.5 69.5M30.5 69.5Q34 73.5 37.5 69.5M18.7 70.5L16.8 71.7M37.3 70.5L39.2 71.7M25.5 76.5Q28 78.5 30.5 76.5', 1.8)}<g class="k-cut"><rect x="45.5" y="62" width="21" height="18" rx="2.5"/></g>${tube('M48 62H64Q66.5 62 66.5 64.5V77.5Q66.5 80 64 80H48Q45.5 80 45.5 77.5V64.5Q45.5 62 48 62Z', 1.7)}${put(56, 71, 13)}` +
    `<path class="k-line k-soft" style="stroke-width:1.8" d="M10.5 119.5V109H19V104H28V119.5M34 119.5V107L39.5 102.5L45 107V119.5M51 119.5V110H60V105.5H68V119.5M73 119.5V112H78.5"/><path class="k-line" style="stroke-width:1.7" d="M14.5 113.5h.1M23.5 109h.1M23.5 114h.1M39.5 111h.1M39.5 115.5h.1M55.5 114.5h.1M64 110h.1M64 114.5h.1"/>${hat(12, 38, 55, 0.86, -3)}`,
  // a skyscraper
  13: (put) =>
    '<path class="k-line k-soft" style="stroke-width:1.8" d="M9.5 119.5V97L15 92L20.5 97M78.5 119.5V92H68.5M73.5 92V86"/><path class="k-line k-soft" style="stroke-width:1.9" d="M14.5 104h.1M14.5 110h.1M73.5 98.5h.1M73.5 104.5h.1M73.5 110.5h.1"/>' +
    `<path opacity=".16" d="${TOWER}Z"/>${tube(TOWER)}<path class="k-line k-soft" style="stroke-width:1.5" d="M33 73.5H55M27 88H61"/>` +
    `${both(tube('M35 77.5H40V83.5H35Z', 1.8))}${tube('M44 93.5C41 90.5 36.5 91.5 33.5 95.5C37 97.3 41.5 97 44 95C46.5 97 51 97.3 54.5 95.5C51.5 91.5 47 90.5 44 93.5Z', 1.5)}<path class="k-line" style="stroke-width:1.9" d="M39.5 66.5h.1M44 66.5h.1M48.5 66.5h.1M25.5 95h.1M25.5 101h.1M25.5 107h.1M25.5 113h.1M62.5 95h.1M62.5 101h.1M62.5 107h.1M62.5 113h.1"/>${put(44, 108, 15)}${hat(13, 44, 60.5, 0.94)}`,
};

// ---------------- the back ----------------
const [CYAN, MINT, GLASS] = ['#58d5ff', '#3dffd0', '#0a2c5c'];
// the signs along the edge, each around 0,0: a fish, an umbrella, the moon, a bowl, a star and a note
const SIGNS = [
  'M-3.3 0C-1.8-2.3 .8-2.3 2-.2L3.6-1.7V1.7L2 .2C.8 2.3-1.8 2.3-3.3 0ZM-1.7-.4h.1',
  'M-3.3 0C-3.3-3.8 3.3-3.8 3.3 0ZM0 0V2.4C0 3.5 1.6 3.5 1.6 2.4',
  'M1.2-3C-3.6-3.2-3.6 3.2 1.2 3C-.9 1.5-.9-1.5 1.2-3Z',
  'M-3.3-.3H3.3C3.3 2 1.8 3.1 0 3.1S-3.3 2-3.3-.3ZM-1.1-2.9V-1.7M1.1-2.9V-1.7',
  'M0-3.3L.95-1.1L3.3-.9L1.5 .6L2.05 2.9L0 1.7L-2.05 2.9L-1.5 .6L-3.3-.9L-.95-1.1Z',
  'M-1.2 2V-2.9L2.2-2.2V1.3M-1.3 2.1h-.7M2.1 1.4h-.7',
];
// the row of small signs above the city
const ROW = SIGNS.map((d, i) => {
  const x = 14 + i * 12;
  return `<rect x="${x - 5}" y="5.9" width="10" height="8.4" rx="1.7" fill="#062043" stroke="${i % 2 ? MINT : CYAN}" stroke-width=".8"/><path transform="translate(${x} 10.1)" d="${d}" fill="none" stroke="${i % 2 ? MINT : CYAN}" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>`;
}).join('');
// the houses: where each begins, how wide, how high it reaches, and its roof (as high as wide: 1 is a point, 2 a dome)
const HOUSES = [
  [3, 11, 40, 0],
  [14, 8, 33, 1],
  [22, 10, 46, 0],
  [32, 9, 38, 2],
  [41, 8, 50, 0],
  [49, 12, 43, 0],
  [61, 8, 36, 1],
  [69, 9, 47, 2],
  [78, 8, 41, 0],
];
/** The outline of a house, its foot on the waterline. */
const house = ([x, w, y, roof]) =>
  `M${x} 60.5V${y}${roof === 1 ? `L${x + w / 2} ${y - 6}L${x + w} ${y}` : roof ? `A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y}` : `H${x + w}`}V60.5`;
// their windows: some are dark
const windows = (light) =>
  HOUSES.flatMap(([x, w, y], h) =>
    Array.from({ length: Math.floor((w - 3) / 2.6) + 1 }, (_, i) =>
      Array.from({ length: Math.floor((57 - y) / 3.4) }, (_, k) => {
        const n = (h * 7 + i * 5 + k * 3 + i * k) % 7;
        return (light ? n === 1 : n > 2)
          ? `M${(x + 1.6 + i * 2.6).toFixed(1)} ${(y + 3 + k * 3.4).toFixed(1)}h1.3v1.5h-1.3z`
          : '';
      })
    ).flat()
  ).join('');

export default {
  colours: {
    face: '#04152f',
    ink: '#c9efff',
    red: '#ff8c9c',
    back: '#04152f',
    line: CYAN,
    emblem: MINT,
    gold: '#ffd35c',
    edge: '#2b86c9',
  },
  art: {
    letters: { ...letters, bold: 1.3 },
    // glass tubes
    pip: (suit) =>
      `<path class="pip" opacity=".2" d="${SOFT[suit]}"/><path class="k-line" style="stroke-width:3" d="${TUBES[suit]}"/>`,
    // the frame of a sign
    ace: () =>
      '<g opacity=".6"><path class="k-line" style="stroke-width:2" d="M-29.7-15.5A33.5 33.5 0 0 1 29.7-15.5M32.5-8A33.5 33.5 0 0 1 32.5 8M29.7 15.5A33.5 33.5 0 0 1-29.7 15.5M-32.5 8A33.5 33.5 0 0 1-32.5-8"/><path class="k-line k-soft" style="stroke-width:1.2" d="M-26 -10A27.9 27.9 0 0 1 10-26M26 10A27.9 27.9 0 0 1-10 26"/></g>',
    // a bowl of noodles, an airship and a skyscraper
    court: (rank, put) => COURTS[rank](put),
    // the city in the water
    back: (c) =>
      back(
        c,
        twoWay(
          `<rect x="3" y="3" width="82" height="61" fill="url(#sky)"/><path d="M13 21h.1M27 26h.1M39 19h.1M8 29h.1M47 27h.1M79 20h.1M34 30h.1" stroke="#cdeeff" stroke-width="1.1" stroke-linecap="round"/>` +
            '<circle cx="61" cy="29" r="12.5" fill="#2b93e4"/><path d="M61 16.5A12.5 12.5 0 0 1 61 41.5A17 17 0 0 0 61 16.5Z" fill="#1d73c0"/><path d="M55 24h.1M57 33.5h.1M64 22h.1M51.5 30h.1" stroke="#1d73c0" stroke-width="4" stroke-linecap="round"/>' +
            `<path d="${HOUSES.map(house).join('')}" fill="${GLASS}" stroke="${CYAN}" stroke-width=".9" stroke-linejoin="round"/><path d="${windows(false)}" fill="#2f86c4"/><path d="${windows(true)}" fill="${MINT}"/><path d="M27 46V41M55 43V38.5M8.5 40V36.5" stroke="${CYAN}" stroke-width=".9" stroke-linecap="round"/>`
        ) +
          `<rect x="3" y="60.5" width="82" height="7" fill="#052a55"/><path d="M5 60.5H83M5 67.5H83" stroke="${CYAN}" stroke-width="1.1"/>` +
          twoWay(
            `<path d="M10 62.7H23M33 63.4H46M58 62.5H70" stroke="${MINT}" stroke-width=".9" stroke-linecap="round" opacity=".8"/>`,
            'glints'
          ) +
          twoWay(`<path d="M3 3H85V15H3Z" fill="#04152f"/>${ROW}`, 'signs'),
        {
          defs: '<linearGradient id="sky" gradientUnits="userSpaceOnUse" x1="0" y1="10" x2="0" y2="62"><stop stop-color="#051a3c"/><stop offset="1" stop-color="#0d5aa6"/></linearGradient>',
        }
      ),
  },
};
