// Deep Sea: two submarines shining their lamps into the dark, in a riveted frame.
// The court is an anglerfish, a jellyfish and an octopus, and the aces look out of
// a porthole.
import letters from './letters/diver.js';
import { SOFT, back, hat, ribbon, shape, twoWay } from './kit.js';

/** A circle as a path, so many can be one drawing. */
const round = (x, y, r) =>
  `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
/** The same on the other side of the card: points mirrored in its middle. */
const mirrored = (points) => points.map(([x, y, w]) => [88 - x, y, w]);
const BOLTS = [0, 1, 2, 3, 4, 5, 6, 7]
  .map((i) => round(Math.sin(((i + 0.5) * Math.PI) / 4) * 30, -Math.cos(((i + 0.5) * Math.PI) / 4) * 30, 1.6))
  .join('');

// the octopus's arms on the left, each with its suckers
const ARMS = [
  [
    [31, 91, 5.5],
    [21, 94.5, 5],
    [12.5, 101, 3.8],
    [11, 109, 2.7],
    [16.5, 113.5, 1.9],
    [21, 110.5, 0.9],
  ],
  [
    [36, 94, 5.2],
    [30.5, 103, 4.5],
    [25.5, 110, 3.3],
    [26, 116.5, 2.2],
    [32, 117.5, 1],
  ],
  [
    [42, 95, 4.4],
    [41, 104, 3.9],
    [38.5, 111.5, 2.9],
    [39.5, 118, 1.3],
  ],
];
const SUCKERS = [
  [21.5, 95.5],
  [15.5, 99.3],
  [12.3, 104.5],
  [31.5, 102.5],
  [27.7, 107.8],
  [41.3, 103.5],
  [39.7, 109],
];
// the jellyfish's tentacles
const THIN = [
  [
    [24, 82, 1.8],
    [20, 92, 1.7],
    [25, 101, 1.5],
    [20, 110, 1.2],
    [22, 117, 0.6],
  ],
  [
    [64, 82, 1.8],
    [68, 92, 1.7],
    [63, 101, 1.5],
    [68, 110, 1.2],
    [66, 117, 0.6],
  ],
  [
    [44, 82, 1.8],
    [47, 94, 1.7],
    [42, 104, 1.5],
    [45, 113, 1.1],
    [43, 119, 0.6],
  ],
]
  .map((t) => ribbon(t))
  .join('');
const THICK = [
  [
    [34, 80, 4],
    [30, 91, 3.6],
    [36, 101, 3],
    [30.5, 111, 2],
    [33, 118, 0.8],
  ],
  [
    [54, 80, 4],
    [58, 91, 3.6],
    [52, 101, 3],
    [57.5, 111, 2],
    [55, 118, 0.8],
  ],
]
  .map((t) => ribbon(t))
  .join('');
// ...and all of the octopus's arms and suckers
const ALL_ARMS = [...ARMS, ...ARMS.map(mirrored)].map((arm) => ribbon(arm)).join('');
const ALL_SUCKERS = [...SUCKERS, ...mirrored(SUCKERS)].map(([x, y]) => round(x, y, 1.1)).join('');

const COURTS = {
  // an anglerfish
  11: (put) =>
    '<path class="k-soft" d="M44 113C48 119 57 120 62 115C60 111 58 109 56 107Z"/>' +
    '<path d="M71 86C75 79 81.5 74.5 83 78.5C84 82.5 80 86 79 90.5C80 95 84 99 82.5 103C80.5 106.5 74.5 102 70 97C65 109 54 115.5 41 114.5C28 113.5 18 107 14.5 99.5L37 95L13 84C16 70.5 28 61.5 44 61C58 60.5 67.5 71 71 86Z"/>' +
    '<path d="M14.5 84.7L18 92L20.3 87.4ZM20.5 87.5L24.5 94L26.5 90.2ZM26.5 90.3L31 95L32.5 93ZM16.5 99.1L19 94L22 98ZM22.5 97.9L25.5 94.5L28 96.8Z"/>' +
    '<g class="k-cut"><circle cx="37" cy="77" r="5"/><path class="k-line k-soft" style="stroke-width:1.7" d="M57 78C61 84 61 92 57.5 98M52 104C49 107 45 108 42 107.5"/><path class="k-soft" d="M52 71h.1M59 71.5h.1M64 80h.1M50 88h.1M65 90h.1M47 99h.1" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></g><circle cx="35.8" cy="77.5" r="2.4"/>' +
    `<path class="k-line" style="stroke-width:2.4" d="M40 62C37 47 24 43 18.5 50.5"/><circle class="k-gold" opacity=".28" cx="16.5" cy="61" r="11"/>${put(16.5, 61, 16)}${hat(11, 53.5, 63, 0.85, 10)}`,
  // a jellyfish
  12: (put) =>
    `<path class="k-soft" d="${THIN}"/><path d="${THICK}"/>` +
    '<path class="k-edge" d="M44 53C62 53 72 65 72 78.5C72 83 69 85.5 65.5 83C62.5 81 59.8 82 58 84.5C56 87 52 87 50.5 84.5C49 82 46 82 44 84.5C42 87 39 87 37.5 84.5C36 82 32 82 30 84.5C28.2 86.5 25.5 85.5 22.5 83C19 85.5 16 83 16 78.5C16 65 26 53 44 53Z"/>' +
    '<g class="k-cut"><path class="k-line" d="M31 72.5Q35 76.5 39 72.5M49 72.5Q53 76.5 57 72.5M31.5 73L29.5 74.5M56.5 73L58.5 74.5"/><path class="k-line" style="stroke-width:1.7" d="M41 77Q44 79.5 47 77"/><path class="k-line k-soft" style="stroke-width:1.8" d="M22 72C23.5 65.5 27.5 61 32.5 59"/>' +
    `${put(44, 64.5, 13)}</g>${hat(12, 44, 56, 0.9)}`,
  // an octopus
  13: (put) =>
    `<path d="${ALL_ARMS}"/>` +
    '<path class="k-edge" d="M44 55C57 55 67 64 67 77C67 84 62.5 88 61 93C59.5 98 53 99.5 44 99.5S28.5 98 27 93C25.5 88 21 84 21 77C21 64 31 55 44 55Z"/>' +
    `<g class="k-cut"><path class="k-soft" d="${ALL_SUCKERS}"/><circle cx="33.5" cy="81" r="4.6"/><circle cx="54.5" cy="81" r="4.6"/><path class="k-line" d="M39 90Q44 94 49 90"/>${put(44, 69, 14)}</g>` +
    `<circle cx="35" cy="79.6" r="1.7"/><circle cx="56" cy="79.6" r="1.7"/><circle cx="32" cy="82.7" r=".8"/><circle cx="53" cy="82.7" r=".8"/>${hat(13, 44, 59.5, 0.95)}`,
};

export default {
  colours: {
    face: '#0d2636',
    red: '#ff7f98',
    back: '#0a3442',
    line: '#1fd1c1',
    emblem: '#ff8fc7',
    gold: '#ffd166',
    edge: '#41677c',
  },
  art: {
    letters,
    // soft ones
    pip: (suit) => shape(SOFT, suit),
    // a porthole with its bolts
    ace: () =>
      `<g opacity=".55"><path class="k-line" style="stroke-width:1.5" d="${round(0, 0, 34)}${round(0, 0, 26)}"/><path d="${BOLTS}"/></g>`,
    // an anglerfish, a jellyfish and an octopus
    court: (rank, put) => COURTS[rank](put),
    // two submarines
    back: (c) => {
      const RIVETS = [
        ...[14, 24, 34, 44, 54, 64, 74].flatMap((x) => [
          [x, 8.7],
          [x, 119.3],
        ]),
        ...[19, 29, 39, 49, 59, 69, 79, 89, 99, 109].flatMap((y) => [
          [8.7, y],
          [79.3, y],
        ]),
      ];
      return back(
        c,
        twoWay(
          '<path d="M27.5 47L12.5 54V83L34 50Z" fill="url(#beam)"/>' +
            // the submarine
            '<path d="M62 40L71 33.5V47.5Z" fill="#d98f24"/><rect x="69.8" y="31.5" width="2.6" height="18" rx="1.3" fill="#ffe3a6"/><path d="M41 31V24.5C41 23 42 22 43.5 22H51C52.5 22 53.5 23 53.5 24.5V31Z" fill="#f4b53a"/><path d="M44.5 22V18.5H40.5" fill="none" stroke="#d98f24" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
            '<ellipse cx="45" cy="40" rx="20" ry="11.5" fill="#f4b53a"/><path d="M25.3 42A20 11.5 0 0 0 64.7 42C56 46.5 34 46.5 25.3 42Z" fill="#d98f24"/><path d="M34 30.5C38 29 44 28.3 50 29.2" fill="none" stroke="#ffe3a6" stroke-width="1.5" stroke-linecap="round"/>' +
            '<circle cx="33.5" cy="39" r="8" fill="#0d3b4a"/><circle cx="33.5" cy="39" r="8" fill="#9be7f2" fill-opacity=".45"/><path d="M29.5 46A4.5 4.5 0 0 1 37.5 46Z" fill="#0a2a36"/><circle cx="33.5" cy="39.5" r="2.7" fill="#0a2a36"/><path d="M28 37C28.5 34.5 30.5 33 32.5 32.7" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/><circle cx="33.5" cy="39" r="8" fill="none" stroke="#a8671e" stroke-width="1.7"/>' +
            '<g fill="#9be7f2" stroke="#a8671e" stroke-width="1.1"><circle cx="48.5" cy="38.5" r="2.5"/><circle cx="56.5" cy="38.5" r="2.5"/></g><path d="M25.5 46.5L30 45L32.5 49.5L28 51Z" fill="#ffe3a6"/>' +
            // a small jellyfish, and what floats around
            '<g fill="#ff8fc7" transform="translate(66 19)"><path d="M-5.5 1C-5.5-4-3-6 0-6S5.5-4 5.5 1C3.7 2.2 2.5 .5 0 1.2S-3.7 2.2-5.5 1Z"/><path d="M-3.5 1.5C-4.5 4-2.5 6-3.5 9M0 1.5C-1 4 1 6.5 0 10M3.5 1.5C4.5 4 2.5 6 3.5 9" fill="none" stroke="#ff8fc7" stroke-width="1" stroke-linecap="round" opacity=".7"/></g>' +
            `<path d="${round(21, 33, 1.5)}${round(18, 27, 1)}${round(22.5, 22, 1.9)}${round(28, 17, 1.1)}" fill="none" stroke="#c9f4fb" stroke-width=".8"/><path d="M60 57h.1M52 60h.1M44 56h.1M70 58h.1M17 44h.1M38 58.5h.1" stroke="#7ff0e2" stroke-width="1.3" stroke-linecap="round"/>`
        ) +
          '<path fill-rule="evenodd" d="M5 5H83V123H5ZM20 12.3C15.5 12.3 12.3 15.5 12.3 20V108C12.3 112.5 15.5 115.7 20 115.7H68C72.5 115.7 75.7 112.5 75.7 108V20C75.7 15.5 72.5 12.3 68 12.3Z" fill="#c08a3e"/><rect x="12.3" y="12.3" width="63.4" height="103.4" rx="7.7" fill="none" stroke="#7a4f1c" stroke-width="1"/><rect x="5.5" y="5.5" width="77" height="117" rx="3.5" fill="none" stroke="#e9bd74" stroke-width="1"/>' +
          `<path d="${RIVETS.map(([x, y]) => round(x, y, 1.3)).join('')}" fill="#ffe3a6"/>`,
        {
          field: 'url(#deep)',
          defs: '<radialGradient id="deep" gradientUnits="userSpaceOnUse" cx="44" cy="64" r="62"><stop stop-color="#0c4a5c"/><stop offset=".5" stop-color="#083444"/><stop offset="1" stop-color="#04161f"/></radialGradient><linearGradient id="beam" gradientUnits="userSpaceOnUse" x1="31" y1="47" x2="14" y2="74"><stop stop-color="#fff3c4" stop-opacity=".85"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></linearGradient>',
        }
      );
    },
  },
};
