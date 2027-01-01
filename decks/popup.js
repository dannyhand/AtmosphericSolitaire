// Pop-Up Book: the sea that folds up out of its pages, seen from both sides of the fold. The court is a
// jack-in-the-box, the bookworm and a castle on its page. The suits are still to be cut out along the line, and a paper
// sun shines around the aces.
import letters from './letters/snipped.js';
import { SOFT, around, back, both, hat, ribbon, round, shape, star, twoWay } from './kit.js';

// ---------------- the suits and the aces ----------------
// the line to cut along, inside a suit
const CUTS = [
  'M0-11L8.6 0L0 11L-8.6 0Z',
  'M0 10.6C-3.4 9-10.8 2-10.8-4.2C-10.8-7.6-8.8-9.8-6.6-9.8C-3.8-9.8-1.4-7.6 0-4.4C1.4-7.6 3.8-9.8 6.6-9.8C8.8-9.8 10.8-7.6 10.8-4.2C10.8 2 3.4 9 0 10.6Z',
  'M0-10.8C3.6-5.6 10.4-2.2 10.4 3.4C10.4 6.2 8.6 7.4 6.8 7.4C4 7.4 2 5.6 0 3.4C-2 5.6-4 7.4-6.8 7.4C-8.6 7.4-10.4 6.2-10.4 3.4C-10.4-2.2-3.6-5.6 0-10.8Z',
  'M-1.7-2.2C-4-5.4-4.2-11.6 0-11.6S4-5.4 1.7-2.2C5.4-.6 10.8-2 10.8 2.4C10.8 7.4 3.4 6.4 0 2.4C-3.4 6.4-10.8 7.4-10.8 2.4C-10.8-2-5.4-.6-1.7-2.2Z',
];
/** A suit with that line. */
const paper = (suit) =>
  `${shape(SOFT, suit)}<path class="k-cut k-line" opacity=".8" style="stroke-width:1.2;stroke-dasharray:2.6 2.5" d="${CUTS[suit]}"/>`;
const SUN = `<path fill="currentColor" fill-rule="evenodd" d="${star(20, 36.4, 29.6)}${round(0, 0, 26.6)}"/>`;

// ---------------- the court ----------------
// the spring that he sits on
const SPRING = Array.from(
  { length: 5 },
  (_, i) => `M${35 + (i % 2)} ${97.6 - i * 3.6}C40 ${101 - i * 3.6} 50 ${99 - i * 3.6} 53 ${95 - i * 3.6}`
).join('');
// the bookworm, from behind her book to her chin, and the tip of her tail
const WORM = ribbon([
  [30, 104, 9],
  [29, 96, 9],
  [35, 88, 9.4],
  [42, 80, 9.6],
  [44, 72, 10],
]);
const TAIL = ribbon([
  [57, 100, 6.8],
  [62, 90, 6.6],
  [70, 86, 5.8],
  [74.6, 80, 4.6],
  [72.6, 75, 2.6],
]);
/** A tower of the castle with a flag, `w` wide on the left. */
const TOWER =
  '<path class="k-edge" d="M14.6 74H30V108H14.6Z"/><path class="k-edge" d="M12 75.6L22.3 57L32.6 75.6Z"/><path class="k-line" style="stroke-width:1.4" d="M22.3 58V47.6"/><path class="k-gold" d="M22.3 46.8L12.6 50L22.3 53.2Z"/><path class="k-cut" d="M20 82.6C20 79.4 24.6 79.4 24.6 82.6V87H20ZM14.6 92H18V93.4H14.6ZM25 96H30V97.4H25Z"/>';
