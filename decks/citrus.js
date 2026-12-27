// Citrus: slices of orange, lemon and lime with mint. The court is a lime wedge on its
// way somewhere, a lemon and an orange, and the aces lie in a slice of their own.
import letters from './letters/juicy.js';
import { SOFT, back, hat, shape, stamp, twoWay } from './kit.js';

/** The segments of a slice around 0,0 as one path: `n` of them, from `inner` to `outer`, with gaps of `gap` degrees. */
function segments(n, inner, outer, gap = 5, turn = 0) {
  const half = ((180 / n - gap / 2) * Math.PI) / 180;
  const [x, y] = [Math.sin(half) * outer, Math.cos(half) * outer];
  const one = `M0 -${inner.toFixed(1)}C-${(x * 0.35).toFixed(1)} -${((inner + y) * 0.48).toFixed(1)} -${(x * 0.85).toFixed(1)} -${(y * 0.75).toFixed(1)} -${x.toFixed(1)} -${(y * 0.93).toFixed(1)}C-${(x * 0.95).toFixed(1)} -${(outer * 1.02).toFixed(1)} ${(x * 0.95).toFixed(1)} -${(outer * 1.02).toFixed(1)} ${x.toFixed(1)} -${(y * 0.93).toFixed(1)}C${(x * 0.85).toFixed(1)} -${(y * 0.75).toFixed(1)} ${(x * 0.35).toFixed(1)} -${((inner + y) * 0.48).toFixed(1)} 0 -${inner.toFixed(1)}Z`;
  return Array.from({ length: n }, (_, i) => stamp(one, 0, 0, turn + (i * 360) / n)).join('');
}
const LEAF = 'M0 0C-7 -4 -8 -12 0 -20C8 -12 7 -4 0 0Z';
/** Wedges around a face as one path, `n` of them, that get narrower inwards. (Give them a line of 2, for round corners.) */
const wedges = (n, inner, outer, gap) =>
  Array.from({ length: n }, (_, i) => {
    // a point on one of its sides, always as far from the next wedge
    const at = (side, far) => {
      const a = ((i * 360) / n + side * 18) * (Math.PI / 180) - (side * gap) / far;
      return `${(Math.sin(a) * far).toFixed(1)} ${(-Math.cos(a) * far).toFixed(1)}`;
    };
    return `M${at(-1, inner)}L${at(-1, outer)}A${outer} ${outer} 0 0 1 ${at(1, outer)}L${at(1, inner)}Z`;
  }).join('');
const WHEEL = wedges(10, 15.5, 26.2, 2.3);

const COURTS = {
  // a wedge of lime
  11: (put) =>
    '<path class="k-line" style="stroke-width:2.8" d="M36.5 98L34 114.5M52 98L55.5 114.5M17 81C11.5 83.5 9 89 9.5 94.5M71.5 81C77 79 79.5 74.5 79 69.5"/><path d="M27.5 118.5C27.5 114.5 31 113 36.5 113V118.5ZM62 118.5C62 114.5 58.5 113 53 113V118.5Z"/>' +
    '<path d="M11 66.5Q11 64.5 13 64.5H75Q77 64.5 77 66.5C77 85 62.5 100 44 100S11 85 11 66.5Z"/><g class="k-cut"><path class="k-line" style="stroke-width:1.7" d="M16 69.5C17.5 84 29 95 44 95S70.5 84 72 69.5"/><path class="k-line k-soft" style="stroke-width:1.5" d="M23.5 80L19 83.5M64.5 80L69 83.5M33.5 89L31.5 92.5M54.5 89L56.5 92.5"/>' +
    `<circle cx="35" cy="74" r="3.5"/><circle cx="53" cy="74" r="3.5"/><path class="k-line" d="M39 79.5Q44 84 49 79.5"/>${put(44, 88.4, 9.2)}</g><circle cx="36" cy="73.1" r="1.4"/><circle cx="54" cy="73.1" r="1.4"/>${hat(11, 42.5, 66, 0.95, -4)}`,
  // a lemon
  12: (put) =>
    `<path d="${stamp(LEAF, 64, 78, 40, 1.15)}"/><path class="k-cut k-line k-soft" style="stroke-width:1.3" d="M69 72L77 62.5"/>` +
    '<path class="k-edge" d="M7 90.5C10.5 88.5 13 84.5 16.5 79C22.5 69 32 63.5 44 63.5S65.5 69 71.5 79C75 84.5 77.5 88.5 81 90.5C77.5 92.5 75 96.5 71.5 102C65.5 112 56 117.5 44 117.5S22.5 112 16.5 102C13 96.5 10.5 92.5 7 90.5Z"/>' +
    '<g class="k-cut"><circle cx="35.5" cy="83.5" r="3.5"/><circle cx="52.5" cy="83.5" r="3.5"/><path class="k-line" style="stroke-width:1.3" d="M32.3 82L29.5 80.7M33.2 80.4L31.2 78.1M55.7 82L58.5 80.7M54.8 80.4L56.8 78.1"/><path class="k-line" d="M39.5 89.5Q44 93.5 48.5 89.5"/><path class="k-soft" d="M29 90.5h.1M59 90.5h.1" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path class="k-soft" d="M21 98h.1M26 104h.1M67 98h.1M62 104h.1M22.5 84h.1M65.5 84h.1M33 110h.1M55 110h.1" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>' +
    `${put(44, 104.5, 13)}</g><circle cx="36.4" cy="82.6" r="1.3"/><circle cx="53.4" cy="82.6" r="1.3"/>${hat(12, 44, 66, 0.92)}`,
  // an orange, with a sticker on it
  13: (put) =>
    '<g transform="translate(44 85.5)"><circle r="33"/><circle class="k-cut" fill="currentColor" r="29.8"/><path d="' +
    `${WHEEL}" opacity=".65" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><circle class="k-edge" r="15"/></g>` +
    '<g class="k-cut"><circle cx="38" cy="82" r="3.1"/><circle cx="50" cy="82" r="3.1"/><path d="M38 87.5H50C50 92 47.5 94.3 44 94.3S38 92 38 87.5Z"/></g><circle cx="38.9" cy="81.1" r="1.3"/><circle cx="50.9" cy="81.1" r="1.3"/>' +
    `<circle class="k-edge" cx="64" cy="107" r="11"/><circle class="k-cut" fill="currentColor" cx="64" cy="107" r="9.3"/>${put(64, 107, 12.5)}${hat(13, 44, 58, 0.92)}`,
};

