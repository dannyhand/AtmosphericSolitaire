// Library: shelves of books around a brass globe. The court is a mouse with a
// book, an owl in glasses and a lion, and laurels go around the aces.
import letters from './letters/book.js';
import { back, hat, stamp, twoWay, wavy } from './kit.js';

// the books on a shelf: [width, height, colour, how it's decorated]
const BOOKS = [
  [6, 34, '#8c2f3b', 0],
  [4.6, 29, '#e6d2a8', 1],
  [7.6, 38, '#2c5a5c', 2],
  [5.4, 32, '#b9803a', 0],
  [6.6, 36, '#4a3f78', 1],
  [4.4, 27, '#8c2f3b', 2],
  [7, 37, '#33486f', 0],
  [5.6, 31, '#5d6b3a', 1],
  [4.6, 34, '#e6d2a8', 2],
  [7.4, 38, '#7a2c46', 2],
  [5.8, 30, '#2c5a5c', 0],
];
/** A row of those books, standing on y. */
function shelf(y) {
  let x = 11.5;
  return BOOKS.map(([w, h, colour, kind], i) => {
    const top = y - h;
    const gold = colour === '#e6d2a8' ? '#a8793c' : '#e6b767';
    const lines = {
      0: `M${x} ${top + 4}h${w}M${x} ${top + 6}h${w}M${x} ${y - 5}h${w}`,
      1: `M${x} ${top + 5}h${w}M${x} ${top + 13}h${w}M${x} ${y - 4}h${w}M${x} ${y - 6}h${w}`,
      2: `M${x} ${top + 3.5}h${w}M${x} ${top + 9}h${w}M${x} ${y - 9}h${w}M${x} ${y - 4}h${w}`,
    }[kind];
    const book =
      `<rect x="${x}" y="${top}" width="${w}" height="${h}" rx=".8" fill="${colour}"/><rect x="${x}" y="${top}" width="${(w * 0.28).toFixed(1)}" height="${h}" rx=".8" fill="#fff" opacity=".13"/>` +
      `<path d="${lines}" stroke="${gold}" stroke-width=".9"/>${i % 3 === 2 ? `<circle cx="${x + w / 2}" cy="${top + h / 2}" r="1.7" fill="${gold}"/>` : ''}`;
    x = +(x + w + 0.2).toFixed(1);
    return book;
  }).join('');
}

const LEAF = 'M0 0C-3 -2.5 -3.2 -8 0 -11C3.2 -8 3 -2.5 0 0Z';
/** A wreath of laurel, open at the top. */
function laurel() {
  let leaves = '';
  for (const side of [-1, 1])
    for (let i = 0; i < 8; i++) {
      const deg = side * (172 - i * 19.5);
      const a = (deg * Math.PI) / 180;
      const [x, y] = [Math.sin(a) * 28.5, -Math.cos(a) * 28.5];
      leaves +=
        stamp(LEAF, x, y, deg - side * 62, 0.92) + (i ? stamp(LEAF, x, y, deg - side * 118, 0.78) : '');
    }
  return leaves;
}

