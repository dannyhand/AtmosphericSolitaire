// Glowshrooms: mushrooms that glow in the dark, on both sides of a mossy log. The court is
// a snail, a koala who is a fairy and an old mushroom, the suits have spots like a toadstool, and the
// aces lie in a fairy ring.
import letters from './letters/fairy.js';
import { SOFT, around, back, both, hat, round, shape, twoWay } from './kit.js';

// the spots on each suit: x, y and how big
const SPOTS = [
  [
    [1.2, -6.5, 2.3],
    [-4.8, 1, 2],
    [4, 3.2, 2.6],
  ],
  [
    [-6.8, -6.5, 2.8],
    [7.5, -7.5, 2.1],
    [3.8, 0.6, 2.9],
    [-3.5, 4.8, 1.9],
  ],
  [
    [0.5, -6.2, 2.1],
    [-7, 2.8, 2.6],
    [6.3, 4.2, 2.9],
  ],
  [
    [0.8, -8.5, 2.6],
    [-8, 3, 2.5],
    [7.8, 2.2, 2.9],
  ],
].map((spots) => spots.map((spot) => round(...spot)).join(''));

// ---------------- the court ----------------
// the snail's shell: a line that goes round from the neck to the middle, and dots along it
/** How far from the middle the line is when it has gone round by `deg`. */
const winding = (deg) => 24.5 - deg / 40.6;
/** A point of the shell: `deg` round from where the line starts, `r` from the middle. */
const onShell = (deg, r) => {
  const a = ((250 + deg) * Math.PI) / 180;
  return [56 + Math.sin(a) * r, 87.5 - Math.cos(a) * r].map((n) => +n.toFixed(1));
};
const TURNS = Array.from({ length: 29 }, (_, i) => onShell(i * 20, winding(i * 20)));
const WHORL = `M${TURNS[0].join(' ')}${TURNS.slice(1, -1)
  .map(
    ([x, y], i) =>
      `Q${x} ${y} ${((x + TURNS[i + 2][0]) / 2).toFixed(1)} ${((y + TURNS[i + 2][1]) / 2).toFixed(1)}`
  )
  .join('')}`;
const DOTS = [25, 60, 95, 130, 165, 200, 235, 270]
  .map((deg, i) => round(...onShell(deg, winding(deg) - 4.4), i % 2 ? 1.2 : 1.7))
  .join('');
const UPPER_WING = 'M42.5 80C34 62 22 51 9.5 50C2.5 57 6 74 18.5 82C27 87.5 37 87 42.5 84Z';
const LOWER_WING = 'M42.5 86C32 85.5 20 90 14.5 99.5C13 107.5 24 109.5 33 103.5C38.5 99.5 42 94 43 89Z';
const FAIRY_WING = `<path class="k-soft" d="${UPPER_WING}${LOWER_WING}"/><g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.5" d="M36 79C29 68 21 60 13 56.5M33 82.5C25.5 79.5 18 73.5 13.5 66M36 91C30 93 24 96.5 19.5 101"/></g>`;
// the old mushroom's spots, and two young ones beside it
const ON_CAP = [
  [21, 77.5, 4.6],
  [31.5, 66, 3.3],
  [57.5, 65.5, 3.6],
  [67.5, 77, 4.8],
  [14.2, 84, 2],
  [74, 85, 1.9],
]
  .map((spot) => round(...spot))
  .join('');
const LITTLE =
  '<path class="k-soft" d="M4.5 112.5C4.5 106 9 102.5 14 102.5S23.5 106 23.5 112.5C20 114 8 114 4.5 112.5ZM12 113.5H16L17 119.5H11Z"/>';