const COURTS = {
  // the jack-in-the-box
  11: (put) =>
    // the lid, open behind him
    '<path class="k-soft" d="M20 92L10.6 72.4L58 66L68 92Z"/><path class="k-line" style="stroke-width:1.6" d="M20 92L10.6 72.4L58 66L68 92"/>' +
    `<path class="k-cut k-line" style="stroke-width:6" d="${SPRING}"/><path class="k-line" style="stroke-width:2.6" d="${SPRING}"/>` +
    // a collar with bells
    '<path class="k-gold k-edge" d="M44 75L28.6 86.6L34.6 85.4L38 92.4L41.8 86.6L45 93.4L48.2 86.6L52.6 92L54.6 85.2L60.6 86Z"/>' +
    // his head, that of a cat
    '<path class="k-edge" d="M29 71C28 65 27.6 58.6 29.4 53.4C33.6 54.8 36.6 57 39 59.6C42.4 58.8 46 58.8 49.4 59.6C51.8 57 54.8 54.8 59 53.4C60.8 58.6 60.4 65 59.4 71C58.4 78.6 52 82.6 44.2 82.6S30 78.6 29 71Z"/>' +
    '<g class="k-cut"><ellipse cx="37.4" cy="69.4" rx="3.6" ry="4"/><ellipse cx="51" cy="69.4" rx="3.6" ry="4"/><path d="M42.2 74H46.2L44.2 76.4Z"/><path class="k-line" style="stroke-width:1.4" d="M44.2 76.4C43.6 79 40 79.4 38.4 77.4M44.2 76.4C44.8 79 48.4 79.4 50 77.4M31 74.4L25.6 73.4M31.4 77L26.4 78.4M57.4 74.4L62.8 73.4M57 77L62 78.4"/></g><circle cx="38.2" cy="69.8" r="2"/><circle cx="50.2" cy="69.8" r="2"/><path class="k-line" style="stroke-width:1.2" d="M29.6 74.2L25.4 73.4M58.8 74.2L63 73.4"/>' +
    hat(11, 45, 60.4, 0.82, -5) +
    // the box, with the handle that did it
    '<path class="k-edge" d="M19 92H69V120H19Z"/><path class="k-edge" d="M17 90.4H71V96H17Z"/><g class="k-cut"><path d="M22 99.6L26.6 104.2L22 108.8ZM22 109.6L26.6 114.2L22 118.8ZM66 99.6L61.4 104.2L66 108.8ZM66 109.6L61.4 114.2L66 118.8Z"/></g>' +
    '<g class="k-gold"><path class="k-line" style="stroke-width:2.4" d="M69.6 108H76V100.6"/><circle cx="76" cy="99.6" r="3"/></g>' +
    `<circle class="k-cut" cx="44" cy="108" r="9.6"/>${put(44, 108, 13.6)}`,
  // the bookworm
  12: (put) =>
    `<path class="k-edge" d="${TAIL}"/><g class="k-cut k-line" style="stroke-width:1.8"><path d="M58.4 88.6C61 88.4 64.6 91 65.4 93.6M66.6 81.6C68.6 82.4 71 86 71 88.4"/></g>` +
    `<path class="k-edge" d="${WORM}"/><g class="k-cut k-line" style="stroke-width:1.8"><path d="M25.4 88.4C29.6 88.8 36.4 92.6 39 96.4M33.4 81C38 81.6 45 86.2 47.4 90"/></g>` +
    // her feelers, her head and her glasses
    '<g class="k-line" style="stroke-width:2"><path d="M33 60C28 57 24.6 53 23.6 48M56.2 60C61.2 57 64.6 53 65.6 48"/></g><circle cx="23.2" cy="46.6" r="2.9"/><circle cx="66" cy="46.6" r="2.9"/>' +
    '<path class="k-edge" d="M44.6 53.6C55 53.6 61.4 60.4 61.4 68.6C61.4 77.4 54.6 82.8 44.6 82.8S27.8 77.4 27.8 68.6C27.8 60.4 34.2 53.6 44.6 53.6Z"/><path class="k-cut" d="M44.6 55.8C53.6 55.8 59.2 61.6 59.2 68.6C59.2 76.2 53.4 80.6 44.6 80.6S30 76.2 30 68.6C30 61.6 35.6 55.8 44.6 55.8Z"/>' +
    '<g class="k-gold"><circle cx="36.4" cy="67.4" r="8"/><circle cx="53" cy="67.4" r="8"/><path d="M43 65.4H46.4V68H43Z"/></g><g class="k-cut"><circle cx="36.4" cy="67.4" r="6.1"/><circle cx="53" cy="67.4" r="6.1"/></g><circle cx="36.9" cy="69.2" r="3.1"/><circle cx="52.5" cy="69.2" r="3.1"/><g class="k-cut"><circle cx="38" cy="68" r="1.1"/><circle cx="53.6" cy="68" r="1.1"/></g><path class="k-line" style="stroke-width:1.5" d="M40.8 76.6C42.8 78.4 46.4 78.4 48.4 76.6"/>' +
    hat(12, 44.6, 56.4, 0.86) +
    // the book that she's in, open, with its cover this way
    '<path class="k-edge" d="M9 91.6C21 87.6 34 88.4 44 93.4C54 88.4 67 87.6 79 91.6V117C67 113.4 54 114.2 44 119.4C34 114.2 21 113.4 9 117Z"/><path class="k-cut k-line" style="stroke-width:1.4" d="M44 93.6V119M13 95.4C22 92.8 32 93.6 40.6 97.2V113C32 109.8 22 109.4 13 111.6ZM75 95.4C66 92.8 56 93.6 47.4 97.2V113C56 109.8 66 109.4 75 111.6Z" />' +
    `<g class="k-cut">${put(27, 102.6, 11)}</g><g class="k-gold"><path d="M61.4 96.4L62.9 100.2L67 100.4L63.8 103L64.9 107L61.4 104.7L57.9 107L59 103L55.8 100.4L59.9 100.2Z"/></g>` +
    // her hands, holding on to it
    '<g class="k-edge"><ellipse cx="33.6" cy="91.4" rx="3.6" ry="2.9" transform="rotate(12 33.6 91.4)"/><ellipse cx="54" cy="91.4" rx="3.6" ry="2.9" transform="rotate(-12 54 91.4)"/></g>',
  // the castle on its page
  13: (put) =>
    // the pages
    '<path class="k-edge" d="M4.6 108L16 98H72L83.4 108L44 113Z"/><path class="k-soft k-line" style="stroke-width:1.2" d="M44 98V112"/>' +
    both(TOWER) +
    // the keep, with a face
    '<path class="k-edge" d="M28.6 63.6H34V67H38.4V63.6H49.6V67H54V63.6H59.4V109H28.6Z"/><g class="k-cut"><ellipse cx="37.6" cy="77.6" rx="3" ry="3.8"/><ellipse cx="50.4" cy="77.6" rx="3" ry="3.8"/><path class="k-line" style="stroke-width:1.6" d="M39.4 85C41.6 87.4 46.4 87.4 48.6 85"/><path d="M33.6 109V100.4C33.6 86.6 54.4 86.6 54.4 100.4V109Z"/></g><circle cx="38.2" cy="78.6" r="1.8"/><circle cx="49.8" cy="78.6" r="1.8"/>' +
    put(44, 101, 13.4) +
    hat(13, 44, 65, 0.86) +
    // the cover underneath, and the ribbon
    '<path class="k-edge" d="M4.6 108L44 112.4L83.4 108V114.6L44 120L4.6 114.6Z"/><path class="k-cut k-line" style="stroke-width:1.1" d="M8 111.6L44 116.2L80 111.6"/><path class="k-gold" d="M60 112.4L66 111.6V121L63 118.6L60 121.6Z"/>',
};

