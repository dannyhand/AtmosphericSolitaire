// Neon Yellow: a pinball table. The court is the ball, a bumper and the whole machine, the
// suits have a bolt of lightning cut out of them, and the lights of the table stand around
// the aces and along the edges of the back.
import letters from './letters/arcade.js';
import { SOFT, back, both, hat, round, stamp, twoWay } from './kit.js';

// the lettering's own Q has so short a tail that it looks like a 0 here: this is a 0 with a long one
const Q = [letters.Q[0], `${letters[0][1]}M11.5-10.5L16-10.5L22.8 .8L17.6 .8Z`];

// a bolt of lightning around 0,0: the same upside down
const BOLT = 'M3.6-10L-5.6 1.9L-.7 1.9L-3.6 10L5.6-1.9L.7-1.9Z';
// the suits, each with a bolt cut out of it, a bit higher or lower
const SUITS = SOFT.map((d, suit) => d + stamp(BOLT, 0, [0, 0.4, -0.4, -1.3][suit], 0, 0.76));
// a light of the table, 0,0 being the middle of its foot
const LIGHT = 'M-4 0L-4.7-5.5L0-9.5L4.7-5.5L4 0Z';
/** Those of the ring that has 14 lights, `r` from its middle, that `on(i)` picks. */
const ring = (r, size, on) =>
  Array.from({ length: 14 }, (_, i) => {
    const a = (i * Math.PI) / 7;
    return on(i) ? stamp(LIGHT, Math.sin(a) * r, -Math.cos(a) * r, (i * 360) / 14, size) : '';
  }).join('');
const LIT = ring(26.5, 0.95, (i) => i % 7 < 3 && i % 7 !== 1);
const UNLIT = ring(26.5, 0.95, (i) => !(i % 7 < 3 && i % 7 !== 1));

// ---------------- the court ----------------
// the little lamps on the bumper's rim
const BUMPER = [200, 220, 240, 260, 280, 300, 320, 340]
  .map((deg) => {
    const a = (deg * Math.PI) / 180;
    return round(44 + Math.cos(a) * 30.5, 71.7 - Math.sin(a) * 11.5, 1.3);
  })
  .join('');
