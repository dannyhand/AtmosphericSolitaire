// Circuit: a chip on a green board, with gold contacts along the edges. The court is a
// resistor, a light-emitting diode and a chip, and the ranks are on a segment display.
import { SOFT, around, back, hat, shape, twoWay } from './kit.js';

// ---------------- the segment display ----------------
const [WIDE, TALL, THICK] = [13.5, 22, 3.4];
const [LEFT, RIGHT, UP, DOWN] = [THICK / 2, WIDE - THICK / 2, -TALL + THICK / 2, -THICK / 2];
const MID = -TALL / 2;
/** A list of points as a closed path. */
const shut = (points) => `M${points.map((p) => p.map((v) => +v.toFixed(1)).join(' ')).join('L')}Z`;
/** A segment between two corners of the display, with pointed ends. */
function segment(x1, y1, x2, y2) {
  const h = THICK / 2;
  const gap = 0.35;
  return y1 === y2
    ? shut([
        [x1 + gap, y1],
        [x1 + gap + h, y1 - h],
        [x2 - gap - h, y1 - h],
        [x2 - gap, y1],
        [x2 - gap - h, y1 + h],
        [x1 + gap + h, y1 + h],
      ])
    : shut([
        [x1, y1 + gap],
        [x1 + h, y1 + gap + h],
        [x1 + h, y2 - gap - h],
        [x1, y2 - gap],
        [x1 - h, y2 - gap - h],
        [x1 - h, y1 + gap + h],
      ]);
}
const SEGMENTS = {
  a: segment(LEFT, UP, RIGHT, UP),
  b: segment(RIGHT, UP, RIGHT, MID),
  c: segment(RIGHT, MID, RIGHT, DOWN),
  d: segment(LEFT, DOWN, RIGHT, DOWN),
  e: segment(LEFT, MID, LEFT, DOWN),
  f: segment(LEFT, UP, LEFT, MID),
  g: segment(LEFT, MID, RIGHT, MID),
  // slanting ones, for the letters (an A in the usual ones would look too much like an 8)
  l:
    shut([
      [-0.5, 0],
      [2.9, 0],
      [5, -7],
      [1.9, -7],
    ]) +
    shut([
      [2.2, -8],
      [5.3, -8],
      [8.3, -18],
      [6.6, -22],
    ]),
  r:
    shut([
      [12.3, 0],
      [15.7, 0],
      [13.3, -8],
      [10, -8],
    ]) +
    shut([
      [9.7, -9],
      [13, -9],
      [9, -22],
      [7.3, -22],
      [7.3, -17],
    ]),
  m: segment(3.6, -5.2, 11.8, -5.2),

  q: shut([
    [6.5, -8.3],
    [10.3, -8.3],
    [WIDE + 0.6, 0.9],
    [WIDE - 3.4, 0.9],
  ]),
  k: shut([
    [3.9, -10],
    [9.3, -TALL],
    [WIDE, -TALL],
    [8.1, -11],
    [WIDE, 0],
    [9.3, 0],
  ]),
};
const LIT = {
  A: 'lrm',
  2: 'abged',
  3: 'abgcd',
  4: 'fgbc',
  5: 'afgcd',
  6: 'afgecd',
  7: 'abc',
  8: 'abcdefg',
  9: 'abcdfg',
  0: 'abcdef',
  J: 'bcde',
  Q: 'abcdefq',
  K: 'fek',
  1: 'bc',
};
// each rank: how far it is to the next, its lit segments, and the unlit ones behind them
const letters = Object.fromEntries(
  Object.entries(LIT).map(([rank, lit]) => {
    /** These segments, as one path. */
    const all = (names) => [...names].map((s) => SEGMENTS[s]).join('');
    const unlit = 'AK'.includes(rank) ? '' : [...'abcdefg'].filter((s) => !lit.includes(s));
    return [rank, [WIDE + 2, all(lit), all(unlit)]];
  })
);

// ---------------- the court ----------------
/** A ring of solder with its hole, at x, y. */
const pad = (x, y, r = 4.5) =>
  `<g class="k-gold"><circle cx="${x}" cy="${y}" r="${r}" fill="currentColor"/></g><circle class="k-cut" fill="currentColor" cx="${x}" cy="${y}" r="${(r * 0.35).toFixed(1)}"/>`;
