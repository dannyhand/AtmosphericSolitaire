// Graphite: a circle divided with pencil and compasses, on black paper between two rulers. The
// court is a pencil, a pair of compasses and a protractor, the suits are shaded with a pencil,
// and a circle with its degrees goes around the aces.
import letters from './letters/sketched.js';
import { SOFT, back, hat, outline, shape, twoWay, within } from './kit.js';

// ---------------- the suits and the aces ----------------
/** An outline as somebody draws it who isn't in a hurry, and not quite the same each time. */
const drawn = (points, seed, much) =>
  `M${points.map(([x, y], i) => `${(x + much * Math.sin(i * 1.3 + seed)).toFixed(1)} ${(y + much * Math.cos(i * 0.9 + seed * 2)).toFixed(1)}`).join('L')}Z`;
// strokes that go up to the right, closer to each other towards the lower right
const STROKES = Array.from({ length: 24 }, (_, i) => -27 + i * 2.7 - i * i * 0.022).map((from, i) =>
  Array.from({ length: 80 }, (_, k) => {
    const y = 17 - k * 0.45;
    return [from + (17 - y) * 0.78 + 0.2 * Math.sin(k * 0.2 + i * 2), y];
  })
);
// the suits, drawn with a pencil: the shading, and an outline that goes round twice, as nobody hits a line
// exactly
const SUITS = SOFT.map((d) => {
  const points = outline(d, 5);
  return [
    `<path d="${within(outline(d), STROKES)}"/><path style="stroke-width:1.3" d="${drawn(points, 1, 0.3)}"/>`,
    `<path opacity=".6" style="stroke-width:.8" d="${drawn(points, 4, 0.55)}"/>`,
  ];
});
// the degrees: a short line for every five, longer ones for every fifteen and forty-five
const DEGREES = Array.from({ length: 72 }, (_, i) => {
  const [x, y] = [Math.sin((i * Math.PI) / 36), -Math.cos((i * Math.PI) / 36)];
  const far = 30 + (i % 9 ? (i % 3 ? 2 : 3.6) : 5.5);
  return `M${(x * 30).toFixed(1)} ${(y * 30).toFixed(1)}L${(x * far).toFixed(1)} ${(y * far).toFixed(1)}`;
}).join('');
/** The marks that compasses leave where two arcs cross, on the ring around the aces, at `deg`. */
const crossing = (deg) =>
  `<g transform="rotate(${deg}) translate(0 -30)"><path d="M-6.5-3.2A13 13 0 0 1 3.2 6M6.5-3.2A13 13 0 0 0-3.2 6"/></g>`;

