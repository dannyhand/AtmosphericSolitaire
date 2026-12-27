// Temple: a rose window in all its colours. The court are stained-glass windows too, with
// a peacock, a unicorn and a griffin, the suits are pieced together from glass, and the
// aces lie in a rose window of their own.
import letters from './letters/gothic.js';
import { SOFT, around, back, hat, shape, twoWay } from './kit.js';

// ---------------- the suits ----------------
// the lead between a suit's pieces of glass (not quite to its edge, or small ones lose their shape), and the darker pieces
const LEAD = [
  'M-4.8-6.2L0-1L4.8-6.2M0-1V12',
  'M0-6.3V2M-11.5-.8L0 2L11.5-.8M0 2V11.5',
  'M0-11.5V1M-9.5-2.6L0 1L9.5-2.6M0 1V8',
  'M0-2.5V-12M0-2.5L-8.5 3.9M0-2.5L8.5 3.9',
];
const DARKER = [
  'M0-1L-6.3-7.9L-11.4-2Q-12.9 0-11.4 2L-2 14Q-1 15.3 0 15.3Z',
  'M0-9C2-13 5-13.5 7-13.6C11-13.6 14.6-10 14.6-4.4C14.6-3.4 14.5-2.5 14.2-1.5L0 2ZM0 2L-14.2-1.5C-12.5 7-2.5 14.6 0 14.6Z',
  'M0-15.2C3.5-11 9-7.5 12-3.5L0 1ZM0 1L-12-3.5C-14-1-14.2 2-14.2 3.9C-14.2 8.7-10.8 11-7.5 11C-4.5 11-2 9-.5 6.5Z',
  'M0-2.5L10 5C6 9.5 3 8 1.5 6L-1.5 6C-3 8-6 9.5-10 5Z',
];

// ---------------- the court ----------------
const ARCH = 'M12.5 120V84A50.6 50.6 0 0 1 44 37.5A50.6 50.6 0 0 1 75.5 84V120Z';
/** The point on a line from 44,82 to that arch, going off at `deg`: at its end, or a `part` of the way. */
function toArch(deg, part = 1) {
  const [dx, dy] = [Math.sin((deg * Math.PI) / 180), -Math.cos((deg * Math.PI) / 180)];
  let far = 0;
  // whether a point is still inside it
  const inside = (x, y) =>
    x > 12.5 && x < 75.5 && y < 120 && (y > 84 || Math.hypot(x - (x < 44 ? 63.1 : 24.9), y - 84) < 50.6);
  while (inside(44 + dx * (far + 0.25), 82 + dy * (far + 0.25))) far += 0.25;
  return `${(44 + dx * far * part).toFixed(1)} ${(82 + dy * far * part).toFixed(1)}`;
}
const RAYS = Array.from({ length: 16 }, (_, i) => 11.25 + i * 22.5);
/** The pieces of glass between every other two rays. */
const glass = (first) =>
  RAYS.filter((_, i) => i % 2 === first)
    .map((deg) => `M44 82L${[0, 4.5, 9, 13.5, 18, 22.5].map((more) => toArch(deg + more)).join('L')}Z`)
    .join('');
const WINDOW =
  `<path opacity=".16" d="${glass(0)}"/><path opacity=".34" d="${glass(1)}"/>` +
  `<g class="k-cut"><path class="k-line" style="stroke-width:1.3" d="${RAYS.map((deg) => `M44 82L${toArch(deg)}`).join('')}"/></g>` +
  `<path class="k-line" style="stroke-width:2.2" d="${ARCH}"/>`;

// the peacock's tail: its feathers are the window's pieces of glass, each with an eye
const TAIL = [-90, -67.5, -45, -22.5, 22.5, 45, 67.5, 90]
  .map(
    (deg) =>
      `<g transform="translate(${toArch(deg, 0.76)}) rotate(${deg})"><ellipse class="k-edge" style="stroke-width:2.2" rx="4.3" ry="6.2"/><g class="k-cut"><ellipse cy="-.8" rx="2.7" ry="3.5"/></g><circle cy="-.6" r="1.3"/></g>`
  )
  .join('');

