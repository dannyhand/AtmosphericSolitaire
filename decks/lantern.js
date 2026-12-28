// Lantern: sky lanterns rising over a lake with pagodas, around a lotus. The court is
// a rabbit with a lantern, a koi and a dragon around its pearl, and lotus petals go
// around the aces.
import letters from './letters/brushed.js';
import { SOFT, around, back, hat, ribbon, shape, stamp, twoWay } from './kit.js';

// the lotus around an ace: twelve petals, and a smaller one between each two
const PETALS = Array.from({ length: 12 }, (_, i) =>
  [
    stamp('M0 -25.5C3.8 -28 4.2 -32 0 -35.5C-4.2 -32 -3.8 -28 0 -25.5Z', 0, 0, i * 30),
    stamp('M0 -24.5C2.2 -26.5 2.2 -28.8 0 -31C-2.2 -28.8 -2.2 -26.5 0 -24.5Z', 0, 0, i * 30 + 15),
  ].join('')
).join('');

// the dragon's body, from its neck around the pearl to its tail
const BODY = [
  [38, 63, 6.5],
  [54, 64, 7.8],
  [67, 77, 7.8],
  [66, 97, 7.3],
  [51, 110, 6.5],
  [32, 108, 5.5],
  [20, 95, 4],
  [18.5, 83, 2.2],
  [24, 76, 0.3],
];
// spikes along its back, each [x, y, which way it points]
const SPIKES = [
  [52, 56, 10],
  [62.5, 61.5, 38],
  [71.5, 70, 62],
  [75, 81, 88],
  [74, 93, 108],
  [68, 104.5, 135],
  [57.5, 113.5, 158],
  [45, 116.5, 186],
  [32, 114, 207],
  [21.5, 105.5, 232],
]
  .map(([x, y, turn]) => stamp('M-3.2 1.5L0 -5.5L3.2 1.5Z', x, y, turn))
  .join('');