// ---------------- the back ----------------
/** A row of waves cut from one sheet: its crests at this height, `every` apart, starting at x, down to the fold. */
function waves(y, every, x, fill) {
  let d = `M${x} 64V${y}`;
  for (let i = 0; x + i * every < 90; i++) {
    const at = x + i * every;
    d += `C${at + every * 0.3} ${y + 0.4} ${at + every * 0.42} ${y - 5} ${at + every * 0.8} ${y - 5}C${at + every * 1.06} ${y - 5} ${at + every * 1.08} ${y - 1.6} ${at + every * 0.86} ${y - 1.8}C${at + every * 0.84} ${y - 0.4} ${at + every * 0.92} ${y} ${at + every} ${y}`;
  }
  return `<path d="${d}V64Z" transform="translate(.7 -.9)" fill="#0f4a58" opacity=".25"/><path d="${d}V64Z" fill="${fill}" stroke="#fffaf0" stroke-width="1.1" stroke-linejoin="round"/>`;
}
/** A paper cloud on two strings. */
const cloud = (x, y, size, fill) =>
  `<path d="M${x - 6 * size} 4V${y}M${x + 6 * size} 4V${y}" stroke="#a98f6a" stroke-width=".6"/><path transform="translate(${x} ${y}) scale(${size})" d="M-12 4.6Q-15 4.6-15 1.6T-11.4-2C-11-6.6-5-8-2.4-4.8C.4-9.6 8.4-8 8.6-2.6C12.6-3.6 15.4-1 15 2Q14.6 4.6 11.6 4.6Z" fill="${fill}" stroke="#fffdf6" stroke-width="1.2"/>`;