const COURTS = {
  // the ball
  11: (put) =>
    '<path class="k-line k-soft" style="stroke-width:2.4" d="M14 63L22 69M8.5 74L17 78M7 86.5L15.5 88"/>' +
    '<circle class="k-edge" cx="47" cy="86" r="25.5"/>' +
    `<g class="k-cut"><path class="k-soft" d="M26.5 84C27 73.5 35 65.5 45 65C36.5 69 31 76 30.5 85C30.3 88 26.5 87.5 26.5 84ZM68 76C73 88.5 67 103.5 53.5 107.5C64 101 69.5 89 68 76Z"/><circle cx="39.5" cy="79.5" r="3.7"/><circle cx="57.5" cy="79.5" r="3.7"/><path d="M40.5 86.5H56.5C56 91.5 53 94 48.5 94C44 94 41 91.5 40.5 86.5Z"/>${put(49, 101.8, 11.8)}</g><circle cx="40.8" cy="78.2" r="1.3"/><circle cx="58.8" cy="78.2" r="1.3"/>` +
    `<path class="k-edge" d="M14 103.5C17.5 102.5 20.5 103.5 23.5 105.5L55 113.5C58.5 114.5 58 119.5 54.5 119.5H15C10.5 119.5 7.5 116 7.5 111.8C7.5 108 10 104.5 14 103.5Z"/><g class="k-cut"><circle cx="15.5" cy="111.5" r="3"/></g>${hat(11, 46, 63.5, 0.98, -5)}`,
  // a bumper
  12: (put) =>
    '<path class="k-line k-soft" style="stroke-width:2.2" d="M15 89L8 86.5M14 96H6.5M73 89L80 86.5M74 96H81.5"/>' +
    '<path d="M29 112H59V119.5H29Z"/><path class="k-edge" d="M14 107C14 102 27 98.5 44 98.5S74 102 74 107S61 115.5 44 115.5S14 112 14 107Z"/><path class="k-edge" d="M24 78H64V103C64 105.5 55 107.5 44 107.5S24 105.5 24 103Z"/>' +
    `<path class="k-edge" d="M9 73C9 64 24 57.5 44 57.5S79 64 79 73C79 80.5 64 86 44 86S9 80.5 9 73Z"/>` +
    `<g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.4" d="M18 71.5C18 66 29 62 44 62S70 66 70 71.5S59 81 44 81S18 77 18 71.5Z"/><path d="${BUMPER}"/>${put(44, 71.5, 15.5)}` +
    `${both('<path class="k-line" style="stroke-width:2.2" d="M29.5 92Q34 96.5 38.5 92"/><path class="k-line" style="stroke-width:1.4" d="M29.8 92.5L27.5 94.3M32 94.3L30.8 96.7"/>')}<path class="k-line" style="stroke-width:1.9" d="M40.5 99Q44 102 47.5 99"/></g>${hat(12, 44, 60.5, 1.02)}`,
  // the pinball machine
  13: (put) =>
    `${both('<path d="M12 112H18V119.5H13.5Z"/>')}<path class="k-soft" d="M22 108H66V119.5H63L61 113H27L25 119.5H22Z"/>` +
    '<path class="k-edge" d="M23 84H65L79 107.5V113C79 114.5 78 115.5 76.5 115.5H11.5C10 115.5 9 114.5 9 113V107.5Z"/><g class="k-cut"><path d="M27.5 87.5H60.5L72 106.5H16Z"/><path class="k-line k-soft" style="stroke-width:1.3" d="M13 110.5H75"/></g>' +
    `<path d="M22 103.5L24.5 99.5L35.5 103.8C37 104.5 36.5 106.5 35 106.5H23.5ZM66 103.5L63.5 99.5L52.5 103.8C51 104.5 51.5 106.5 53 106.5H64.5Z"/>${put(44, 96, 14)}${both('<circle class="k-line" style="stroke-width:1.5" cx="31" cy="93" r="2.5"/>')}` +
    '<path class="k-edge" d="M24 57H64C66 57 67.5 58.5 67.5 60.5V82.5C67.5 84.5 66 86 64 86H24C22 86 20.5 84.5 20.5 82.5V60.5C20.5 58.5 22 57 24 57Z"/>' +
    `<g class="k-cut"><path d="M27 61.5H61C62.2 61.5 63 62.3 63 63.5V71C63 72.2 62.2 73 61 73H27C25.8 73 25 72.2 25 71V63.5C25 62.3 25.8 61.5 27 61.5Z"/><path d="M44 77.3C41 74 33.5 74.3 28.5 80C34 83.7 41 83 44 80.3C47 83 54 83.7 59.5 80C54.5 74.3 47 74 44 77.3Z"/></g>${both('<circle cx="34.5" cy="67.3" r="4"/>')}<g class="k-cut"><circle cx="35.5" cy="67.8" r="1.7"/><circle cx="52.5" cy="67.8" r="1.7"/></g>${hat(13, 44, 59, 0.94)}`,
};

// ---------------- the back ----------------
const [YELLOW, CYAN, ORANGE] = ['#ffe81a', '#4dfff3', '#ff9a2e'];
/** A bumper of the table, from above. */
const bumper = (x, y, r, colour) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#1f1c08" stroke="${colour}" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="${r - 3}" fill="none" stroke="${colour}" stroke-width=".9"/><path d="${stamp(BOLT, x, y, 0, (r - 3.5) / 11)}" fill="${colour}"/>`;
// the lights along the edge: which are on
const EDGE = [YELLOW, CYAN, '#6b6320', YELLOW, ORANGE, YELLOW, '#6b6320', CYAN, YELLOW]
  .map((colour, i) => `<path d="${stamp(LIGHT, 12 + i * 8, 13.6, 0, 0.72)}" fill="${colour}"/>`)
  .join('');

