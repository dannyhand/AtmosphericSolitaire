// Dunes: a caravan on the crest of a dune, twice, around a star of tiles. The court is
// a fennec, a cobra and a camel, and the aces lie in a star with eight points.
import letters from './letters/desert.js';
import { SOFT, around, back, hat, ribbon, shape, star, twoWay } from './kit.js';

// a camel, on the king's card and small in the caravan: its body, and the legs on its other side
const CAMEL =
  'M8.5 68.5C8 65 12.5 63 16.5 62.5C17.5 59.5 20.5 58 24 58.3C28.7 58.8 31.5 62 31.5 66.5C31.5 73 30 79 34 83C37 85.5 40.5 80 43.5 73.5C46.5 67 51 62 56 62S64 67 67 72.5C71.5 75.5 75.5 80 76 87.5C76.3 92.5 75 97 74.5 103L75.5 118H69.5L66.5 101.5C62 99 52 98.5 46.5 100L44.5 118H38.5L36.5 98.5C30 96.5 24 89.5 22.5 81.5C21.5 77 21 75 17 74.5C12.5 74 9 72 8.5 68.5Z';
const FAR_LEGS = 'M48.5 98L51.5 118H57L56 97ZM60 97L61.5 118H67L67 98Z';
const TAIL = ribbon([
  [56, 115, 4],
  [68, 114, 6.5],
  [77, 104.5, 6.5],
  [77.5, 92, 5],
  [73, 84, 0.8],
]);
const TIP = ribbon([
  [78, 97, 5.8],
  [77.5, 90.5, 4.6],
  [73, 84, 0.8],
]);
const SNAKE_TAIL = ribbon([
  [62, 112, 4.5],
  [74, 108, 3.4],
  [79, 99, 2.2],
  [76.5, 91, 0.7],
]);

const EAR =
  '<path d="M28 78C17 69.5 9.5 55 12 42.5C25 45.5 38 55 43 65.5Z"/><path class="k-cut k-soft" d="M27 71C20 64 15.5 55.5 16 48.5C24.5 51.5 33 58 37 65Z"/>';