export default {
  colours: {
    face: '#fffcf4',
    ink: '#2b2f45',
    red: '#c8411a',
    back: '#cdeaea',
    line: '#12777f',
    emblem: '#f7b733',
    gold: '#eba32a',
  },
  art: {
    letters,
    // with a line to cut along
    pip: (suit, place) => (place === 'middle' ? paper(suit) : shape(SOFT, suit)),
    // a paper sun
    ace: () => `<g opacity=".42">${SUN}</g>`,
    // a jack-in-the-box, the bookworm and a castle
    court: (rank, put) => COURTS[rank](put),
    // the sea on both sides of the fold
    back: (c) =>
      back(
        c,
        twoWay(
          `<g transform="translate(44 62)" fill="#fff" opacity=".5">${around(9, '<path d="M0 0L-6.4-90H6.4Z"/>', -80, 80)}</g>` +
            cloud(20, 14, 0.92, '#ffffff') +
            cloud(45, 9.4, 0.62, '#ffe2bd') +
            cloud(74, 12, 0.76, '#ffffff') +
            // the sun, with its face
            `<g transform="translate(63 34)"><path d="${star(14, 13.6, 9.8)}" fill="#f2a52b" stroke="#fffaf0" stroke-width="1.1" stroke-linejoin="round"/><circle r="8.4" fill="#ffd047"/><g fill="#5b3a1e"><circle cx="-2.8" cy="-.8" r="1"/><circle cx="2.8" cy="-.8" r="1"/></g><path d="M-2.6 2.2Q0 4.8 2.6 2.2" fill="none" stroke="#5b3a1e" stroke-width="1" stroke-linecap="round"/><g fill="#f58b4c"><circle cx="-5" cy="1.8" r="1.3"/><circle cx="5" cy="1.8" r="1.3"/></g></g>` +
            waves(49, 13, -4, '#1f7f95') +
            // the boat
            '<g stroke="#fffaf0" stroke-width="1" stroke-linejoin="round"><path d="M24.6 24.6C33 30 37 39 37 47.6H24.6Z" fill="#ee5f3b"/><path d="M22.6 29C16 35 13.4 41.6 13 47.6H22.6Z" fill="#f7b733"/><path d="M8.6 49.4H41L36 57H14Z" fill="#b8402c"/></g><path d="M23.6 23V49.6" stroke="#7a4a2c" stroke-width="1.2"/><path d="M23.6 23L31 21L23.6 18.6Z" fill="#2b2f45"/>' +
            waves(56, 15, -10, '#3a9fae') +
            // a whale's tail
            '<path d="M66 61C66 55 64 51.6 60.4 49.4C62 45.4 67 45.6 69.4 49.4C71.4 45.4 76.4 44.6 78.6 48.4C75.4 51 73.4 55 74 61Z" fill="#2f5f9e" stroke="#fffaf0" stroke-width="1" stroke-linejoin="round"/>' +
            waves(62.6, 17, -4, '#86d2cb'),
          'page'
        ) +
          // the fold
          '<path d="M3 64H85" stroke="#fffaf0" stroke-width="2"/><path d="M3 64H85" stroke="#12777f" stroke-width=".7"/>'
      ),
  },
};
