// Watercolor: washes of colour that run into each other, around a flower. The court is an
// easel, a jar of brushes and a palette, the suits have dried with a dark edge, and one
// stroke of a wide brush goes around the aces.
import letters from './letters/washed.js';
import { SOFT, back, both, hat, outline, ribbon, round, smooth, twoWay } from './kit.js';

/** A blot around x, y, about this far across from its middle, and never quite round: a closed path. */
const blot = (x, y, r, seed, deep = 0.1) =>
  smooth(
    Array.from({ length: 14 }, (_, i) => {
      const a = (i * Math.PI) / 7;
      const far = r * (1 + deep * Math.sin(i * 2.4 + seed) + deep * 0.7 * Math.sin(i * 1.3 + seed * 3));
      return [x + Math.sin(a) * far, y - Math.cos(a) * far];
    })
  );

// ---------------- the suits and the aces ----------------
// their outlines, with a hand that shakes a little
const PAINTED = SOFT.map((d) => {
  const points = outline(d, 6).slice(0, -1);
  const [first] = points;
  return smooth(
    points.flatMap(([x, y], i) => {
      const [bx, by] = points[i + 1] ?? first;
      const steps = Math.max(1, Math.round(Math.hypot(bx - x, by - y) / 2.2));
      return Array.from({ length: steps }, (_, k) => [
        x + ((bx - x) * k) / steps + 0.24 * Math.sin(i * 1.7 + k),
        y + ((by - y) * k) / steps + 0.24 * Math.cos(i * 2.3 + k),
      ]);
    })
  );
});
// where more colour has gathered, and where there's hardly any
const POOLS = [
  [blot(2.6, 5, 3.8, 1), blot(-3.2, -3.6, 2.7, 4)],
  [blot(5, 1.5, 4.2, 2), blot(-6.2, -5.5, 3.3, 5)],
  [blot(6, 3.6, 4.2, 3), blot(-4.2, -0.5, 3.4, 1)],
  [blot(7.2, 3, 3.6, 2), blot(-1.6, -9, 2.9, 6)],
];
// one stroke around an ace, that begins wide and ends as a tip
const STROKE = ribbon(
  Array.from({ length: 23 }, (_, i) => {
    const a = ((24 + i * 14.4) * Math.PI) / 180;
    const r = 30.8 + 0.25 * Math.sin(i * 1.9);
    return [Math.sin(a) * r, -Math.cos(a) * r, i === 22 ? 1 : 4.3 - i * 0.1 + 0.15 * Math.sin(i * 2.7)];
  }),
  3
);
const BRISTLES = [29, 31, 33]
  .map(
    (r) =>
      `M${[330, 338, 346, 354].map((deg) => `${(Math.sin((deg * Math.PI) / 180) * r).toFixed(1)} ${(-Math.cos((deg * Math.PI) / 180) * r).toFixed(1)}`).join('L')}`
  )
  .join('');

// ---------------- the court ----------------
/** A brush, its foot at x, y, leaning over by `deg` degrees, `long` to the end of its handle. */
const brush = (x, y, deg, long, wide) =>
  `<g transform="translate(${x} ${y}) rotate(${deg})"><path class="k-edge" style="stroke-width:1.5" d="M-1.5 0L-1.9-${long}H1.9L1.5 0Z"/><path class="k-edge" style="stroke-width:1.5" d="M-2.3-${long - 1}H2.3V-${long + 6}H-2.3Z"/><path class="k-edge" style="stroke-width:1.5" d="M-2.3-${long + 6}C-${wide}-${long + 9} -${wide}-${long + 13} 0-${long + 19}C${wide}-${long + 13} ${wide}-${long + 9} 2.3-${long + 6}Z"/><path class="k-cut" d="M-2.3-${long + 1}H2.3V-${long + 2}H-2.3ZM-2.3-${long + 4}H2.3V-${long + 5}H-2.3Z"/></g>`;