const COURTS = {
  // a resistor
  11: (put) =>
    `<path class="k-line k-soft" style="stroke-width:1.7" d="M11 106V113.5H29L34 118.5M77 106V113.5H59L54 118.5M11 50V44H19M77 50V44H69"/><path class="k-line" style="stroke-width:3.2" d="M21 78H11V104M67 78H77V104"/>${pad(11, 105)}${pad(77, 105)}` +
    '<path class="k-edge" d="M19.5 70C19.5 65 23 62.5 27.5 62.5C32 62.5 33.5 65 37.5 65H50.5C54.5 65 56 62.5 60.5 62.5C65 62.5 68.5 65 68.5 70V86C68.5 91 65 93.5 60.5 93.5C56 93.5 54.5 91 50.5 91H37.5C33.5 91 32 93.5 27.5 93.5C23 93.5 19.5 91 19.5 86Z"/>' +
    '<g class="k-cut"><path d="M24 63.2L27.5 62.5V93.5L24 92.8ZM60.5 62.5L64 63.2V92.8L60.5 93.5Z"/><path class="k-soft" d="M55.5 63.7L57.7 62.9V93.1L55.5 92.3Z"/><circle cx="37.5" cy="75.5" r="3"/><circle cx="49.5" cy="75.5" r="3"/><path class="k-line" d="M39.5 82.5Q43.5 86.5 47.5 82.5"/></g><circle cx="38.4" cy="74.5" r="1.1"/><circle cx="50.4" cy="74.5" r="1.1"/>' +
    `${put(44, 106, 18)}${hat(11, 43.5, 66, 1, -4)}`,
  // a light-emitting diode
  12: (put) =>
    '<g class="k-gold"><path class="k-line" style="stroke-width:2.6" d="M17.5 73H10M19.5 60.5L13 56.5M19.5 85.5L13 89.5M70.5 73H78M68.5 60.5L75 56.5M68.5 85.5L75 89.5"/></g>' +
    `<path class="k-line" style="stroke-width:3.2" d="M36 95V112M52 95V112"/>${pad(36, 113.5, 4)}${pad(52, 113.5, 4)}<path class="k-line k-soft" style="stroke-width:1.7" d="M32 113.5H22L16 107.5M56 113.5H66L72 107.5"/>` +
    '<path d="M26 91V70C26 58.5 34 51.5 44 51.5S62 58.5 62 70V91Z"/><rect class="k-edge" x="21.5" y="89.5" width="45" height="8" rx="2.5"/>' +
    '<g class="k-cut"><circle cx="36" cy="66" r="3.2"/><circle cx="52" cy="66" r="3.2"/><path class="k-line" style="stroke-width:1.2" d="M33.2 64.5L30.8 63.3M34 63L32.3 61M54.8 64.5L57.2 63.3M54 63L55.7 61"/><path class="k-line" style="stroke-width:1.7" d="M41 70.5Q44 73.3 47 70.5"/><path class="k-line k-soft" d="M30 80V73"/>' +
    `${put(44, 81.2, 10.7)}</g><circle cx="37" cy="64.9" r="1.2"/><circle cx="53" cy="64.9" r="1.2"/>${hat(12, 44, 55.2, 0.88)}`,
  // a chip
  13: (put) => {
    const pins = [-16, -8, 0, 8, 16];
    return (
      `<path class="k-line k-soft" style="stroke-width:1.7" d="M15 90H11V108L18 115M15 98V103M73 90H77V108L70 115M36 113V117M52 113V117"/><path d="${pins
        .flatMap((p) => [
          `M${41.8 + p} 52h4.4v9h-4.4Z`,
          `M${41.8 + p} 103h4.4v9.5h-4.4Z`,
          `M13.5 ${79.8 + p}h9.5v4.4h-9.5Z`,
          `M65 ${79.8 + p}h9.5v4.4h-9.5Z`,
        ])
        .join('')}"/>` +
      '<rect class="k-edge" x="21.5" y="59.5" width="45" height="45" rx="4"/><g class="k-cut"><rect class="k-line k-soft" style="stroke-width:1.2" x="25" y="63" width="38" height="38" rx="2"/><circle class="k-soft" cx="29.5" cy="67.5" r="1.9"/>' +
      '<path d="M32.5 70.5H38.5V78H32.5ZM49.5 70.5H55.5V78H49.5ZM35.5 81H38.5V83.3H49.5V81H52.5V86.3H35.5Z"/>' +
      `${put(44, 94, 11)}</g><path d="M36 71.5H37.8V73.5H36ZM53 71.5H54.8V73.5H53Z"/>${hat(13, 44, 61, 0.98)}`
    );
  },
};

// ---------------- the back ----------------
// the gold contacts along the edge, each at this x
const CONTACTS = Array.from({ length: 12 }, (_, i) => +(8.8 + i * 6.4).toFixed(1));
/** A ring where a trace goes through the board. */
const hole = (x, y) =>
  `<circle cx="${x}" cy="${y}" r="1.9" fill="#e7bd59"/><circle cx="${x}" cy="${y}" r=".8" fill="#08301a"/>`;