const COURTS = {
  // a rabbit with a lantern
  11: (put) =>
    '<path d="M31 64C25 54 22.5 42 28 40.5C33.5 39.5 37.5 50 38.5 60ZM45 62C47.5 52.5 55.5 43.5 60 46C64.5 49 59.5 60.5 53 68Z"/><path class="k-cut k-soft" d="M32.5 59C29 52 27.5 45.5 29.3 45C31.5 44.8 34.3 52 35.3 58ZM49 61C51 55.5 56 49.8 58.2 50.8C60 52.3 56.5 58.5 52.5 63.5Z"/>' +
    '<circle class="k-soft" cx="21" cy="111" r="5.5"/><path d="M29 88C21 96 19 111 25 117.5H57C62.5 111 60.5 96 52.5 88Z"/><ellipse class="k-edge" cx="32" cy="116" rx="8" ry="4"/><ellipse class="k-edge" cx="50" cy="116" rx="8" ry="4"/>' +
    '<path class="k-line" style="stroke-width:2.2" d="M52 101L73.5 57.5"/><circle class="k-edge" cx="53.5" cy="98.5" r="4.6"/>' +
    '<path class="k-edge" d="M40.5 57C52 57 58.5 65 58.5 74.5S51 91 40.5 91S22.5 84 22.5 74.5S29 57 40.5 57Z"/>' +
    '<g class="k-cut"><circle cx="33" cy="75" r="2.9"/><circle cx="48" cy="75" r="2.9"/><path d="M38.3 80.3H42.7L40.5 82.6Z"/><path class="k-line" style="stroke-width:1.4" d="M40.5 82.5V84Q38 86.5 35.5 85M40.5 84Q43 86.5 45.5 85"/><path class="k-line k-soft" style="stroke-width:1" d="M29 80.5L22 79.5M29.5 83L23 84.5M52 80.5L59 79.5M51.5 83L58 84.5"/></g><circle cx="33.9" cy="74.1" r="1"/><circle cx="48.9" cy="74.1" r="1"/>' +
    `<g class="k-gold"><path class="k-line" style="stroke-width:1.4" d="M73.5 57.5V66M73.5 90V98M71.5 92.5V97M75.5 92.5V97"/><path class="k-edge" d="M68 66H79V68.5C83.5 72 83.5 84 79 87.5V90H68V87.5C63.5 84 63.5 72 68 68.5Z"/></g><g class="k-cut">${put(73.5, 78, 12.5)}</g>${hat(11, 34.5, 62.5, 0.72, -12)}`,
  // a koi
  12: (put) =>
    `<g class="k-soft"><path d="M47 57C57 47 71 51 77 61C71 63 67 67 65 72ZM25 82C18 86 13 93 12 101C21 100 28 95 32 88ZM51 104C62 101 73 105 80 113C69 118 57 117 49 111Z"/></g>` +
    `<path d="M47.5 94C46 104 39.5 110.5 26 114.5C38 121.5 54 119 60 104Z"/><path d="${ribbon([
      [13.5, 68, 3],
      [20, 65, 8.5],
      [32, 65.5, 13.5],
      [46, 72, 14],
      [55.5, 85, 11.5],
      [55, 98, 7],
      [49, 108, 3.5],
    ])}"/>` +
    '<g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.5" d="M31 54.5C36 61 36.5 71 32 78.5"/><path class="k-line k-soft" style="stroke-width:1.3" d="M59 78Q62 81 65.5 80M58 85Q61.5 88 65 87M56.5 92Q60 95 63 94M60 57.5L66 66M67 55L69.5 62"/><circle cx="22" cy="64.5" r="3"/><path class="k-line" style="stroke-width:1.4" d="M12.5 71.5Q16.5 73.5 20.5 72"/><path class="k-soft" d="M38 56.5C44 57 50 60.5 53.5 65C49 67.5 40 64.5 38 56.5Z"/></g>' +
    `<circle cx="21.2" cy="63.7" r="1"/><path class="k-line" style="stroke-width:1.3" d="M13 72C11.5 74.5 11.5 77 13 79M17 73.5C16.5 76 17 78 18.5 79.5"/><g class="k-cut">${put(45.5, 78, 16.5)}</g>${hat(12, 27, 53.5, 0.72, 0)}`,
  // a dragon around its pearl
  13: (put) =>
    `<path class="k-soft" d="${SPIKES}"/><path d="${ribbon(BODY)}"/>` +
    '<path class="k-cut k-line k-soft" style="stroke-width:1.3" d="M59.5 70.5L53.5 75.5M65 79L58.5 81.5M65.5 89L58.5 88.5M62 99L56.5 95M53.5 106.5L50.5 100M42.5 108.5L42.5 102M31.5 105.5L34.5 99.5M23 97L28 93.5"/>' +
    // its mane, horns, and head
    '<path class="k-edge" d="M38 49L52 50.5L46.5 55L58 58.5L47.5 61.5L55 70L42.5 68L43 76L33 70Z"/><path class="k-cut k-line" style="stroke-width:6" d="M42 51.5C48.5 50 54.5 46 57.5 39.5M52.5 47L60.5 47.5"/><path class="k-line" style="stroke-width:2.7" d="M42 51.5C48.5 50 54.5 46 57.5 39.5M52.5 47L60.5 47.5"/>' +
    '<path class="k-edge" d="M38 50C33 46.5 26.5 48.5 23 52C16.5 52 10.5 55 8 59.5C6.5 62.5 8.5 65 11.5 65L22 65.5L12 68.5C11 71 13.5 74 17 74C25 76.5 34 75.5 39.5 70.5C45.5 65 45 55 38 50Z"/>' +
    '<path d="M13 65L14.5 69L16.5 65.3ZM18.5 65.3L20 68.5L22 65.5Z"/><path class="k-line" style="stroke-width:1.5" d="M10.5 58.5C5.5 57 4.5 50 9 46.5M13 74C9 77 9 82 12.5 84.5"/>' +
    '<g class="k-cut"><circle cx="28.5" cy="58" r="3"/><path class="k-line" style="stroke-width:1.7" d="M24 53L31.5 53.5"/><circle cx="12.3" cy="59.5" r="1.1"/></g><circle cx="27.8" cy="58.5" r="1.1"/>' +
    `<circle class="k-gold k-edge" fill="currentColor" cx="43.5" cy="88.5" r="11.5"/><g class="k-cut">${put(43.5, 88.5, 15)}</g>${hat(13, 32, 50, 0.6, -2)}`,
};