const COURTS = {
  // an easel
  11: (put) =>
    `<path class="k-line" style="stroke-width:3.6" d="M44 60V113"/>${both('<path class="k-line k-edge" style="stroke-width:7" d="M38 57L20.5 117"/><path class="k-line" style="stroke-width:4" d="M38 57L20.5 117"/>')}<path class="k-edge" d="M17 58H71C72 58 72.5 58.5 72.5 59.5V97.5C72.5 98.5 72 99 71 99H17C16 99 15.5 98.5 15.5 97.5V59.5C15.5 58.5 16 58 17 58Z"/>` +
    `<g class="k-cut"><path d="M19 61.5H69V95.5H19Z"/></g><path class="k-soft" opacity=".6" d="M19 61.5H33C35 66 32 69.5 27.5 70C27 74.5 23 76.5 19 75ZM69 95.5H52C50.5 91 54 87.5 58.5 88C60 83.5 65.5 81.5 69 84.5Z"/>` +
    `<circle cx="36.5" cy="73" r="3.1"/><circle cx="51.5" cy="73" r="3.1"/><path class="k-line" style="stroke-width:1.8" d="M40 77.5Q44 81 48 77.5"/><g class="k-cut"><circle cx="37.5" cy="72" r="1.1"/><circle cx="52.5" cy="72" r="1.1"/></g>${put(44, 87.5, 12.5)}` +
    `<path class="k-edge" d="M13 98.5H75C76 98.5 76.5 99 76.5 100V103C76.5 104 76 104.5 75 104.5H13C12 104.5 11.5 104 11.5 103V100C11.5 99 12 98.5 13 98.5Z"/><path d="M32 104H36.5V108.5C36.5 111.5 32 111.5 32 108.5ZM54 104H57.5V106C57.5 108.5 54 108.5 54 106Z"/>${hat(11, 44, 60.5, 0.98, -3)}`,
  // brushes in a jar
  12: (put) =>
    `${brush(35, 92, -21, 32, 6.5)}${brush(53, 92, 21, 32, 6.5)}${brush(39.5, 92, -8, 34.5, 5.5)}${brush(48.5, 92, 8, 34.5, 5.5)}` +
    '<path class="k-edge" d="M23 79H65C66 87 67 95 66 105C65.5 112 64 116.5 61.5 119.5H26.5C24 116.5 22.5 112 22 105C21 95 22 87 23 79Z"/><path class="k-edge" d="M21.5 74H66.5C68 74 69 75 69 76.5V79.5C69 81 68 82 66.5 82H21.5C20 82 19 81 19 79.5V76.5C19 75 20 74 21.5 74Z"/>' +
    `<g class="k-cut"><path class="k-soft" d="M26 86C26 84.8 26.6 84.3 27.6 84.3H29.4C30.4 84.3 31 84.8 31 86L30.5 99C30.5 100.2 30 100.7 29 100.7S27 100.2 26.9 99Z" opacity=".5"/>${both('<path class="k-line" style="stroke-width:2.3" d="M32 90.5Q36 94.5 40 90.5"/><path class="k-line" style="stroke-width:1.4" d="M32.3 91L30.2 92.7M34.5 92.8L33.4 95"/>')}<path class="k-line" style="stroke-width:1.8" d="M41 96.5Q44 99 47 96.5"/>${put(44, 108.5, 14)}</g>${hat(12, 44, 77, 0.96)}`,
  // a palette
  13: (put) =>
    '<path class="k-edge" fill-rule="evenodd" d="M44 57C64 57 81 68.5 82 86C82.5 97 76 100.5 71 105C66 110 67.5 119.5 52 119.5C26 119.5 6 106 6 87C6 69 23 57 44 57ZM66.5 92.5C62 92.5 58.5 95.5 58.5 99S62 105.5 66.5 105.5S73 102.5 73 99S71 92.5 66.5 92.5Z"/>' +
    `<g class="k-cut"><path opacity=".55" d="${blot(16.5, 82, 4.6, 1)}${blot(70.5, 78, 4.6, 3)}"/><path opacity=".8" d="${blot(17, 95.5, 4.3, 5)}${blot(25.5, 70, 4.2, 6)}"/><path opacity=".35" d="${blot(25.5, 107, 4.5, 2)}${blot(62, 68.5, 4.2, 4)}"/>` +
    `<circle cx="35.5" cy="77" r="4.3"/><circle cx="52.5" cy="77" r="4.3"/><path d="M44 87.5C41 83.8 33 84 27.5 90.5C33.5 94.5 41 94 44 90.8C47 94 54.5 94.5 60.5 90.5C55 84 47 83.8 44 87.5Z"/>${put(42, 105.5, 14)}</g><circle cx="36.3" cy="77.5" r="2.3"/><circle cx="51.7" cy="77.5" r="2.3"/>${hat(13, 44, 59.5, 0.92)}`,
};

// ---------------- the back ----------------
/** A wash of colour: thin in the middle, and dark along the edge, where it dried last. */
const wash = (x, y, r, seed, colour, edge) => {
  const d = blot(x, y, r, seed);
  return `<path d="${d}" fill="${colour}" opacity=".62"/><path d="${blot(x + r * 0.16, y + r * 0.12, r * 0.6, seed + 2)}" fill="${colour}" opacity=".35"/><path d="${d}" fill="none" stroke="${edge}" stroke-width="1.1" opacity=".7"/>`;
};
const PETAL = 'M0-3C-3.5-5-7.8-12.5-3.5-17.5C-2-18.8-.8-17.3 0-17.3S2-18.8 3.5-17.5C7.8-12.5 3.5-5 0-3Z';
/** A painted flower with n petals. */
const flower = (x, y, size, n, colour, edge) =>
  `<g transform="translate(${x} ${y}) scale(${size})">${Array.from({ length: n }, (_, i) => `<g transform="rotate(${(i * 360) / n})"><path d="${PETAL}" fill="${colour}" opacity=".8" stroke="${edge}" stroke-width=".9"/><path d="M0-4V-12M0-6L-2.4-11.5M0-6L2.4-11.5" stroke="${edge}" stroke-width=".7" stroke-linecap="round" fill="none" opacity=".7"/></g>`).join('')}<circle r="3.6" fill="#ffd166" stroke="#c77f1c" stroke-width=".8"/><path d="${Array.from({ length: 8 }, (_, i) => round(Math.sin((i * Math.PI) / 4) * 5.5, -Math.cos((i * Math.PI) / 4) * 5.5, 0.6)).join('')}" fill="#c77f1c"/></g>`;
