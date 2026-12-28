// Sonata: the inside of a grand piano, with its keys at both ends. The court is a metronome, a
// violin and the piano itself, the suits have the holes of a violin in them, and a tune goes
// around the aces.
import letters from './letters/concert.js';
import { SOFT, around, back, both, hat, round, shape, twoWay } from './kit.js';

// ---------------- the suits and the aces ----------------
/** One of a violin's holes: the right one, around 0,0. `dots`: how big its ends are. */
const hole = (dots) =>
  `<path class="k-line" d="M2.9-5.6C1.9-7.3-.8-6.9-.7-3.9C-.6-1.3 .8 1.1 .9 3.7C1 6.7-1.7 7.3-2.7 5.6"/><path class="k-line" d="M-1.3 .3L1.5-.3"/><path d="${round(2.4, -5.1, dots)}${round(-2.2, 5.1, dots)}"/>`;
/** Both of them, `apart` from the middle, at the height y. */
const holes = (apart, y, size, line = 1.35, dots = 1.25) =>
  [1, -1]
    .map(
      (side) =>
        `<g style="stroke-width:${line}" transform="translate(${side * apart} ${y}) scale(${side * size} ${size})">${hole(dots)}</g>`
    )
    .join('');
// how far apart they are on each suit, how high and how big
const PLACES = [
  [3.9, 0, 0.88],
  [5.7, -1.8, 0.98],
  [5.6, 2.2, 0.86],
  [6.1, 2.2, 0.82],
];
const SUITS = SOFT.map(
  (d, suit) =>
    `<path class="pip" d="${d}"/><g class="k-cut" opacity=".85">${holes(...PLACES[suit]).replace(/class="k-line"/g, 'class="k-line" style="stroke-width:1.35"')}</g>`
);
// the tune: which of the five lines each note is on, and whether it goes together with the next
const TUNE = [
  [0, 1],
  [1, 0],
  [2, 0],
  [1, 1],
  [2, 0],
  [3, 0],
  [2, 1],
  [1, 0],
  [0, 0],
  [2, 0],
  [1, 1],
  [0, 0],
];
// the tune around an ace, note by note
const NOTES = TUNE.map(([line, tied], i) => {
  const far = 25.2 + line * 2.1;
  const deg = (360 / TUNE.length) * i;
  // a note that goes with the next one has a beam from its stem to the other's
  const a = ((360 / TUNE.length) * Math.PI) / 180;
  const beam = tied
    ? `<path d="M1.6-35.4L${(Math.sin(a) * 35.4 + 1.6 * Math.cos(a)).toFixed(1)} ${(-Math.cos(a) * 35.4 + 1.6 * Math.sin(a)).toFixed(1)}" style="stroke-width:1.9;stroke-linecap:butt"/>`
    : '';
  return `<g transform="rotate(${deg})"><ellipse cy="${-far}" rx="2.35" ry="1.75" transform="rotate(-18 0 ${-far})" style="stroke:none" fill="currentColor"/><path style="stroke-width:1" d="M1.7 ${-far - 0.4}V-35.6"/>${beam}</g>`;
}).join('');

// ---------------- the court ----------------
// the violin's outline, its left side and its right one
const VIOLIN =
  'M44 62.5C52.5 62.5 59.3 66.5 59.3 74C59.3 78.2 57 80.2 57.6 82L60.6 83.4C56 85.6 54.4 88 54.4 90.4C54.4 93 56.4 95 62 96.2C64.4 99 66 101.8 66 105.5C66 114.5 56 119.5 44 119.5S22 114.5 22 105.5C22 101.8 23.6 99 26 96.2C31.6 95 33.6 93 33.6 90.4C33.6 88 32 85.6 27.4 83.4L30.4 82C31 80.2 28.7 78.2 28.7 74C28.7 66.5 35.5 62.5 44 62.5Z';