const COURTS = {
  // a peacock
  11: (put) =>
    `${WINDOW}${TAIL}` +
    '<g class="k-gold"><path class="k-line" style="stroke-width:2.2" d="M39.5 110L37 118.5M48.5 110L51 118.5M32.5 118.5H40M48 118.5H55.5"/><path class="k-edge" style="stroke-width:1.6" fill="currentColor" d="M38.5 55L28.5 59.5C27.5 60.2 28 61.5 29.5 61.5L39 61.5Z"/></g>' +
    '<path class="k-edge" d="M43 50C47.5 50 50 53.5 49.5 58C48.5 66 49 72.5 52.5 78C57 84 59 90 58 97C56.5 106 51 111.5 44 113C37 111.5 31.5 106 30 97C29 90 31 84 35.5 78C38.5 72.5 38.8 66 37 60C35.5 54.5 38.5 50 43 50Z"/>' +
    `<g class="k-cut"><circle cx="41" cy="57" r="2.3"/><path class="k-line" style="stroke-width:1.5" d="M38.5 70C40 72 42 72 43.7 70.5C45.5 72 47.5 72 49.5 70M33.5 81.5C36.5 85 40.5 85 44 82C47.5 85 51.5 85 54.5 81.5"/>${put(44, 97, 14)}</g>${hat(11, 44, 52.5, 0.62, 2)}`,
  // a unicorn
  12: (put) =>
    `${WINDOW}<path class="k-edge" d="M53 60C62 55 69 60 70.5 67C77 69 80.5 76 78 83C84 87 85 95 81.5 101C85 107 83.5 115 78 119.5H56Z"/>` +
    '<g class="k-cut"><path class="k-soft" d="M70.5 67C77 69 80.5 76 78 83L62 86L58 72ZM81.5 101C85 107 83.5 115 78 119.5H64L66 106Z"/><path class="k-line" style="stroke-width:1.5" d="M70.5 67C66 68 61 70 58 73M78 83C73 82.5 67 84 63 87M81.5 101C76 100.5 70 102.5 66 106"/></g>' +
    '<path class="k-edge" d="M48.5 60.5C49 54 51.5 48.5 55.5 45.5C58 50 58.5 56 57 61.5C64 68 68.5 78 70 90C71 101 70.5 111 69 119.5H33C36.5 113 41.5 104 42.5 96.5C38.5 98.5 34.5 99 31.5 99.5C29 102.5 25.5 105 21.5 104.5C16.5 104 13.5 100 14.5 95C15.5 91 18.5 88 21.5 85C26 77.5 30.5 70 36.5 64C40 61 44.5 59.5 48.5 60.5Z"/>' +
    `${hat(12, 40, 64, 0.72, -33)}<g class="k-gold"><path class="k-edge" style="stroke-width:1.6" fill="currentColor" d="M35.5 65.5L21.5 38L42.5 60Z"/></g><g class="k-cut"><path class="k-line" style="stroke-width:1.2" d="M28.3 51L32 48.5M32 58L37.5 54"/>` +
    '<path class="k-line" d="M31.5 80.5Q35 85 40 81.5M32 81.3L29.5 82.5M34 83L32.5 85.5"/><path class="k-line" style="stroke-width:1.7" d="M16 98.5Q20 100.5 24.5 98.5M20.5 92.5h.1"/><path class="k-line k-soft" style="stroke-width:1.5" d="M45 91C48.5 86 49.5 80 48.5 74"/>' +
    `${put(56, 105, 14.5)}</g>`,
  // a griffin
  13: (put) =>
    `${WINDOW}<path class="k-edge" d="M46 96C46 82 52 66 62.5 50.5C66 53 67.5 57 67 61C71.5 58.5 76 57 80 57C81 62 79 67 75.5 70.5C79 70 82.5 70.5 85.5 72C84.5 77 81 81 77 83.5C80 84 82.5 85.5 84.5 87.5C81 98 66 110 52 108Z"/>` +
    '<g class="k-cut"><path class="k-line" style="stroke-width:1.5" d="M67 61C61 68 56 79 53.5 91M75.5 70.5C68 75 61 84 57 95M77 83.5C71 86.5 65 92 60 100"/></g>' +
    '<path class="k-edge" d="M47 58.5L56.5 47.5C59.5 52.5 59.5 59 56.5 64.5C61.5 72 62 82 60 90C63.5 99 64 110 62 119.5H22C17.5 111 17 99 21.5 90C18.5 86.5 18 82.5 19.5 79C18.5 74 20 70.5 22.5 68C23.5 60 31 55 39 55C42 55 45 56.5 47 58.5Z"/>' +
    '<g class="k-gold"><path class="k-edge" style="stroke-width:1.8" fill="currentColor" d="M27 60.5C19 58.5 10.5 61.5 8.5 68.5C7.5 72.5 8.5 76.5 11 79.5C12 76 14 73.5 17.5 73.5C22 74 27 73.5 29 70.5C30.5 67 29.5 62.5 27 60.5Z"/></g>' +
    '<g class="k-cut"><path class="k-line" style="stroke-width:1.5" d="M21.5 90C24 87.5 26.5 87.5 28.5 90C31 87.5 33.5 87.5 35.5 90C38 87.5 40.5 87.5 42.5 90C45 87.5 47.5 87.5 49.5 90C52 87.5 57 87 60 90M20 79.5C23 77 26 77.5 28 80C30.5 77.5 33 77.5 35 80C37.5 77.5 40 77.5 42 80C44.5 77.5 47 77.5 49 80"/>' +
    `<circle cx="36" cy="66.5" r="3.7"/><path class="k-line" d="M30.5 61.5L41 63"/><path class="k-line" style="stroke-width:1.3" d="M13.5 66.5h.1"/>${put(41, 105, 15.5)}</g><circle cx="35.2" cy="67" r="1.5"/>${hat(13, 39.5, 57.5, 0.74, -4)}`,
};