// ---------------- the court ----------------
// the protractor's lines, from its left to its right
const HALF = Array.from({ length: 35 }, (_, i) => {
  const a = ((i * 5 - 85) * Math.PI) / 180;
  const to = i % 2 ? 34 : 36.5;
  return `M${(44 + Math.sin(a) * 38.8).toFixed(1)} ${(107 - Math.cos(a) * 38.8).toFixed(1)}L${(44 + Math.sin(a) * to).toFixed(1)} ${(107 - Math.cos(a) * to).toFixed(1)}`;
}).join('');
const COURTS = {
  // a pencil
  11: (put) =>
    '<path class="k-line k-soft" style="stroke-width:1.7" d="M36.5 118.5C28 119 22 113 26 108.5C30 104 35 109.5 30.5 113.5C25 118 13 117 11 109C9.5 102.5 13.5 98 18 98"/><g transform="rotate(9 44 84)">' +
    '<path class="k-edge" d="M31 64H57V101L44 119.5L31 101Z"/><path class="k-edge" d="M30 58H58V67.5H30Z"/>' +
    `<g class="k-cut"><path class="k-line" style="stroke-width:1.3" d="M30.5 61H57.5M30.5 64.3H57.5M31 101C33.5 97 36 97 37.7 100.3C40 96.5 48 96.5 50.3 100.3C52 97 54.5 97 57 101M39.8 113.5C42.5 111.8 45.5 111.8 48.2 113.5"/><path class="k-line k-soft" style="stroke-width:1.3" d="M37.7 87V97.5M50.3 87V97.5"/><circle cx="38" cy="75.5" r="3.5"/><circle cx="50" cy="75.5" r="3.5"/><path class="k-line" style="stroke-width:1.8" d="M40.2 81.7Q44 85 47.8 81.7"/>${put(44, 90.5, 9.8)}</g><circle cx="39" cy="74.5" r="1.25"/><circle cx="51" cy="74.5" r="1.25"/>${hat(11, 44, 60.5, 1, 0)}</g>`,
  // a pair of compasses, with a pencil in it
  12: (put) =>
    '<path class="k-line k-soft" style="stroke-width:1.5" d="M8 108C16 117.5 32 119 44 119S68 118 74 114"/><path class="k-edge" d="M41 72H47V110L44 122.5L41 110Z" transform="rotate(21.6 44 66)"/><g transform="rotate(-21.6 44 66)"><path class="k-edge" d="M41 72H47V113C47 116 41 116 41 113Z"/><path class="k-edge" d="M47.8 90H54.6V116.5L51.2 126L47.8 116.5Z"/><path class="k-edge" d="M39.5 100.5H56V108H39.5Z"/><path class="k-cut k-line" style="stroke-width:1.2" d="M47.8 116.5C49 114.8 53.4 114.8 54.6 116.5M49.9 121.5H52.5M47.8 94H54.6"/></g>' +
    '<path class="k-line" style="stroke-width:2.6" d="M25 94.5H52"/><circle cx="25" cy="94.5" r="2.8"/><circle class="k-edge" cx="44" cy="94.5" r="9"/><circle class="k-edge" cx="44" cy="65" r="13.5"/>' +
    `<g class="k-cut"><path class="k-line" style="stroke-width:2" d="M34.7 64Q38 67.8 41.2 64M46.8 64Q50 67.8 53.3 64"/><path class="k-line" style="stroke-width:1.3" d="M34.9 64.5L33.2 66M36.7 66.2L35.9 68.2M53.1 64.5L54.8 66M51.3 66.2L52.1 68.2"/><path class="k-line" style="stroke-width:1.6" d="M41.5 71Q44 73 46.5 71"/>${put(44, 94.5, 12)}</g>${hat(12, 44, 55.5, 0.88)}`,
  // a protractor
  13: (put) =>
    `<path class="k-edge" d="M4 107A40 40 0 0 1 84 107V116C84 118.5 83 119.5 80.5 119.5H7.5C5 119.5 4 118.5 4 116Z"/><g class="k-cut"><path class="k-line" style="stroke-width:1" d="${HALF}"/><path class="k-line k-soft" style="stroke-width:1.3" d="M9 113.3H79"/><path d="M31 107A13 13 0 0 1 57 107Z"/><circle cx="34" cy="81.5" r="4.3"/><circle cx="54" cy="81.5" r="4.3"/>` +
    `<path d="M44 88.5C41 84.8 33.5 85.1 28.5 90.8C34 94.5 41 94 44 91.3C47 94 54 94.5 59.5 90.8C54.5 85.1 47 84.8 44 88.5Z"/></g>${put(44, 101.3, 10)}<circle cx="34.9" cy="82" r="2.2"/><circle cx="53.1" cy="82" r="2.2"/>${hat(13, 44, 69.5, 1.3)}`,
};

// ---------------- the back ----------------
/** A pencil with its tip at x, y: turned by `deg` from pointing down. */
const pencil = (x, y, deg) =>
  `<g transform="translate(${x} ${y}) rotate(${deg})"><path d="M-3-8L0 0L3-8Z" fill="#f0d4a8"/><path d="M-1.2-3.2L0 0L1.2-3.2Z" fill="#3a3a3e"/><path d="M-3-8V-27H-1V-8.7Z" fill="#ffcb66"/><path d="M-1-8.7V-27H1.2V-8.7Z" fill="#f5b13d"/><path d="M1.2-8.7V-27H3V-8Z" fill="#cf8a22"/><path d="M-3-27H3V-30H-3Z" fill="#b9b9bd"/><path d="M-3-30H3V-32.5C3-34-3-34-3-32.5Z" fill="#ff9b8e"/></g>`;