// the black keys of the king's grin, in groups of two and three
const BLACK = [15.5, 20.5, 29.5, 34.5, 39.5, 48.5, 53.5, 62.5, 67.5]
  .map(
    (x) =>
      `M${x - 0.2} 84.4H${x + 3.2}V${(91.2 + (1 - ((x + 1.5 - 44) / 30) ** 2) * 2.6).toFixed(1)}H${x - 0.2}Z`
  )
  .join('');
const COURTS = {
  // a metronome
  11: (put) =>
    '<g class="k-line k-soft"><path style="stroke-width:1.6" d="M70 60.5C72.8 64.5 74.4 69 74.8 73.5M75.2 56C78.4 60.5 80.4 66 81 71.5M18 60.5C15.2 64.5 13.6 69 13.2 73.5M12.8 56C9.6 60.5 7.6 66 7 71.5"/></g><path class="k-edge" d="M20.5 113H28.5L27 119.5H21.5ZM59.5 113H67.5L66.5 119.5H61Z"/>' +
    '<path class="k-edge" d="M34 57H54C55.4 57 56.4 57.8 56.7 59L67.5 109H20.5L31.3 59C31.6 57.8 32.6 57 34 57Z"/><path class="k-edge" d="M17.5 107H70.5C71.6 107 72.5 107.9 72.5 109V113.5C72.5 114.6 71.6 115.5 70.5 115.5H17.5C16.4 115.5 15.5 114.6 15.5 113.5V109C15.5 107.9 16.4 107 17.5 107Z"/>' +
    `<g class="k-cut"><path opacity=".24" d="M37.5 62.5H50.5L57 93H31Z"/><path class="k-line k-soft" style="stroke-width:1.2" d="M38.5 66.5H42M37.6 70.5H40.4M46 66.5H49.5M47.6 70.5H50.4"/><circle cx="36.8" cy="79.5" r="4.2"/><circle cx="51.2" cy="79.5" r="4.2"/><path class="k-line" style="stroke-width:1.9" d="M39.5 87.8Q44 91.8 48.5 87.8"/><circle cx="44" cy="100.3" r="7.2"/><path class="k-line k-soft" style="stroke-width:1.2" d="M19 111.3H69"/></g><circle cx="37.8" cy="80.3" r="2.1"/><circle cx="52.2" cy="80.3" r="2.1"/>${put(44, 100.3, 11)}` +
    `<path class="k-cut k-line" style="stroke-width:5.4" d="M58 72.5L66.2 48.6"/><path class="k-line" style="stroke-width:2.2" d="M58 72.5L66.2 48.6"/><g class="k-gold"><path class="k-edge" fill="currentColor" style="stroke-width:1.5" transform="translate(62.6 59.2) rotate(19)" d="M-4.6-4.6H4.6L3 4.6H-3Z"/></g>${hat(11, 43.5, 60.4, 0.78, -5)}`,
  // a violin
  12: (put) =>
    '<g class="k-line k-soft"><path style="stroke-width:1.5" d="M12.5 62V52.5L21 50V59.5"/></g><g class="k-soft"><ellipse cx="10.3" cy="62.3" rx="2.7" ry="2.1" transform="rotate(-18 10.3 62.3)"/><ellipse cx="18.8" cy="59.8" rx="2.7" ry="2.1" transform="rotate(-18 18.8 59.8)"/></g>' +
    '<path class="k-line" style="stroke-width:2.3" d="M69.5 50.5C74.5 71 76.5 95 75.8 117"/><path class="k-line k-soft" style="stroke-width:1.2" d="M67.7 53.2C70.5 73 71.8 95 72.2 114"/><path d="M71 109.5H77.4L77 116.5C76.9 117.8 76 118.6 74.8 118.6H73.2C72 118.6 71.3 117.9 71.2 116.8Z"/>' +
    '<path class="k-edge" d="M40.5 65L41.2 49H46.8L47.5 65Z"/><path class="k-line" style="stroke-width:2.6" d="M36.5 47.5H51.5M36.8 53H51.2"/><path class="k-edge" d="M41 55.5L39.8 44.5C38.6 41.5 40.6 38.6 44 38.6S49.4 41.5 48.2 44.5L47 55.5Z"/><circle class="k-cut" cx="44" cy="43.2" r="1.9"/><circle cx="44" cy="43.2" r=".85"/>' +
    `<path class="k-edge" d="${VIOLIN}"/><g class="k-cut"><path class="k-line k-soft" style="stroke-width:1" d="M42.2 88V97.5M45.8 88V97.5"/><path class="k-line" style="stroke-width:1.8" d="M39.8 98.6H48.2"/><path d="M38.2 101.2H49.8C51.4 101.2 52.4 102.4 52 104L49.8 114.4C49.5 115.9 48.4 116.8 47 116.8H41C39.6 116.8 38.5 115.9 38.2 114.4L36 104C35.6 102.4 36.6 101.2 38.2 101.2Z"/><path class="k-line k-soft" style="stroke-width:1" d="M31.4 71C32.4 67.4 37 65.2 44 65.2S55.6 67.4 56.6 71M25 104C24.8 111.5 32.5 116.8 44 116.8S63.2 111.5 63 104"/></g><g class="k-cut">${[
      [57.2, 1],
      [30.8, -1],
    ]
      .map(
        ([x, side]) =>
          `<g transform="translate(${x} 104.5) scale(${side * 0.92} .92)">${hole(1.2).replace(/class="k-line"/g, 'class="k-line" style="stroke-width:1.4"')}</g>`
      )
      .join('')}</g>` +
    `<g class="k-cut">${both('<path class="k-line" style="stroke-width:2" d="M33.4 75.6Q36.9 79.4 40.4 75.6"/><path class="k-line" style="stroke-width:1.3" d="M33.6 76L31.8 77.6M35.4 77.8L34.6 79.8"/>')}<path class="k-line" style="stroke-width:1.6" d="M41.2 82.2Q44 84.6 46.8 82.2"/></g>${put(44, 108.6, 10.8)}${hat(12, 44, 66.6, 0.82)}`,
  // the piano
  13: (put) =>
    `${both('<path class="k-edge" d="M12 100H22L20.6 103.5C22 107.5 20.8 112.5 19.2 116H14.8C13.2 112.5 12 107.5 13.4 103.5Z"/><circle class="k-edge" cx="17" cy="117" r="2.6"/>')}` +
    '<path class="k-edge" d="M9.5 79C12 66 25 54.5 47 49.8C60 47 70 46.8 75.5 48.6C77.2 49.2 77.8 50.6 77.6 52.4L74.5 79Z"/><path class="k-cut" opacity=".26" d="M15.5 77C18.5 67.5 30 58 48 54C59 51.6 67.5 51.4 72.8 52.8L70 77Z"/><path class="k-cut k-line k-soft" style="stroke-width:1" d="M22 77L27.5 65.5M28.5 77L32.5 62.5M61 77L61.8 52.3M66 77L67.4 52.2"/>' +
    '<path class="k-edge" d="M29.5 80V63.5C29.5 61.8 30.8 60.5 32.5 60.5H55.5C57.2 60.5 58.5 61.8 58.5 63.5V80Z"/><path class="k-edge" d="M9.8 77H78.2C79.8 77 81 78.2 81 79.8V98.2C81 100.6 79.6 102 77.2 102H10.8C8.4 102 7 100.6 7 98.2V79.8C7 78.2 8.2 77 9.8 77Z"/>' +
    `<g class="k-cut"><circle cx="37.3" cy="69.8" r="4.4"/><circle cx="50.7" cy="69.8" r="4.4"/><path class="k-line k-soft" style="stroke-width:1.2" d="M10.5 80.4H77.5"/><path d="M12.5 83.6H75.5C76.4 83.6 77 84.3 76.9 85.2L76.2 92C75.9 94.4 74.4 96 72 96.6C54.5 100.4 33.5 100.4 16 96.6C13.6 96 12.1 94.4 11.8 92L11.1 85.2C11 84.3 11.6 83.6 12.5 83.6Z"/></g><path d="${BLACK}"/><path class="k-line k-soft" style="stroke-width:.8" d="M17 92.6V96.6M22 93.2V97.5M27 85V98.2M31 93.9V98.7M36 94.3V99.1M41 94.5V99.3M46 85V99.4M50 94.3V99.1M55 93.9V98.8M60 85V98.2M64 93.2V97.6M69 92.6V96.9"/><circle cx="38.3" cy="70.6" r="2.2"/><circle cx="51.7" cy="70.6" r="2.2"/>` +
    `<path class="k-edge" d="M33 101H55V104.5C52.8 107.5 52.8 111 54.5 114.2V117H33.5V114.2C35.2 111 35.2 107.5 33 104.5Z"/><g class="k-cut">${put(44, 108.8, 11)}</g><g class="k-gold"><path class="k-edge" fill="currentColor" style="stroke-width:1.1" d="M35.6 116.2H39.4V119.5H35.6ZM42.1 116.2H45.9V119.5H42.1ZM48.6 116.2H52.4V119.5H48.6Z"/></g>${hat(13, 44, 62.6, 0.96)}`,
};