export default {
  colours: {
    face: '#171505',
    ink: '#fffad0',
    red: '#ff8270',
    back: '#131103',
    line: YELLOW,
    emblem: CYAN,
    gold: '#ffc825',
    edge: '#b8a90f',
  },
  art: {
    letters: { ...letters, Q },
    // with a bolt of lightning
    pip: (suit) => `<path class="pip" fill-rule="evenodd" d="${SUITS[suit]}"/>`,
    // the lights of the table, some of them on
    ace: () => `<path opacity=".75" d="${LIT}"/><path opacity=".3" d="${UNLIT}"/>`,
    // the ball, a bumper and the machine
    court: (rank, put) => COURTS[rank](put),
    // the table
    back: (c) =>
      back(
        c,
        '<rect x="3" y="3" width="82" height="122" fill="url(#table)"/>' +
          twoWay(
            `<path d="M44 64L20 128H32ZM44 64L42 128H54ZM44 64L68 128H82ZM44 64L3 96V112ZM44 64L85 86V104Z" fill="#fff36b" opacity=".07"/>` +
              `<path d="M3 3H85V15.5H3Z" fill="#131103"/>${EDGE}<path d="M3 15.7H85" stroke="${YELLOW}" stroke-width="1.3"/>` +
              // the lanes and the flippers
              `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 40V27L26 20.5M79.5 40V27L62 20.5" stroke="${CYAN}" stroke-width="1.4"/><path d="M14.5 41.5V31L23 41.5ZM73.5 41.5V31L65 41.5Z" stroke="${ORANGE}" stroke-width="1.4" fill="#33200a"/></g>` +
              `<path d="M23.5 24.8C22.3 22.5 24 19.9 26.5 20.3L39 23.6C40.8 24.2 40.5 26.6 38.7 26.6L26.5 26.7C25.2 26.7 24.1 26 23.5 24.8ZM64.5 24.8C65.7 22.5 64 19.9 61.5 20.3L49 23.6C47.2 24.2 47.5 26.6 49.3 26.6L61.5 26.7C62.8 26.7 63.9 26 64.5 24.8Z" fill="#2b2607" stroke="${YELLOW}" stroke-width="1.3" stroke-linejoin="round"/>` +
              bumper(14.5, 54, 7.5, YELLOW) +
              bumper(73.5, 54, 7.5, CYAN) +
              '<circle cx="44" cy="31.5" r="3.4" fill="#e8ecf2"/><circle cx="42.9" cy="30.3" r="1.1" fill="#fff"/><path d="M38.5 29.5h.1M36 33.5h.1M49.5 29.5h.1M52 33.5h.1" stroke="#ff9a2e" stroke-width="1.5" stroke-linecap="round"/>',
            'table-half'
          ) +
          `<circle cx="44" cy="64" r="21.5" fill="#1b1806" stroke="${CYAN}" stroke-width="1.5"/><g transform="translate(44 64)"><path d="${ring(12.8, 0.62, (i) => i % 7 < 3)}" fill="${CYAN}"/><path d="${ring(12.8, 0.62, (i) => i % 7 > 2)}" fill="#5c5518"/><circle r="11" fill="#2b2607" stroke="${YELLOW}" stroke-width="1.5"/><path d="${stamp(BOLT, 0, 0, 0, 0.86)}" fill="${YELLOW}"/></g>`,
        {
          defs: '<radialGradient id="table" gradientUnits="userSpaceOnUse" cx="44" cy="64" r="64"><stop stop-color="#4a430c"/><stop offset=".65" stop-color="#262208"/><stop offset="1" stop-color="#131103"/></radialGradient>',
        }
      ),
  },
};