/** A painted leaf, from its foot. */
const leaf = (x, y, deg, size, colour = '#6fae97') =>
  `<g transform="translate(${x} ${y}) rotate(${deg}) scale(${size})"><path d="M0 0C-6-4-6.5-13 0-20C6.5-13 6-4 0 0Z" fill="${colour}" opacity=".85" stroke="#2f6b5a" stroke-width=".8"/><path d="M0 0V-16M0-5L-3-8.5M0-5L3-8.5M0-9.5L-2.5-12.5M0-9.5L2.5-12.5" stroke="#2f6b5a" stroke-width=".7" stroke-linecap="round" fill="none" opacity=".8"/></g>`;

export default {
  colours: {
    face: '#fffdf8',
    ink: '#2a5a9e',
    red: '#cb3a48',
    back: '#fbf5ea',
    line: '#7f72c4',
    emblem: '#e07a52',
    gold: '#e6a02c',
    edge: '#b9aedb',
  },
  art: {
    letters,
    // painted, with a dark edge
    pip: (suit) =>
      `<g class="pip"><path fill-opacity=".78" stroke="currentColor" stroke-opacity=".6" stroke-width="1.3" stroke-linejoin="round" d="${PAINTED[suit]}"/><path opacity=".5" d="${POOLS[suit][0]}"/></g><path class="k-cut" opacity=".26" d="${POOLS[suit][1]}"/>`,
    // one stroke
    ace: () =>
      `<g opacity=".42"><path d="${STROKE}"/><path class="k-line" style="stroke-width:1" d="${BRISTLES}"/><path d="${round(24, -26.5, 1.5)}${round(28.5, -22.5, 0.9)}${round(-31.5, 16.5, 1.2)}${round(-34.5, 10, 0.8)}"/></g>`,
    // an easel, a jar of brushes and a palette
    court: (rank, put) => COURTS[rank](put),
    // the washes
    back: (c) =>
      back(
        c,
        twoWay(
          wash(16, 34, 24, 1, '#8c7be0', '#5b46b8') +
            wash(70, 30, 25, 4, '#f08a72', '#c9503f') +
            wash(43, 22, 17, 2, '#e77fae', '#b9487f'),
          'washes'
        ) +
          twoWay(wash(82, 58, 15, 6, '#58b8b0', '#2b817b'), 'teal') +
          twoWay(wash(6, 58, 11, 3, '#f6c25a', '#cf8a25'), 'yellow') +
          twoWay(
            '<path d="M3 3H85V13.5C82 15 79.5 13 76.5 13.5C74.5 14 75 18 73.5 18S72.5 14 70 13.8C64 13 60 15.5 54 14.3C51 13.7 51.5 21 49.7 21S49 14.5 46 14C38 13 33 15.5 26 14.2C23 13.7 23.5 17.5 22 17.5S21 14 18 13.8C12 13.3 8 15 3 13.8Z" fill="#4f7fd0"/><path d="M3 3H40C38 8 30 10 20 9.5C12 9 7 11 3 10ZM50 3H85V8C78 11 66 7 58 9C54 9.5 51 7 50 3Z" fill="#7fa9ea" opacity=".75"/><path d="M85 13.5C82 15 79.5 13 76.5 13.5C74.5 14 75 18 73.5 18S72.5 14 70 13.8C64 13 60 15.5 54 14.3C51 13.7 51.5 21 49.7 21S49 14.5 46 14C38 13 33 15.5 26 14.2C23 13.7 23.5 17.5 22 17.5S21 14 18 13.8C12 13.3 8 15 3 13.8" fill="none" stroke="#2b52a0" stroke-width="1"/>',
            'edge'
          ) +
          twoWay(
            leaf(38, 55, -52, 0.95) +
              leaf(44, 50, -8, 0.9, '#8cc0a0') +
              leaf(52, 55, 48, 0.95) +
              `<path d="${round(20, 74, 1.3)}${round(16.5, 70, 0.8)}${round(69, 46, 1)}" fill="#5b46b8" opacity=".6"/>`,
            'leaves'
          ) +
          flower(44, 64, 0.98, 6, '#f7a8bd', '#c4476c')
      ),
  },
};