// ---------------- the back ----------------
// the piano keys along the edge: seven white ones to an octave, black ones between some of them
const KEYS = Array.from({ length: 14 }, (_, i) => 5 + i * 5.572);
const WHITE = KEYS.slice(1)
  .map((x) => `M${x.toFixed(1)} 5V19.6`)
  .join('');
const SHARPS = KEYS.filter((_, i) => ![0, 3, 7, 10].includes(i))
  .map((x) => `<path d="M${(x - 1.7).toFixed(1)} 3h3.4v10.4a.6 .6 0 0 1-.6 .6h-2.2a.6 .6 0 0 1-.6-.6Z"/>`)
  .join('');
const SHINES = KEYS.filter((_, i) => ![0, 3, 7, 10].includes(i))
  .map((x) => `M${(x - 0.7).toFixed(1)} 4V11.6`)
  .join('');
// the strings, and the felt that keeps each of them quiet
const STRINGS = Array.from({ length: 13 }, (_, i) => 12.2 + i * 5.3);
/** A line that swings from the top right to the bottom left, `by` beside the middle one. */
const swing = (by) =>
  `M${(78 + by * 0.45).toFixed(1)} ${(20 + by).toFixed(1)}C${(66 + by * 0.6).toFixed(1)} ${(54 + by * 0.9).toFixed(1)} ${(22 + by * 0.6).toFixed(1)} ${(74 + by * 0.9).toFixed(1)} ${(10 + by * 0.45).toFixed(1)} ${(108 + by).toFixed(1)}`;

