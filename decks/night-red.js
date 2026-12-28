// Night Red: hardly any light, so that eyes that are used to the dark stay used to it. All
// there is to see of the court are their hats and their eyes, with the suit in them. More
// eyes look at the aces, and out of the dark on the back: under every card in a column,
// somebody is peeking.
import letters from './letters/nightlight.js';
import { SOFT, back, both, hat, shape, twoWay } from './kit.js';

// ---------------- the aces ----------------
/** Two small eyes around x, y, that may be shut. */
const pair = (x, y, shut) =>
  shut ? `M${x - 4.2} ${y}h2.8M${x + 1.4} ${y}h2.8` : `M${x - 2.8} ${y}h.01M${x + 2.8} ${y}h.01`;
// the pairs of eyes around an ace, each [x, y, are they closed?]
const RING = Array.from({ length: 10 }, (_, i) => {
  const a = (i * Math.PI) / 5;
  return [+(Math.sin(a) * 31).toFixed(1), +(-Math.cos(a) * 31).toFixed(1), i % 5 === 3];
});

// ---------------- the court ----------------
/** An eye of theirs: its outline, a little light in it, and the suit. */
const eye = (d, pupil) =>
  `<path class="k-line" style="stroke-width:2.8" d="${d}"/><path opacity=".14" d="${d}"/>${pupil}`;
const ROUND = 'M44 88A15.5 15.5 0 0 0 13 88A15.5 15.5 0 0 0 44 88Z';
const COURTS = {
  // wide open, with raised brows
  11: (put) =>
    `<g transform="translate(-3 4.5)">${eye(ROUND, '')}</g><g transform="translate(34 4.5)">${eye(ROUND, '')}</g><path class="k-line" style="stroke-width:3.4" d="M13.5 72.5C18 65.5 29 64.5 35 69.5M74.5 72.5C70 65.5 59 64.5 53 69.5"/>${put(26.5, 91, 16)}${put(63.5, 91, 16)}${hat(11, 44, 61, 1.1, -4)}`,
  // with long lashes
  12: (put) =>
    `${both(`${eye('M8 90C13.5 74 34 72 41.5 89.5C35 105 14 106 8 90Z', '')}<path class="k-line" style="stroke-width:2.3" d="M9.5 86L5 81.5M14.5 80.5L10.8 74.5M20.5 77.5L18.5 71"/>`)}${put(25, 89.3, 13)}${put(63, 89.3, 13)}${hat(12, 44, 70, 1.2)}`,
  // not amused
  13: (put) =>
    `${both(`${eye('M9.5 84L41 88C40.5 97 34 103 25 103S9.5 95 9.5 84Z', '')}<path class="k-line" style="stroke-width:5" d="M8 76L40 82.5"/>`)}${put(25.5, 94.6, 10)}${put(62.5, 94.6, 10)}${hat(13, 44, 70, 1.25)}`,
};

// ---------------- the back ----------------
/** Somebody in the dark: two eyes around x, y, this large, this bright, of one of five kinds. */
const somebody = (x, y, size, much, kind) =>
  `<g transform="translate(${x} ${y}) scale(${size})" opacity="${much}">${[-1, 1]
    .map((side) => `<g transform="translate(${side * 5.5} 0) scale(${side} 1)">${KINDS[kind]}</g>`)
    .join('')}</g>`;
const LINE = 'fill="none" stroke="#e8443a" stroke-width="1.1" stroke-linecap="round"';
const KINDS = {
  // (each is the right one of the two)
  round: '<circle r="4" fill="#e8443a"/><circle r="1.9" fill="#0a0000"/>',
  owl: `<circle r="4.3" ${LINE}/><circle r="2.5" fill="#e8443a"/>`,
  cat: '<path d="M-4.3 .8C-2-3.2 2-4 4.5-2.2C3.5 2-1 3.8-4.3 .8Z" fill="#e8443a"/><path d="M0-3C1.1-1.5 1.1 1 0 2.5C-1.1 1-1.1-1.5 0-3Z" fill="#0a0000"/>',
  sleepy:
    '<path d="M-4 0H4A4 4 0 0 1-4 0Z" fill="#e8443a"/><path d="M-1.7 0H1.7A1.7 1.7 0 0 1-1.7 0Z" fill="#0a0000"/>',
  shut: `<path d="M-3.6 0Q0 3 3.6 0" ${LINE}/>`,
};
const DARK = [
  [17, 10.5, 0.72, 0.85, 'round'],
  [40, 10, 0.64, 0.6, 'cat'],
  [58.5, 11, 0.56, 0.4, 'owl'],
  [73.5, 10, 0.68, 0.75, 'sleepy'],
  [27, 23, 0.5, 0.35, 'cat'],
  [48, 24, 0.9, 0.7, 'sleepy'],
  [73, 25, 0.6, 0.45, 'round'],
  [16.5, 32, 0.72, 0.55, 'owl'],
  [33.5, 37.5, 0.56, 0.4, 'shut'],
  [62, 39, 0.85, 0.8, 'cat'],
  [75, 45.5, 0.42, 0.3, 'round'],
  [14, 48, 0.5, 0.35, 'round'],
  [37, 53, 1.45, 1, 'round'],
  [67, 55, 0.56, 0.45, 'shut'],
  [13, 61, 0.46, 0.3, 'sleepy'],
];

export default {
  colours: {
    face: '#0f0201',
    ink: '#f0584c',
    red: '#f0584c',
    back: '#0a0000',
    line: '#7a1d16',
    emblem: '#e8443a',
    gold: '#c93a30',
    edge: '#5c140e',
  },
  art: {
    letters: { ...letters, bold: 0.5 },
    // (hearts and diamonds are only outlines here: js/decks.js)
    pip: (suit) => shape(SOFT, suit),
    // eyes that look at it
    ace: () =>
      `<path class="k-line" opacity=".7" style="stroke-width:3.3" d="${RING.filter((p) => !p[2])
        .map((p) => pair(...p))
        .join('')}"/><path class="k-line" opacity=".7" style="stroke-width:1.3" d="${RING.filter((p) => p[2])
        .map((p) => pair(...p))
        .join('')}"/>`,
    // three of them (without the grey behind)
    court: (rank, put) =>
      `<g class="k-cut"><path d="M8 37H80V121H8Z"/></g><g transform="translate(0 6)">${COURTS[rank](put)}</g>`,
    // everybody
    back: (c) =>
      back(
        c,
        `<rect x="5.5" y="5.5" width="77" height="117" rx="3.5" fill="none" stroke="${c.line}" stroke-width="1"/>${twoWay(DARK.map((one) => somebody(...one)).join(''), 'dark')}`
      ),
  },
};