// ---------------- the back ----------------
const [NIGHT, LEADS] = ['#241a5e', '#110b2b'];
const [BLUE, SKY, VIOLET, PINK, GOLD, TEAL, RED] = [
  '#3b6fe0',
  '#6cc4ff',
  '#8f55dd',
  '#ff86c8',
  '#ffd35c',
  '#35c9b6',
  '#ef4f6b',
];
/** `n` pieces of glass around the middle, in these colours by turns. */
const ring = (n, d, colours, turn = 0) =>
  `<g transform="rotate(${turn})">${around(n, (i) => `<path d="${d}" fill="${colours[i % colours.length]}"/>`)}</g>`;
/** Panes along the top edge, and down the left side. */
const PANES =
  [GOLD, BLUE, PINK, BLUE, TEAL, BLUE, VIOLET, BLUE, RED, BLUE, SKY]
    .map((colour, i) => `<rect x="${5 + i * 7.1}" y="5" width="7.1" height="7.5" fill="${colour}"/>`)
    .join('') +
  Array.from(
    { length: 13 },
    (_, i) =>
      `<rect x="5" y="${12.5 + i * 7.924}" width="4.5" height="7.924" fill="${[VIOLET, SKY, BLUE, PINK][i % 4]}"/>`
  ).join('');
// the small lozenges behind the rose, some of them lighter
const LOZENGES = Array.from(
  { length: 17 },
  (_, i) => `M${i * 8.625 - 42.25} 12.5l51.75 103M${9.5 + i * 8.625} 12.5l-51.75 103`
).join('');

export default {
  colours: {
    face: '#1f1a4a',
    red: '#ff86a6',
    back: NIGHT,
    line: '#7fd8ff',
    emblem: '#ff9ee0',
    gold: '#ffd873',
    edge: '#6d64b0',
  },
  art: {
    letters,
    // pieces of glass
    pip: (suit) =>
      `${shape(SOFT, suit)}<g class="k-cut"><path opacity=".26" d="${DARKER[suit]}"/><path class="k-line" style="stroke-width:1.4;stroke-linecap:butt" d="${LEAD[suit]}"/></g>`,
    // a rose window
    ace: () =>
      `<g opacity=".55">${around(12, (i) => `<path opacity="${i % 2 ? 0.4 : 0.75}" d="M-3-24C-6.6-28.5-5.8-34 0-34S6.6-28.5 3-24Z"/>`)}<circle class="k-line" style="stroke-width:1.5" r="35.5"/><g transform="rotate(15)">${around(12, '<circle cy="-32.5" r="1.2"/>')}</g></g>`,
    // a peacock, a unicorn and a griffin
    court: (rank, put) => COURTS[rank](put),
    // a rose window
    back: (c) =>
      back(
        c,
        `<path d="${LOZENGES}" stroke="#6a57cc" stroke-width=".9" fill="none"/>` +
          twoWay('<g stroke="' + LEADS + '" stroke-width="1.1">' + PANES + '</g>') +
          `<g transform="translate(44 64)" stroke="${LEADS}" stroke-width="1.1" stroke-linejoin="round"><circle r="35" fill="${LEADS}"/>` +
          ring(
            12,
            'M0-33.7A33.7 33.7 0 0 1 8.7-32.5L6.7-25A25.9 25.9 0 0 0 0-25.9A25.9 25.9 0 0 0-6.7-25L-8.7-32.5A33.7 33.7 0 0 1 0-33.7Z',
            [BLUE, VIOLET]
          ) +
          ring(12, 'M-3.6-29.5a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0-7.2 0Z', [GOLD, PINK]) +
          ring(12, 'M0-25.5L6.6-24.6L4.5-16.8A17.4 17.4 0 0 0-4.5-16.8L-6.6-24.6Z', ['#2a4db4', '#4a2f9e']) +
          ring(12, 'M-3.3-20.9a3.3 3.3 0 1 0 6.6 0a3.3 3.3 0 1 0-6.6 0Z', [TEAL, RED], 0) +
          ring(12, 'M0 0L-3.6-12.5C-3.4-16 3.4-16 3.6-12.5Z', [SKY, PINK], 15) +
          ring(12, 'M0 0L-1.7-7.5C-1.5-9.5 1.5-9.5 1.7-7.5Z', [GOLD, VIOLET], 15) +
          `<circle r="3.6" fill="${GOLD}"/></g>`,
        {
          field: 'url(#dusk)',
          defs: `<radialGradient id="dusk" gradientUnits="userSpaceOnUse" cx="44" cy="64" r="66"><stop offset=".4" stop-color="#4a33a8"/><stop offset="1" stop-color="${NIGHT}"/></radialGradient>`,
        }
      ),
  },
};