export default {
  colours: {
    face: '#fffdf6',
    ink: '#2c171c',
    red: '#bf2540',
    back: '#6b1730',
    line: '#e2b04a',
    emblem: '#c78f26',
    gold: '#cf992b',
    edge: '#dcc49b',
  },
  art: {
    letters,
    // with a violin's holes
    pip: (suit, place) => (place === 'middle' ? SUITS[suit] : shape(SOFT, suit)),
    // a tune
    ace: () =>
      `<g class="k-line"><g opacity=".35" style="stroke-width:.75">${[24.4, 26.6, 28.8, 31, 33.2].map((r) => `<circle r="${r}"/>`).join('')}</g><g opacity=".68">${NOTES}</g></g>`,
    // a metronome, a violin and a piano
    court: (rank, put) => COURTS[rank](put),
    // the inside of the piano
    back: (c) =>
      back(
        c,
        `<rect x="5" y="26" width="78" height="76" fill="url(#wood)"/><path d="${STRINGS.map((x) => `M${x.toFixed(1)} 27V101`).join('')}" stroke="#a8813f" stroke-width=".7"/>` +
          twoWay(
            `<path d="${STRINGS.map((x) => `M${(x + 0.55).toFixed(2)} 27V64`).join('')}" stroke="#fffaf0" stroke-width=".4" opacity=".9"/>`,
            'shine'
          ) +
          `<path d="${swing(0)}" fill="none" stroke="#8a5f1a" stroke-width="14.5"/><path d="${swing(0)}" fill="none" stroke="url(#gold)" stroke-width="12.8"/><path d="${swing(-4.6)}" fill="none" stroke="#fff0bd" stroke-width=".7" opacity=".8"/><path d="${swing(4.6)}" fill="none" stroke="#fff0bd" stroke-width=".7" opacity=".8"/>` +
          twoWay(
            `${[
              [67.7, 38.8, 3],
              [60.2, 47.8, 2.8],
            ]
              .map(
                ([x, y, r]) =>
                  `<circle cx="${x}" cy="${y}" r="${r}" fill="#7b5315"/><circle cx="${x}" cy="${+y + 0.5}" r="${r - 0.7}" fill="#f1dcb0"/>`
              )
              .join('')}`,
            'round'
          ) +
          twoWay(
            `<path d="${STRINGS.map((x) => `M${(x - 1.6).toFixed(1)} 26h3.7v7.4a.5 .5 0 0 1-.5 .5h-2.7a.5 .5 0 0 1-.5-.5Z`).join('')}" fill="#54122a"/><path d="${STRINGS.map((x) => `M${(x - 0.7).toFixed(1)} 26.5V32.4`).join('')}" stroke="#a24a63" stroke-width=".7"/>`,
            'felt'
          ) +
          `<circle cx="44" cy="64" r="15.6" fill="#4a0f22"/><circle cx="44" cy="64" r="14.6" fill="#6b1730" stroke="#e2b04a" stroke-width="1.3"/><circle cx="44" cy="64" r="12.4" fill="none" stroke="#e2b04a" stroke-width=".5"/>` +
          twoWay(
            '<g fill="#ffe6a3"><ellipse cx="38.6" cy="68.6" rx="3.6" ry="2.7" transform="rotate(-20 38.6 68.6)"/><path d="M40.9 67.8V55.6H42.3C42.7 58.4 45.6 59.3 45.8 62.6C45.2 61 43.6 60.3 42.3 60.2V68.2Z"/></g>',
            'note'
          ) +
          twoWay(
            `<path d="M3 3H85V19.8H3Z" fill="#fff9ea"/><path d="${WHITE}" stroke="#c9ab7c" stroke-width=".6"/><path d="M3 17.6H85V19.8H3Z" fill="#e6d2ab" opacity=".8"/><g fill="#2a1318">${SHARPS}</g><path d="${SHINES}" stroke="#8a6a70" stroke-width=".5" stroke-linecap="round"/><path d="M3 19.8H85V27H3Z" fill="#7d1c39"/><path d="M3 19.8H85V21.2H3Z" fill="#c83a55"/><path d="M3 26.2H85" stroke="#e2b04a" stroke-width="1"/>`,
            'keys'
          ),
        {
          defs: '<linearGradient id="wood" x2="1" y2="1"><stop stop-color="#fbeccb"/><stop offset=".5" stop-color="#f1d9a6"/><stop offset="1" stop-color="#fbeccb"/></linearGradient><linearGradient id="gold" gradientUnits="userSpaceOnUse" x1="20" y1="30" x2="68" y2="98"><stop stop-color="#e9bf5c"/><stop offset=".5" stop-color="#d4a03a"/><stop offset="1" stop-color="#e9bf5c"/></linearGradient>',
        }
      ),
  },
};
