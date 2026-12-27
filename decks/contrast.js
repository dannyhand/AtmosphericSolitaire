// High contrast: as large and as plain as can be, for people who don't see well. The ranks
// and the suits in the corners are larger than in any other deck. The court are the letters
// themselves, in their hats, with the suit in the middle of them, and the back is two
// thick lines and three dots.
import letters from './letters/legible.js';
import { SOFT, hat, round, shape } from './kit.js';

/** A letter of the court: one thick line, with two eyes in it. */
const letter = (line, eyes) =>
  `<path class="k-line" style="stroke-width:14.5" d="${line}"/><path class="k-cut k-line" style="stroke-width:5" d="${eyes}"/>`;
// a cap whose feather is as bright as itself (it's half see-through in the other decks)
const CAP =
  '<g class="k-gold" transform="translate(57.5 64) rotate(-2)"><path d="M5-9C8-17 16-23 26-23C25-15 18-8 9-5Z"/><path class="k-edge" d="M-15 .5C-19-5-14-12.5-4-13C7-13.5 15-9 16-3C16.3 0 14 1 10 .8C2 .4-7-.6-15 .5Z"/></g>';
const COURTS = {
  // J, with the suit over its hook
  11: (put) =>
    `${letter('M58 67V95C58 107 50 112 40.5 112C31 112 24.5 107 22.5 98', 'M54.5 79h.01M61.5 79h.01')}${put(31.5, 75, 27)}${CAP}`,
  // Q, around it
  12: (put) =>
    `${letter('M44 65A22.5 22.5 0 0 1 44 110A22.5 22.5 0 0 1 44 65ZM62 104.5L69.5 112.5', 'M35.5 67h.01M52.5 67h.01')}${put(44, 88, 23)}${hat(12, 44, 62.2, 1)}`,
  // K, with the suit in its arms
  13: (put) =>
    `${letter('M21.5 67V112M53 67L28 91L54 112', 'M18 80.5h.01M25 80.5h.01')}${put(67, 88.5, 23)}${hat(13, 38, 63, 1.15)}`,
};

export default {
  colours: {
    face: '#000000',
    ink: '#ffffff',
    red: '#ff6b5e',
    back: '#000000',
    line: '#ffe600',
    emblem: '#ffe600',
    gold: '#ffe600',
    edge: '#ffffff',
  },
  art: {
    letters,
    // large ones
    pip: (suit, place) =>
      `<g transform="scale(${{ middle: 1.2, corner: 1.36, court: 1 }[place]})">${shape(SOFT, suit)}</g>`,
    // a thick ring
    ace: () => '<circle class="k-line" r="32" style="stroke-width:5"/>',
    // the letters (on black, without the grey behind them)
    court: (rank, put) => `<g class="k-cut"><path d="M8 37H80V121H8Z"/></g>${COURTS[rank](put)}`,
    // two thick lines and three dots
    back: (c) =>
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 128"><rect width="88" height="128" fill="${c.face}"/><g fill="none" stroke="${c.line}" stroke-width="5"><rect x="8.5" y="8.5" width="71" height="111" rx="8"/><rect x="18.5" y="18.5" width="51" height="91" rx="5"/></g><path d="${[41, 64, 87].map((y) => round(44, y, 8.5)).join('')}" fill="${c.line}"/></svg>`,
  },
};