const COURTS = {
  // a fennec
  11: (put) =>
    `<path d="${TAIL}"/><path class="k-cut k-soft" d="${TIP}"/><path d="M44 92C55 94 61.5 105 61.5 118.5H26.5C26.5 105 33 94 44 92Z"/>${EAR}<g transform="matrix(-1 0 0 1 88 0)">${EAR}</g>` +
    '<path class="k-edge" d="M44 62C55 62 62.5 69.5 62.5 78.5C62.5 87 53 94 44 96.5C35 94 25.5 87 25.5 78.5C25.5 69.5 33 62 44 62Z"/><path class="k-cut" opacity=".5" d="M44 95.2C36 92.8 28 86.5 27 80C33 79 39.5 82.5 41.5 88.5H46.5C48.5 82.5 55 79 61 80C60 86.5 52 92.8 44 95.2Z"/>' +
    '<g class="k-cut"><circle cx="35.5" cy="76" r="3.9"/><circle cx="52.5" cy="76" r="3.9"/></g><path d="M41 88.2H47C47 91 45.5 92.3 44 92.3S41 91 41 88.2Z"/>' +
    `<g class="k-cut">${put(44, 107.5, 14.5)}</g><circle cx="36" cy="75.5" r="2.1"/><circle cx="52" cy="75.5" r="2.1"/><path class="k-cut" fill="currentColor" d="M36.8 74a.7 .7 0 1 0 .1 0ZM52.8 74a.7 .7 0 1 0 .1 0Z"/>${hat(11, 41.5, 66, 0.6, -14)}`,
  // a cobra
  12: (put) =>
    `<path d="${SNAKE_TAIL}"/><rect x="13" y="104.5" width="57" height="14" rx="7"/><rect class="k-edge" x="18.5" y="95" width="47" height="13" rx="6.5"/><path class="k-cut k-line k-soft" style="stroke-width:1.5" d="M27 105V107.5M34 106.5V108M20.5 115V117M28 116.5V118M55 106.5V108M62 105V107.5M57 116.5V118M65 115V117"/>` +
    '<path class="k-edge" d="M36 101C36 95 16 91 15.5 76.5C15.3 66.5 28 64 44 64S72.7 66.5 72.5 76.5C72 91 52 95 52 101Z"/><path class="k-cut k-soft" d="M20.5 77C20.5 71.5 25 69.5 30 69C27 74 27.5 82 32 88.5C25.5 86.5 20.5 82.5 20.5 77ZM67.5 77C67.5 71.5 63 69.5 58 69C61 74 60.5 82 56 88.5C62.5 86.5 67.5 82.5 67.5 77Z"/>' +
    '<path class="k-edge" d="M44 55.5C53.5 55.5 59 61.5 59 68.5C59 75.5 53 80 44 80S29 75.5 29 68.5C29 61.5 34.5 55.5 44 55.5Z"/><g class="k-cut"><circle cx="37.5" cy="67" r="3.3"/><circle cx="50.5" cy="67" r="3.3"/><path class="k-line" style="stroke-width:1.3" d="M34.5 65.5L31.9 64.3M35.4 64L33.6 61.8M53.5 65.5L56.1 64.3M52.6 64L54.4 61.8"/><path class="k-line" style="stroke-width:1.8" d="M39.5 73.5Q44 77 48.5 73.5"/>' +
    `${put(44, 91.5, 14)}</g><g class="k-gold"><path class="k-line" style="stroke-width:1.5" d="M44 76V80.5L41.7 83M44 80.5L46.3 83"/></g><circle cx="38.2" cy="67" r="1.5"/><circle cx="51.2" cy="67" r="1.5"/>${hat(12, 44, 59, 0.84)}`,
  // a camel
  13: (put) =>
    `<path class="k-soft" d="${FAR_LEGS}"/><path class="k-line" style="stroke-width:2.2" d="M75.5 86C79 90 79.5 95.5 78 100.5"/><path d="M27.5 59.5L32.5 55.5L32 62.5Z"/><path d="${CAMEL}"/>` +
    '<g class="k-cut"><path d="M44.5 72C48.5 63.5 63 63 67 72L70.5 93H42.5Z"/><circle cx="21.5" cy="66" r="2.6"/><path class="k-line" style="stroke-width:1.2" d="M19.3 64.2L17 63.2"/><path class="k-line" style="stroke-width:1.5" d="M10.5 70.5Q14.5 72.3 18 70.3"/></g><circle cx="21" cy="66.3" r="1.2"/><path class="k-line k-soft" style="stroke-width:1.3" d="M46.5 73.5C50.5 66 61 66 65 73.5L67.8 90H45Z"/>' +
    `<g class="k-gold"><path class="k-line" style="stroke-width:2.6" stroke-dasharray="1.2 3.3" d="M44 94.8H70"/></g>${put(56.5, 80.5, 15)}${hat(13, 24.5, 59.5, 0.7, -6)}`,
};

// ---------------- the back ----------------
const [SEA, CREAM, CLAY, GOLD] = ['#14808c', '#fdeccb', '#c2571f', '#f2b84b'];
/** One tile of the band along the edge, around 0,0. */
const tile = (x) =>
  `<g transform="translate(${x} 9)"><path d="${star(8, 4.3, 3.2)}" fill="${CREAM}"/><path d="${star(8, 2.3, 1.7)}" fill="${CLAY}"/></g><path d="M${x + 4.9} 6L${x + 7.1} 9L${x + 4.9} 12L${x + 2.7} 9Z" fill="${GOLD}"/>`;
const PALM =
  '<path d="M0 0C1-6 0-11 1.5-17" fill="none" stroke="#6b3a1c" stroke-width="1.7" stroke-linecap="round"/><path d="M1.5-17C-3-20.5-7.5-19-10-15C-6-16.5-2.5-16.5 1.5-17ZM1.5-17C-1.5-22-6-23.5-9.5-21.5C-5.5-20.5-2-19.5 1.5-17ZM1.5-17C2-22.5 6-25 9.5-23.5C6.5-21.5 4-20 1.5-17ZM1.5-17C5.5-21 10.5-19.5 12.5-15C8.5-16.5 5-17 1.5-17ZM1.5-17C-1-15-2.5-12.5-2.5-9.5C-.5-11.5 1-13.5 1.5-17ZM1.5-17C4.5-15 6.5-13 7-10C4.5-11.5 2.5-13.5 1.5-17Z" fill="#2f7a55"/>';