/** A sky lantern with its glow, `size` times 13 wide, around x, y. */
const lantern = (x, y, size) =>
  `<g transform="translate(${x} ${y}) scale(${size})"><circle cy="1" r="14" fill="url(#glow)"/><path d="M-5.5-8C-7.5-3-7 4-4.8 8.5H4.8C7 4 7.5-3 5.5-8C3-9.7-3-9.7-5.5-8Z" fill="url(#paper)"/><path d="M-2.3-9C-3.5-3-3.2 4-2 8.5M2.3-9C3.5-3 3.2 4 2 8.5" fill="none" stroke="#d9641f" stroke-opacity=".55" stroke-width=".7"/><path d="M-4.8 8.5H4.8" stroke="#8a3518" stroke-width="1.2"/><circle cy="6.5" r="1.9" fill="#fff6d0"/></g>`;
/** A pagoda standing at x on the water, `size` times 26 high. */
const pagoda = (x, size) =>
  `<g transform="translate(${x} 64) scale(${size})"><path d="M-.5-26H.5V-22.5L5-19.5H3V-16.5L6.5-13.5H4V-10.5L8-7.5H5V0H-5V-7.5H-8L-4-10.5V-13.5H-6.5L-3-16.5V-19.5H-5L-.5-22.5Z" fill="#241a3d"/><path d="M-2.5-5.5H-.7V-2.5H-2.5ZM.7-5.5H2.5V-2.5H.7ZM-1-12.5H1V-10.7H-1ZM-1-18.7H1V-17.2H-1Z" fill="#ffc65c"/></g>`;

export default {
  colours: {
    face: '#352a4d',
    red: '#ff8b78',
    back: '#42305c',
    line: '#ffab4c',
    emblem: '#ff9ec0',
    gold: '#ffd166',
    edge: '#786793',
  },
  art: {
    letters,
    // soft ones
    pip: (suit) => shape(SOFT, suit),
    // the petals of a lotus
    ace: () => `<path class="k-line" style="stroke-width:1.2" opacity=".6" d="${PETALS}"/>`,
    // a rabbit, a koi and a dragon
    court: (rank, put) => COURTS[rank](put),
    // lanterns over the lake, and a lotus where the halves meet
    back: (c) =>
      back(
        c,
        twoWay(
          `<path d="M5 64V57C14 52 24 58 34 55S58 57 68 54S80 56 83 55V64Z" fill="#4a2f63"/>${pagoda(17, 1)}${pagoda(73, 0.75)}${pagoda(64, 0.45)}` +
            `${lantern(30, 15, 0.55)}${lantern(73, 13, 0.6)}${lantern(16, 24, 0.8)}${lantern(69, 32, 0.95)}${lantern(43, 32, 1.25)}${lantern(56, 17, 0.7)}${lantern(26, 41, 0.6)}${lantern(9, 41, 0.45)}`
        ) +
          '<path d="M5 64H83" stroke="#ffd9a0" stroke-opacity=".6" stroke-width=".7"/><circle cx="44" cy="64" r="15.5" fill="#2f2247"/><circle cx="44" cy="64" r="15.5" fill="none" stroke="#ffd166" stroke-width="1.1"/>' +
          `<g transform="translate(44 64)">${around(8, '<path d="M0-3C5-6 5.5-10.5 0-14C-5.5-10.5-5-6 0-3Z" fill="#e8689b"/>')}<g transform="rotate(22.5)">${around(8, '<path d="M0-2C3.7-4.5 4-8 0-10.5C-4-8-3.7-4.5 0-2Z" fill="#ffa9c8"/>')}</g><circle r="3.3" fill="#ffd166"/><path d="M0-1.5h.1M1.5 0h.1M0 1.5h.1M-1.5 0h.1" stroke="#b8741f" stroke-width=".8" stroke-linecap="round"/></g>` +
          '<rect x="7.5" y="7.5" width="73" height="113" rx="3" fill="none" stroke="#ffd166" stroke-opacity=".8" stroke-width=".9"/>',
        {
          field: 'url(#dusk)',
          defs: '<linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#2a2048"/><stop offset=".5" stop-color="#a0507c"/><stop offset="1" stop-color="#2a2048"/></linearGradient><linearGradient id="paper" x2="0" y2="1"><stop stop-color="#ff8f3a"/><stop offset=".6" stop-color="#ffb558"/><stop offset="1" stop-color="#ffe7a1"/></linearGradient><radialGradient id="glow"><stop stop-color="#ffb558" stop-opacity=".55"/><stop offset="1" stop-color="#ffb558" stop-opacity="0"/></radialGradient>',
        }
      ),
  },
};