// ---------------- the back ----------------
// for each fruit: its rind, the edge of its rind, its pith and its flesh
const [ORANGE, LEMON, LIME, PINK] = [
  ['#f27a12', '#ffa53a', '#fff0d2', '#ff9a2a'],
  ['#f3bd12', '#ffd945', '#fffbe0', '#ffe14d'],
  ['#5c9e18', '#86c232', '#f3fbd8', '#a9d94e'],
  ['#ef6a35', '#ff9a63', '#ffe9dc', '#ff6f61'],
];
/** A slice of that fruit: at x, y, `size` times 20 to its edge, turned by `turn`. */
const slice = ([rind, edge, pith, flesh], x, y, size, turn = 0, n = 10) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})"><circle r="20" fill="${rind}"/><circle r="18.7" fill="${edge}"/><circle r="17.3" fill="${pith}"/><path d="${segments(n, 2.2, 15.5, 5)}" fill="${flesh}"/></g>`;
const MINT = [
  [27, 47, -52],
  [31, 41, -8],
  [64, 45, 40],
  [66, 52, 96],
];

export default {
  colours: { red: '#d6331f', back: '#ffc83a', line: '#fff6c9', emblem: '#6fae14', gold: '#f09a10' },
  art: {
    letters,
    // soft ones
    pip: (suit) => shape(SOFT, suit),
    // the edge of a slice
    ace: () =>
      `<g opacity=".5"><circle class="k-line" style="stroke-width:5.4" r="29.2" pathLength="100" stroke-dasharray="6.2 3.8" stroke-dashoffset="3.1" transform="rotate(-90)"/><circle class="k-line" style="stroke-width:1.8" r="35"/></g>`,
    // a wedge of lime, a lemon and an orange
    court: (rank, put) => COURTS[rank](put),
    // slices of everything around half an orange
    back: (c) =>
      back(
        c,
        twoWay(
          '<g fill="#fff" fill-opacity=".35" stroke="#fff" stroke-opacity=".8" stroke-width=".7"><circle cx="47" cy="29" r="2.6"/><circle cx="41" cy="24" r="1.4"/><circle cx="12" cy="52" r="2"/><circle cx="78" cy="55" r="1.5"/><circle cx="50" cy="22" r="1.1"/><circle cx="8" cy="59" r="1.1"/></g>' +
            slice(LIME, 21, 33, 0.66, 8) +
            slice(LEMON, 70, 32, 0.62, 20) +
            slice(PINK, 5, 7, 0.5, 0) +
            slice(LEMON, 25, 3.5, 0.46, 12) +
            slice(ORANGE, 44, 5, 0.48, 6) +
            slice(LIME, 62, 3.5, 0.44, 0) +
            slice(PINK, 81, 8, 0.5, 10) +
            `<path d="${MINT.map(([x, y, deg]) => stamp(LEAF, x, y, deg, 0.55)).join('')}" fill="#3f9d57"/><path d="${MINT.map(([x, y, deg]) => stamp('M0 -2L0 -16', x, y, deg, 0.55)).join('')}" stroke="#a8e0ad" stroke-width=".7" stroke-linecap="round"/>`
        ) + slice(ORANGE, 44, 64, 1.08, 0, 12),
        {
          field: 'url(#juice)',
          defs: '<radialGradient id="juice"><stop stop-color="#ffe067"/><stop offset="1" stop-color="#ffb320"/></radialGradient>',
        }
      ),
  },
};
