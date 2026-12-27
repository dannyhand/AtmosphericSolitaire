// Color-safe: road signs, that can be told apart by their shape alone. The jack is on a round
// sign, the queen on a square one and the king on one with eight corners, the red suits have a
// light line in them as well as their colour, and the back says that there's traffic both ways.
import letters from './letters/highway.js';
import { SOFT, back, round, shape, stamp, twoWay } from './kit.js';

// the line in a diamond and in a heart
const INSIDE = [stamp(SOFT[0], 0, 0, 0, 0.66), stamp(SOFT[1], 0, -0.2, 0, 0.68)];

// ---------------- the court ----------------
// the three signs: a plate, and the line along its edge
const PLATES = {
  11: [round(44, 79, 40), round(44, 79, 36)],
  12: [
    'M11 39H77C80.5 39 83 41.5 83 45V113C83 116.5 80.5 119 77 119H11C7.5 119 5 116.5 5 113V45C5 41.5 7.5 39 11 39Z',
    'M12.5 43H75.5C77.5 43 79 44.5 79 46.5V111.5C79 113.5 77.5 115 75.5 115H12.5C10.5 115 9 113.5 9 111.5V46.5C9 44.5 10.5 43 12.5 43Z',
  ],
  13: [
    'M27.5 39H60.5L84 62.5V95.5L60.5 119H27.5L4 95.5V62.5Z',
    'M29.2 43H58.8L80 64.2V93.8L58.8 115H29.2L8 93.8V64.2Z',
  ],
};
// who is on them, without a face, as on every sign: in the card's colour, and what's cut out of that again
const PEOPLE = {
  // with a cap, and a feather on it
  11: [
    `<path d="M34.5 63C34.5 54 40 50 47 50.5C52.5 51 54.5 55 54.5 63Z"/><path d="M48.5 53.5C50.5 48.5 55.5 47 61.5 49.3C60 54.5 57 57.5 53.3 59Z"/><path d="M37 64.5H51.5C51.5 69.5 48.5 72.5 44.3 72.5S37 69.5 37 64.5Z"/><path d="M36 75H52C56 75 58 77 58 81V96C58 99 53.5 99 53.5 96V84H52.5V109.5C52.5 112.5 45 112.5 45 109.5V97H43V109.5C43 112.5 35.5 112.5 35.5 109.5V84H34.5V96C34.5 99 30 99 30 96V81C30 77 32 75 36 75Z"/>`,
    'M48.5 53.5C51.5 54.5 53.2 56.3 53.8 59.5',
  ],
  // with a tiara, in a dress
  12: [
    `<path d="M35.5 59L33 50L39 54L44 46.5L49 54L55 50L52.5 59Z"/><path d="M36.5 60.8H51.5C51.5 66 48.5 69.5 44 69.5S36.5 66 36.5 60.8Z"/><path d="M38 72H50C53.5 72 55.5 73.5 56.5 76.5L62.5 93C63.5 96 59.5 97.5 58.3 94.7L54 84.5L61 103H52.5V110.5C52.5 113.5 46 113.5 46 110.5V103H42V110.5C42 113.5 35.5 113.5 35.5 110.5V103H27L34 84.5L29.7 94.7C28.5 97.5 24.5 96 25.5 93L31.5 76.5C32.5 73.5 34.5 72 38 72Z"/>`,
    'M35.6 80L30 94.2M52.4 80L58 94.2',
  ],
  // with a crown, in a cloak
  13: [
    `<path d="M34 60V48.5L39.2 53.5L44 46.5L48.8 53.5L54 48.5V60Z"/><path d="M35.5 61.8H52.5C52.5 67.5 49 71.5 44 71.5S35.5 67.5 35.5 61.8Z"/><path d="M36 74H52C57.5 74 60 76.5 60.7 81L63.5 104.5H53.5V109C53.5 112.5 46 112.5 46 109V104.5H42V109C42 112.5 34.5 112.5 34.5 109V104.5H24.5L27.3 81C28 76.5 30.5 74 36 74Z"/>`,
    'M35.3 84L32.5 104.5M52.7 84L55.5 104.5',
  ],
};
// where the suit is on them, and how large
const HEARTS = { 11: [44, 87, 12], 12: [44, 91, 13], 13: [44, 91, 14.5] };

export default {
  colours: {
    face: '#ffffff',
    ink: '#111418',
    red: '#b34a00',
    back: '#0072b2',
    line: '#ffffff',
    emblem: '#e69f00',
    gold: '#e69f00',
  },
  art: {
    letters,
    // a line in the red ones, so that they aren't only another colour
    pip: (suit, place) =>
      shape(SOFT, suit) +
      (suit < 2 && place !== 'court'
        ? `<g class="k-cut"><path class="k-line" style="stroke-width:1.7" d="${INSIDE[suit]}"/></g>`
        : ''),
    // a sign with nothing on it but the suit
    ace: () =>
      '<circle class="k-line" r="33" style="stroke-width:5"/><circle class="k-line" r="28.3" style="stroke-width:1.3"/>',
    // the signs (without the grey behind them)
    court: (rank, put) => {
      const [plate, line] = PLATES[rank];
      const [person, cut] = PEOPLE[rank];
      return `<g class="k-cut"><path d="M8 37H80V121H8Z"/></g><path d="${plate}"/><g class="k-cut"><path class="k-line" style="stroke-width:1.7" d="${line}"/>${person}</g><path class="k-line" style="stroke-width:1.5" d="${cut}"/>${put(...HEARTS[rank])}`;
    },
    // both ways
    back: (c) =>
      back(
        c,
        '<rect x="9" y="19" width="70" height="90" rx="6" fill="none" stroke="#fff" stroke-width="2.5"/>' +
          twoWay('<path d="M29 31L41.5 47.5H34.5V97H23.5V47.5H16.5Z" fill="#fff"/>', 'arrow') +
          twoWay(
            '<path d="M3 3H85V15H3Z" fill="#e69f00"/><path d="M6 5L12 10L6 15H10.5L16.5 10L10.5 5ZM18 5L24 10L18 15H22.5L28.5 10L22.5 5ZM30 5L36 10L30 15H34.5L40.5 10L34.5 5ZM82 5L76 10L82 15H77.5L71.5 10L77.5 5ZM70 5L64 10L70 15H65.5L59.5 10L65.5 5ZM58 5L52 10L58 15H53.5L47.5 10L53.5 5Z" fill="#111418"/>',
            'edge'
          )
      ),
  },
};