export default {
  colours: {
    face: '#11201a',
    red: '#ff7f70',
    back: '#0f4a2a',
    line: '#7dff5a',
    emblem: '#ffb547',
    gold: '#ffc95c',
    edge: '#4d705b',
  },
  art: {
    letters,
    // soft ones
    pip: (suit) => shape(SOFT, suit),
    // traces going out to the holes around it
    ace: () =>
      `<g class="k-line" opacity=".6" style="stroke-width:1.5"><circle r="26.5"/>${around(8, '<path d="M0-26.5V-31"/><circle cy="-33" r="2"/>')}${around(8, '<path d="M0-26.5V-29.5" transform="rotate(22.5)"/>')}</g>`,
    // a resistor, a diode and a chip
    court: (rank, put) => COURTS[rank](put),
    // the board: the chip in the middle, its traces, and parts between them
    back: (c) =>
      back(
        c,
        twoWay(
          '<g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="M34 47V40L28 34V14M38 47V38.5L34.4 34.9V14M46 47V36L47.2 34.8V14M54 47V40L60 34V14M27 54H20L15.2 49.2V14M61 58H71L79.2 49.8V14M27 62H13M61 62H75M21.6 47V34M66.4 47V44" stroke="#2f9455" stroke-width="1.5"/>' +
            '<path d="M42 47V36L40.8 34.8V14M27 58H17L8.8 49.8V14M50 47V38.5L53.6 34.9V14M61 54H68L72.8 49.2V14" stroke="#6fe07f" stroke-width="1.5"/></g>' +
            `${hole(11.5, 62)}${hole(76.5, 62)}${hole(21.6, 48.5)}${hole(66.4, 48.5)}` +
            // two capacitors, a resistor and a light
            '<g transform="translate(21.6 27.5)"><rect x="-3" y="-5.5" width="6" height="11" rx=".7" fill="#c79560"/><path d="M-3-5.5H3V-3H-3ZM-3 3H3V5.5H-3Z" fill="#e4e8ea"/></g><g transform="translate(66.4 24)"><rect x="-3" y="-5.5" width="6" height="11" rx=".7" fill="#1b2024"/><path d="M-3-5.5H3V-3H-3ZM-3 3H3V5.5H-3Z" fill="#e4e8ea"/><path d="M-1.3-1H1.3M-1.3 1H1.3" stroke="#9aa5aa" stroke-width=".7"/></g>' +
            '<circle cx="66.4" cy="39" r="7" fill="url(#lit)"/><rect x="64" y="36" width="4.8" height="6" rx="1" fill="#d8ffd0"/><rect x="65.2" y="37.2" width="2.4" height="3.6" rx=".6" fill="#7dff5a"/>' +
            `<path d="${CONTACTS.map((x) => `M${(x - 2.2).toFixed(1)} 5h4.4v8.7a.8 .8 0 0 1-.8 .8h-2.8a.8 .8 0 0 1-.8-.8Z`).join('')}" fill="#e7bd59"/><path d="${CONTACTS.map((x) => `M${(x - 1).toFixed(1)} 6V13`).join('')}" stroke="#fff0bf" stroke-width=".8" stroke-linecap="round"/>` +
            `<path d="${[34, 38, 42, 46, 50, 54].map((x) => `M${x - 1.1} 45.5h2.2v5h-2.2Z`).join('')}${[54, 58, 62].map((y) => `M25.5 ${y - 1.1}h5v2.2h-5ZM57.5 ${y - 1.1}h5v2.2h-5Z`).join('')}" fill="#dfe4e6"/>`
        ) +
          // the chip
          '<rect x="29.5" y="49.5" width="29" height="29" rx="2" fill="#161c20" stroke="#36414a" stroke-width=".9"/><circle cx="44" cy="64" r="13" fill="url(#lit)" opacity=".7"/>' +
          '<g fill="none" stroke="#9dff80" stroke-width="1.1"><circle cx="44" cy="64" r="8.5"/><path d="M40.5 60.5H47.5V67.5H40.5Z"/></g><g fill="#161c20" stroke="#9dff80" stroke-width="1.1"><circle cx="40.5" cy="60.5" r="1.7"/><circle cx="47.5" cy="60.5" r="1.7"/><circle cx="47.5" cy="67.5" r="1.7"/><circle cx="40.5" cy="67.5" r="1.7"/></g>',
        {
          field: 'url(#board)',
          defs: '<linearGradient id="board" x2="0" y2="1"><stop stop-color="#0d3f24"/><stop offset=".5" stop-color="#14653a"/><stop offset="1" stop-color="#0d3f24"/></linearGradient><radialGradient id="lit"><stop stop-color="#7dff5a" stop-opacity=".7"/><stop offset="1" stop-color="#7dff5a" stop-opacity="0"/></radialGradient>',
        }
      ),
  },
};