const COURTS = {
  // a snail
  11: (put) =>
    '<path class="k-line" style="stroke-width:2.6" d="M20 79L13 63M28.5 77L29.5 61"/><circle cx="12.5" cy="61" r="4.4"/><circle cx="29.5" cy="58.5" r="4.4"/>' +
    '<path d="M8 114.5C8 110.5 11 109 15 109H24C17.5 103 13.5 95.5 13.5 87.5C13.5 80 18.5 75 25 75C32 75 36.5 80.5 37 88C37.5 96 42 102 50 106L79 112.5C82.5 113.5 83 119.5 78 119.5H13C10 119.5 8 117.5 8 114.5Z"/>' +
    '<circle class="k-edge" cx="56" cy="87.5" r="24.5"/>' +
    `<g class="k-cut"><path class="k-line" style="stroke-width:2.8" d="${WHORL}"/><path d="${DOTS}"/>${put(56, 87.5, 15)}` +
    '<path class="k-line" style="stroke-width:1.9" d="M16.5 92.5Q20 96.5 25 94.5"/><circle cx="11.5" cy="60.5" r="1.9"/><circle cx="28.5" cy="58" r="1.9"/><circle class="k-soft" cx="27.5" cy="89.5" r="2.3"/></g>' +
    hat(11, 58, 67, 0.95, 8),
  // a fairy, who is a koala
  12: (put) =>
    `${both(FAIRY_WING)}<path class="k-line" style="stroke-width:2.8" d="M40.5 108L39.5 118.5M47.5 108L48.5 118.5"/>` +
    '<path class="k-line" style="stroke-width:3" d="M39 82C33.5 85.5 31 90 29.5 95.5M49 82C55 82.5 60 80.5 64.5 75.5"/><g class="k-gold"><path class="k-line" style="stroke-width:1.9" d="M60 81L71.5 62"/></g>' +
    '<path class="k-edge" d="M39 78H49C51.5 87 57 97 61.5 107.5C58 105.5 55.5 106.5 53.5 109.5C51 107 48.5 107.5 46.5 111C45 109 43 109 41.5 111C39.5 107.5 37 107 34.5 109.5C32.5 106.5 30 105.5 26.5 107.5C31 97 36.5 87 39 78Z"/>' +
    both(
      '<path class="k-edge" d="M36 57C34 52.6 28.6 52.2 25.8 55.4C22.8 55.6 21.4 58.6 22.6 61C21.4 64 23.4 67 26.4 67C28.6 69.6 33 69.4 35 66.6Z"/><path class="k-cut" opacity=".45" d="M33.6 59.4C32 56.8 28.6 57.2 27.6 59.6C26 60.8 26.4 63.2 28.2 64C29.8 65.8 32.6 65.4 33.4 63.4Z"/>'
    ) +
    '<path class="k-edge" d="M44 55.6C51.6 55.6 56 60.4 56 66.8C56 73.6 51 78 44 78S32 73.6 32 66.8C32 60.4 36.4 55.6 44 55.6Z"/>' +
    `<g class="k-cut"><path d="M44 63.6C46.2 63.6 47.2 66 47.2 68.6C47.2 71 46 72.4 44 72.4S40.8 71 40.8 68.6C40.8 66 41.8 63.6 44 63.6Z"/>${both('<path class="k-line" style="stroke-width:1.7" d="M34.6 66.4Q36.8 69 39 66.4M34.8 67.2L33.4 68.4"/>')}<path class="k-line" style="stroke-width:1.4" d="M41.6 74.4Q44 76.2 46.4 74.4"/><path class="k-line k-soft" style="stroke-width:1.6" d="M44 90V104M38 93L34.5 103M50 93L53.5 103"/></g>${put(73.5, 57.5, 13)}${hat(12, 44, 60, 0.66)}`,
  // an old mushroom
  13: (put) =>
    `${both(LITTLE)}<path d="M30.5 86C32.5 97 30 105 25.5 112C23 116.5 25 119.5 29 119.5H59C63 119.5 65 116.5 62.5 112C58 105 55.5 97 57.5 86Z"/>` +
    '<path class="k-edge" d="M7 84C7 66 23 55.5 44 55.5S81 66 81 84C81 89 74.5 91 66.5 90C58.5 89 51.5 88 44 88S29.5 89 21.5 90C13.5 91 7 89 7 84Z"/>' +
    `<g class="k-cut"><path d="${ON_CAP}"/>${put(44, 75.5, 15)}` +
    '<circle cx="38.5" cy="97.5" r="3.1"/><circle cx="49.5" cy="97.5" r="3.1"/><path d="M44 103.5C40.5 100.5 35 102 32.5 107.5C36.5 109.5 41.3 109 44 106.2C46.7 109 51.5 109.5 55.5 107.5C53 102 47.5 100.5 44 103.5Z"/><path class="k-line k-soft" style="stroke-width:1.6" d="M38.5 113.5C41.5 115.5 46.5 115.5 49.5 113.5"/></g>' +
    `<circle cx="39.2" cy="96.8" r="1.2"/><circle cx="50.2" cy="96.8" r="1.2"/>${hat(13, 44, 58.5, 0.96)}`,
};

// ---------------- the back ----------------
/** A glowing mushroom around x, y (its foot): `size` times 30 tall, leaning, in a light, a middle and a dark colour. */
const shroom = (x, y, size, lean, [light, middle, dark]) =>
  `<g transform="translate(${x} ${y}) rotate(${lean}) scale(${size})"><path d="M-2.2-18C-1.5-10-2.2-4-3.2 0H3.2C2.2-4 1.5-10 2.2-18Z" fill="${middle}" opacity=".85"/><path d="M-13-17.5C-13-25.5-7-31 0-31S13-25.5 13-17.5C9-15.3-9-15.3-13-17.5Z" fill="${middle}"/><path d="M-13-17.5C-13-25.5-7-31 0-31C-5-28.5-8-24-8.5-16.3C-10.5-16.5-12-16.9-13-17.5Z" fill="${light}" opacity=".8"/><path d="M-13-17.5C-9-15.3 9-15.3 13-17.5C11-14.3-11-14.3-13-17.5Z" fill="${dark}"/><path d="M-3.5-26h.1M4-23h.1M0-20h.1M8-20h.1" stroke="#fff" stroke-opacity=".85" stroke-width="2.6" stroke-linecap="round"/></g>`;