export default {
  colours: { red: '#c4301f', back: '#e7a158', line: CREAM, emblem: SEA, gold: '#e09a1d' },
  art: {
    letters,
    // soft ones
    pip: (suit) => shape(SOFT, suit),
    // a star with eight points, and a smaller one in it
    ace: () =>
      `<g opacity=".5"><path class="k-line" style="stroke-width:1.8" d="${star(8, 35.5, 27.2)}"/><path class="k-line" style="stroke-width:1.1" d="${star(8, 31, 23.7)}"/>${around(8, '<path d="M0-35.2L1.9-32.8L0-30.4L-1.9-32.8Z" transform="rotate(22.5)"/>')}</g>`,
    // a fennec, a cobra and a camel
    court: (rank, put) => COURTS[rank](put),
    // dunes with a caravan, and tiles along the edge and in the middle
    back: (c) =>
      back(
        c,
        twoWay(
          '<circle cx="66" cy="27" r="6.5" fill="#fff3d6"/><path d="M25 23q2-2 3.5 0q1.5-2 3.5 0M34 28q1.5-1.5 2.7 0q1.2-1.5 2.7 0" fill="none" stroke="#8a4a26" stroke-width=".9" stroke-linecap="round"/>' +
            '<path d="M4 46C14 38 25 36.5 36 42S58 48 67 41S80 36 84 37V65H4Z" fill="#f0b46a"/><path d="M27 38.5C36 42 40 50 34 65H60C56 54 47 45.5 36 42C33 40.5 30 39 27 38.5ZM74 37.5C80 43 82 52 80 65H84V37C80.5 36.5 77 36.8 74 37.5Z" fill="#dc9148"/>' +
            `<g fill="#6b3519">${[
              [12.5, 41.5, -20],
              [22.5, 38.3, -6],
              [32.5, 40.9, 20],
            ]
              .map(
                ([x, y, deg]) =>
                  `<path d="${CAMEL}${FAR_LEGS}" transform="translate(${x} ${y}) rotate(${deg}) scale(.13) translate(-42 -118)"/>`
              )
              .join('')}</g>` +
            '<path d="M4 55C13 49 21 48.5 31 53S53 60 63 53S79 48 84 50V65H4Z" fill="#cf7631"/><path d="M22 49.5C30 53 33 58 31 65H52C48 59 40 56 31 53C28 51.5 25 50 22 49.5ZM72 49.3C77 54 78 59 76.5 65H84V50C80 48.8 76 48.7 72 49.3Z" fill="#b25a22"/>' +
            `<g transform="translate(71 54) scale(.9)">${PALM}</g><g transform="translate(78 55.5) scale(.68)">${PALM}</g>` +
            `<path d="M4 4H84V14H4Z" fill="${SEA}"/>${[2, 11.8, 21.6, 31.4, 41.2, 51, 60.8, 70.6, 80.4].map((x) => tile(x + 2.8)).join('')}<path d="M4 14H84" stroke="${GOLD}" stroke-width="1.3"/>`
        ) +
          `<path d="M4 64H84" stroke="${GOLD}" stroke-width="1.3"/><g transform="translate(44 64)"><path d="${star(8, 21, 16)}" fill="${CREAM}"/><path d="${star(8, 18.5, 14.1)}" fill="${SEA}"/><path d="${star(8, 14.5, 8)}" fill="${GOLD}"/><path d="${star(8, 10.5, 7.5, 22.5)}" fill="${CLAY}"/><path d="${star(8, 7.5, 3.5)}" fill="${CREAM}"/><circle r="2" fill="${SEA}"/></g>`,
        {
          field: 'url(#sky)',
          defs: '<linearGradient id="sky" x2="0" y2="1"><stop offset=".08" stop-color="#f3a765"/><stop offset=".35" stop-color="#fbdca8"/><stop offset=".65" stop-color="#fbdca8"/><stop offset=".92" stop-color="#f3a765"/></linearGradient>',
        }
      ),
  },
};