// half of a ruler's marks, and the other half
const MARKS = Array.from(
  { length: 41 },
  (_, i) => `M${(4 + i * 2).toFixed(1)} 17V${17 - (i % 5 ? 3 : i % 10 ? 4.7 : 6.5)}`
).join('');
/** A circle that's only a line. */
const line = (cx, cy, r, colour, width, much = 1) =>
  `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r}" fill="none" stroke="${colour}" stroke-width="${width}" opacity="${much}"/>`;
// eight points around the middle of the back, each the centre of a small circle
const EIGHTHS = Array.from({ length: 8 }, (_, i) => [
  44 + Math.sin((i * Math.PI) / 4) * 19,
  64 - Math.cos((i * Math.PI) / 4) * 19,
]);

export default {
  colours: {
    face: '#1e1e21',
    ink: '#f2f2f0',
    red: '#ff8272',
    back: '#161618',
    line: '#f5b13d',
    emblem: '#4fc3a1',
    gold: '#f5b13d',
    edge: '#8f8f94',
  },
  art: {
    letters: { ...letters, bold: 0.9 },
    // shaded with a pencil
    pip: (suit, place) =>
      place === 'court'
        ? shape(SOFT, suit)
        : `<g opacity="${place === 'corner' ? 0.86 : 0.38}">${shape(SOFT, suit)}</g><g class="k-line" style="stroke-width:1.05">${SUITS[suit].join('')}</g>`,
    // a circle and its degrees
    ace: () =>
      `<g class="k-line"><circle r="30" opacity=".85" style="stroke-width:1.2"/><circle r="26.3" opacity=".28" style="stroke-width:.8"/><path opacity=".6" style="stroke-width:.8" d="${DEGREES}"/><g opacity=".45" style="stroke-width:.8">${[45, 135, 225, 315].map(crossing).join('')}</g></g>`,
    // a pencil, a pair of compasses and a protractor
    court: (rank, put) => COURTS[rank](put),
    // the circle, the pencils and the rulers
    back: (c) =>
      back(
        c,
        line(44, 64, 31, '#f2f2f0', 1.2) +
          line(44, 64, 29, '#f2f2f0', 0.5, 0.4) +
          EIGHTHS.map(([x, y]) => line(x, y, 12, '#f2f2f0', 0.6, 0.42)).join('') +
          line(44, 64, 19, '#f2f2f0', 0.6, 0.42) +
          `<g fill="none" stroke="#f2f2f0" stroke-width=".7" opacity=".7" transform="translate(44 64) scale(1.033)"><path d="${DEGREES}"/></g>` +
          `<g fill="none" stroke-width="1" stroke-linejoin="round"><path d="M13 64H75M44 33V95M22.1 42.1L65.9 85.9M65.9 42.1L22.1 85.9" stroke="#f2f2f0" stroke-width=".5" opacity=".4"/><path d="M22.1 42.1H65.9V85.9H22.1Z" stroke="#4fc3a1"/><path d="M44 33L75 64L44 95L13 64Z" stroke="#f5b13d"/></g><circle cx="44" cy="64" r="7" fill="#161618" stroke="#f5b13d" stroke-width="1.2"/><circle cx="44" cy="64" r="3.2" fill="#4fc3a1"/>` +
          twoWay(
            `${pencil(67.5, 40.5, 24)}<circle cx="15" cy="30" r="8" fill="#232326" stroke="#f2f2f0" stroke-width=".9"/><path d="M9 34.5L19.5 23.5M11 36.5L21.7 25.6M13.3 37.6L22.6 28.2M16.2 37.8L23 31M10.5 35.6L20.7 24.5M19.5 36.3L22.6 33.2M12.2 37.1L22.2 26.9" stroke="#f2f2f0" stroke-width=".7" stroke-linecap="round" opacity=".75"/><path d="M6 40H25M9 41.5H28M8.5 43H22" stroke="#f2f2f0" stroke-width=".6" stroke-linecap="round" opacity=".45"/>`,
            'tools'
          ) +
          twoWay(
            `<path d="M3 3H85V18H3Z" fill="#eaaa3a"/><path d="M3 17H85V18.5H3Z" fill="#b5791c"/><path d="M3 5H85V7.2H3Z" fill="#ffd27a" opacity=".6"/><path d="${MARKS}" stroke="#3a2608" stroke-width=".7" fill="none"/>`,
            'ruler'
          )
      ),
  },
};