const GREEN = ['#e9ff9c', '#a4e04a', '#5f9c2c'];
const CYAN = ['#c9fbff', '#45cfe8', '#1f86ad'];
const VIOLET = ['#f0c8ff', '#b26cf0', '#6d3bb5'];
/** Bracket fungi in a row along the top edge. */
const BRACKETS = Array.from({ length: 7 }, (_, i) => {
  const [light, middle, dark] = [CYAN, VIOLET, GREEN][i % 3];
  const x = 9 + i * 11.7;
  return `<path d="M${(x - 7).toFixed(1)} 3H${(x + 7).toFixed(1)}C${(x + 7).toFixed(1)} 10 ${(x + 4).toFixed(1)} 14 ${x.toFixed(1)} 14S${(x - 7).toFixed(1)} 10 ${(x - 7).toFixed(1)} 3Z" fill="${dark}"/><path d="M${(x - 7).toFixed(1)} 2H${(x + 7).toFixed(1)}C${(x + 7).toFixed(1)} 8 ${(x + 4).toFixed(1)} 11.8 ${x.toFixed(1)} 11.8S${(x - 7).toFixed(1)} 8 ${(x - 7).toFixed(1)} 2Z" fill="${middle}"/><path d="M${(x - 4).toFixed(1)} 7.5C${(x - 2.5).toFixed(1)} 9.7 ${(x + 2.5).toFixed(1)} 9.7 ${(x + 4).toFixed(1)} 7.5" fill="none" stroke="${light}" stroke-width="1.3" stroke-linecap="round"/>`;
}).join('');

export default {
  colours: {
    face: '#14213f',
    ink: '#c4f8f0',
    red: '#ff8dc9',
    back: '#21185a',
    line: '#63e0ff',
    emblem: '#b9f15a',
    gold: '#eaf07a',
    edge: '#40799a',
  },
  art: {
    letters,
    // soft ones with spots
    pip: (suit) => `${shape(SOFT, suit)}<g class="k-cut"><path d="${SPOTS[suit]}"/></g>`,
    // a fairy ring
    ace: () =>
      `<g opacity=".55">${around(10, (i) => `<path${i % 2 ? ' transform="translate(0 -6) scale(.8)"' : ''} d="M-6.5-29.5C-6.5-34-3.5-36.5 0-36.5S6.5-34 6.5-29.5C4.5-28.5-4.5-28.5-6.5-29.5ZM-1.7-28.3H1.7C1.6-26.5 1.9-25 2.5-23.8H-2.5C-1.9-25-1.6-26.5-1.7-28.3Z"/>`)}</g>`,
    // a snail, a koala and an old mushroom
    court: (rank, put) => COURTS[rank](put),
    // the log, and what grows on it
    back: (c) =>
      back(
        c,
        twoWay(
          '<g fill="url(#shine)"><circle cx="43" cy="30" r="21"/><circle cx="17" cy="43" r="13"/><circle cx="71" cy="43" r="14"/></g>' +
            shroom(17, 61, 0.82, -8, CYAN) +
            shroom(29.5, 61, 0.5, 6, VIOLET) +
            shroom(71, 61, 0.88, 7, VIOLET) +
            shroom(58.5, 61, 0.55, -7, CYAN) +
            shroom(43.5, 61, 1.36, 0, GREEN) +
            '<path d="M12 24h.1M27 27h.1M61 22h.1M77 27h.1M32 40h.1M56 41h.1M70 18.5h.1M20 18.5h.1" stroke="#e9ff9c" stroke-width="1.7" stroke-linecap="round"/>'
        ) +
          // the log, covered in moss
          '<rect x="3" y="58.5" width="82" height="11" fill="#33233f"/><path d="M5 62H30M36 64H60M22 66H48M58 66.5H80M66 61.5H79" stroke="#5a4166" stroke-width="1" stroke-linecap="round"/>' +
          twoWay(
            '<path d="M3 62V58C6 56 9 56 11 58C14 55.5 18 56 20 58.5C23 56.5 27 56.5 29 58.5C32 56 36 56.5 38 58.5C41 56.5 45 56.5 47 58.5C50 56 54 56.5 56 58.5C59 56.5 63 56 65 58.5C68 56.5 72 56.5 74 58.5C77 56 81 56.5 85 58V60C80 62.5 76 60 72 61.5C68 63 64 60.5 60 61.5C55 63 51 60.5 46 61.5C41 62.8 36 60.5 31 61.5C26 63 21 60.5 16 62C11 63 7 61 3 62Z" fill="#4f9a4c"/>',
            'moss'
          ) +
          twoWay(BRACKETS, 'brackets'),
        {
          field: 'url(#wood)',
          defs: '<radialGradient id="wood" gradientUnits="userSpaceOnUse" cx="44" cy="64" r="68"><stop stop-color="#3a2a86"/><stop offset="1" stop-color="#140e38"/></radialGradient><radialGradient id="shine"><stop stop-color="#b9f15a" stop-opacity=".38"/><stop offset="1" stop-color="#63e0ff" stop-opacity="0"/></radialGradient>',
        }
      ),
  },
};