const COURTS = {
  // a mouse, reading
  11: (put) =>
    '<circle cx="27.5" cy="63" r="11"/><circle cx="60.5" cy="63" r="11"/><g class="k-cut k-soft"><circle cx="27.5" cy="63" r="6.5"/><circle cx="60.5" cy="63" r="6.5"/></g>' +
    '<path class="k-edge" d="M44 104C34 104 24 91 24 79C24 69 33 63 44 63S64 69 64 79C64 91 54 104 44 104Z"/><path class="k-line" style="stroke-width:1.3" d="M30 88L14 85M30 91L15 94M58 88L74 85M58 91L73 94"/>' +
    '<g class="k-cut"><circle cx="36" cy="79" r="3.3"/><circle cx="52" cy="79" r="3.3"/><ellipse cx="44" cy="87.5" rx="3" ry="2.2"/><path class="k-line" style="stroke-width:1.5" d="M44 89V92Q41 94.5 38.5 93M44 92Q47 94.5 49.5 93"/></g><circle cx="36.5" cy="79.5" r="1.6"/><circle cx="51.5" cy="79.5" r="1.6"/>' +
    '<path class="k-edge" d="M11 98Q29 94 44 101Q59 94 77 98V114Q59 111 44 118Q29 111 11 114Z"/>' +
    `<g class="k-cut"><path class="k-line" style="stroke-width:1.2" d="M14 100.5Q30 97.5 44 103.5Q58 97.5 74 100.5"/>${put(29, 106.5, 10)}${put(59, 106.5, 10)}</g>` +
    hat(11, 44, 66, 0.95, -5),
  // an owl
  12: (put) =>
    '<path d="M25 67L20.5 50L38 57ZM63 67L67.5 50L50 57Z"/><path d="M44 53C58 53 68 62 68 77V93C68 109 57 118 44 118S20 109 20 93V77C20 62 30 53 44 53Z"/>' +
    '<g class="k-cut"><circle cx="34" cy="73" r="9.5"/><circle cx="54" cy="73" r="9.5"/><path class="k-line k-soft" style="stroke-width:1.8" d="M26 88C24.5 98 28 108 35 113M62 88C63.5 98 60 108 53 113"/></g>' +
    '<circle cx="35" cy="73.5" r="4.8"/><circle cx="53" cy="73.5" r="4.8"/><g class="k-cut"><circle cx="36.5" cy="71.8" r="1.5"/><circle cx="54.5" cy="71.8" r="1.5"/></g>' +
    '<g class="k-gold"><path d="M44 77.5L40.5 82L44 88L47.5 82Z"/><path class="k-line" style="stroke-width:1.9" d="M24 73A10 10 0 1 0 44 73A10 10 0 1 0 64 73A10 10 0 1 0 44 73A10 10 0 1 0 24 73"/></g>' +
    `<g class="k-cut">${put(44, 102, 17)}</g>${hat(12, 44, 56, 0.85)}`,
  // a lion
  13: (put) =>
    `<path class="k-soft" transform="translate(44 85)" d="${wavy(31, 2.8, 13, 91)}"/><circle cx="26.5" cy="67" r="7"/><circle cx="61.5" cy="67" r="7"/><g class="k-cut k-soft"><circle cx="26.5" cy="67" r="3.4"/><circle cx="61.5" cy="67" r="3.4"/></g>` +
    '<path class="k-edge" d="M44 61C57 61 64 70 64 80C64 87 61 90 57 94C53 99 50 102 44 102S35 99 31 94C27 90 24 87 24 80C24 70 31 61 44 61Z"/>' +
    '<g class="k-cut"><circle cx="35" cy="79" r="2.7"/><circle cx="53" cy="79" r="2.7"/><path d="M38.5 86H49.5C49 89.5 46 91.5 44 92C42 91.5 39 89.5 38.5 86Z"/><path class="k-line" style="stroke-width:1.6" d="M44 91.5V94.5Q41 98 37.5 96M44 94.5Q47 98 50.5 96M29 74.5Q33 72 36.5 73.5M59 74.5Q55 72 51.5 73.5"/></g>' +
    `<circle class="k-edge" cx="44" cy="110.5" r="9.5"/><g class="k-cut">${put(44, 110.5, 12.5)}</g>${hat(13, 44, 65, 1)}`,
};

export default {
  colours: {
    face: '#472731',
    back: '#3a1f1d',
    line: '#c99a55',
    emblem: '#e3a94b',
    gold: '#e9b252',
    edge: '#8a6a5c',
  },
  art: {
    letters,
    // a laurel wreath
    ace: () => `<path class="k-soft" d="${laurel()}"/>`,
    // a mouse, an owl and a lion
    court: (rank, put) => COURTS[rank](put),
    // two shelves of books, and a globe
    back: () =>
      back(
        { back: 'url(#wood)', face: '#6d4436' },
        twoWay(
          shelf(57) +
            '<rect x="8" y="57" width="72" height="3.6" fill="#93613a"/><rect x="8" y="57" width="72" height="1" fill="#c08a55"/><rect x="8" y="60.6" width="72" height="2" fill="#000" opacity=".3"/>' +
            `<path d="M10.5 10${'a3.05 3.05 0 0 0 6.1 0'.repeat(11)}Z" fill="#e6b767" opacity=".85"/>`
        ) +
          '<circle cx="44" cy="64" r="16.5" fill="#2b1514"/><circle cx="44" cy="64" r="15" fill="none" stroke="#e6b767" stroke-width="1.7"/><circle cx="44" cy="64" r="11.8" fill="url(#globe)"/>' +
          '<g fill="none" stroke="#f3d9a0" stroke-width=".7" stroke-opacity=".75"><ellipse cx="44" cy="64" rx="5" ry="11.8"/><path d="M44 52.2V75.8M32.2 64H55.8M34 57.5H54M34 70.5H54"/></g>' +
          '<path d="M36 58C39 55 43 57 42 60S38 65 36.5 63S34 60 36 58ZM52 70C49 73 45 71 46 68S50 63 51.5 65S54 68 52 70Z" fill="#c9a25a" opacity=".9"/>' +
          '<rect x="8" y="8" width="72" height="112" rx="2.5" fill="none" stroke="#e6b767" stroke-width="1.5"/><rect x="10.2" y="10.2" width="67.6" height="107.6" rx="1.5" fill="none" stroke="#e6b767" stroke-width=".5"/>',
        {
          defs: '<linearGradient id="wood"><stop stop-color="#2f1817"/><stop offset=".5" stop-color="#43241f"/><stop offset="1" stop-color="#2f1817"/></linearGradient><radialGradient id="globe" cx=".36" cy=".32"><stop stop-color="#5f9ea0"/><stop offset="1" stop-color="#1f4a55"/></radialGradient>',
        }
      ),
  },
};
