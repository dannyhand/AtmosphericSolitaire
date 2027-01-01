// Diner: a record in the lights of the jukebox, above a floor in black and white. The court is a hamburger, a
// milkshake and the jukebox itself. A star of the 1950s is cut out of the suits, and the grooves of a record go around
// the aces.
import letters from './letters/chrome.js';
import { SOFT, around, back, both, hat, round, shape, star, twoWay } from './kit.js';

// ---------------- the suits and the aces ----------------
// a star with four long points and four short ones
const ATOMIC = `${star(4, 9.4, 1.1)}${star(4, 5.4, 1.1, 45)}`;
const MIDDLES = [0, -1.4, 2.2, 1.6]; // how far down it is on each suit
/** A suit with that star in it. */
const starry = (suit) =>
  `${shape(SOFT, suit)}<g class="k-cut" transform="translate(0 ${MIDDLES[suit]}) scale(.86)"><path fill="currentColor" d="${ATOMIC}"/><circle r="1.8"/></g>`;
// a record from a jukebox: its edge, its grooves, and the light on them
const RECORD =
  '<circle class="k-line" style="stroke-width:2.6" r="34.6"/><g class="k-line" style="stroke-width:1.1"><circle r="31.6" stroke-dasharray="74 25.3"/><circle r="29.2" stroke-dasharray="66 25.7" stroke-dashoffset="-4"/><circle r="26.8" stroke-dasharray="60 24.2" stroke-dashoffset="-8"/></g>';

// ---------------- the court ----------------
const COURTS = {
  // the hamburger
  11: (put) =>
    // its basket, lined with paper
    '<path class="k-edge" d="M14 106H74L69.4 120H18.6Z"/><g class="k-cut k-line" style="stroke-width:1.4" opacity=".6"><path d="M17 111H32M56 111H71M18.4 116H33M55 116H69.6M22 107V111M27 111V116M66 107V111M61 111V116"/></g>' +
    '<path class="k-cut k-edge" d="M10.4 107.4L18 97L26 103L34 96.4L44 103L54 96.4L62 103L70 97L77.6 107.4Z"/>' +
    // from below: the bun, the meat, the cheese and the lettuce
    '<path class="k-edge" d="M17 97H71V100C71 104.4 67.6 107 63 107H25C20.4 107 17 104.4 17 100Z"/><path class="k-edge" d="M18.4 88.6H69.6Q73 88.6 73 92.2T69.6 95.8H18.4Q15 95.8 15 92.2T18.4 88.6Z"/>' +
    '<path class="k-gold k-edge" d="M14.6 86H73.4L62.4 95.6L52 88.6H34L26.4 93.4Z"/>' +
    '<path class="k-edge" d="M12.4 84.4C15 81.4 18 85.6 21.4 83.4S28 85.6 31.6 83.4S38.4 85.6 42 83.4S49 85.6 52.4 83.4S59.4 85.6 63 83.4S70.6 81.6 75.6 84.4C74.4 89 70 87.6 67.4 86.4S61 89 57.6 86.8S50.6 89 47.2 86.8S40.6 89 37 86.8S30 89 26.6 86.8S20 89 17.4 87.2S12.8 87.6 12.4 84.4Z"/>' +
    '<path class="k-edge" d="M16 82C14.6 68.6 27 60.6 44 60.6S73.4 68.6 72 82Q72 83.4 70.4 83.4H17.6Q16 83.4 16 82Z"/>' +
    // seeds, and its face
    '<g class="k-cut"><path d="M24 71.4L26.8 69.4L27.6 70.6L24.8 72.6ZM61 69.6L63.8 71.4L63 72.6L60.2 70.8ZM30.6 66.4L33.4 65L34 66.2L31.2 67.6ZM66.4 76.4L68.2 78.8L67 79.6L65.2 77.2ZM20.6 77.4L22.2 74.8L23.4 75.6L21.8 78.2Z"/><ellipse cx="37" cy="72.6" rx="3.3" ry="3.9"/><ellipse cx="51" cy="72.6" rx="3.3" ry="3.9"/><path class="k-line" style="stroke-width:1.7" d="M40 79.2C42 80.8 46 80.8 48 79.2"/></g><circle cx="37.7" cy="73.2" r="2"/><circle cx="50.3" cy="73.2" r="2"/>' +
    `${hat(11, 45, 62.8, 0.92, -5)}<circle class="k-cut" cx="44" cy="112.6" r="7.2"/>${put(44, 112.6, 10.4)}`,
  // the milkshake
  12: (put) =>
    // the straw
    '<g class="k-gold" transform="rotate(16 60 70)"><path class="k-edge" d="M57.4 44H62V82H57.4Z"/><path class="k-cut k-line" style="stroke-width:1.5" d="M57.8 50L61.6 47.6M57.8 57L61.6 54.6M57.8 64L61.6 61.6"/></g>' +
    // the glass, on its foot
    '<path class="k-edge" d="M24.6 78H63.4L56.6 109H31.4Z"/><path class="k-edge" d="M38 108H50L51.4 113.6H60Q62.6 114 62.6 117T60 120H28Q25.4 120 25.4 117T28 113.6H36.6Z"/><g class="k-cut k-line" style="stroke-width:1.5" opacity=".7"><path d="M30.4 84L35 105.6M57.6 84L53 105.6"/></g>' +
    // cream
    '<path class="k-edge" d="M24 82.4C18.6 82 17.4 75 22.6 73C20.8 67.4 26.6 63.4 31.4 65.6C33.4 60 38 58.4 44 58.4S54.6 60 56.6 65.6C61.4 63.4 67.2 67.4 65.4 73C70.6 75 69.4 82 64 82.4C61 84.6 57.4 84 55.4 81.8C52.6 84.8 47 84.8 44 82.4C41 84.8 35.4 84.8 32.6 81.8C30.6 84 27 84.6 24 82.4Z"/><path class="k-cut k-line" style="stroke-width:1.7" d="M23 73.2C24.4 75 26.4 76 28.8 76.2M65 73.2C63.6 75 61.6 76 59.2 76.2"/>' +
    // her face
    '<g class="k-cut"><ellipse cx="38.4" cy="73.2" rx="3" ry="3.6"/><ellipse cx="49.8" cy="73.2" rx="3" ry="3.6"/><path class="k-line" style="stroke-width:1.5" d="M41.4 79.2C43 80.8 45.4 80.8 47 79.2"/></g><circle cx="39" cy="73.8" r="1.9"/><circle cx="49.2" cy="73.8" r="1.9"/>' +
    `${hat(12, 44, 61, 0.88)}<g class="k-cut">${put(44, 95.6, 14)}</g>`,
  // the jukebox
  13: (put) =>
    '<path class="k-edge" d="M14 120V84C14 67 26.4 58 44 58S74 67 74 84V120Z"/>' +
    // its lights
    '<path class="k-gold" fill-rule="evenodd" d="M18.4 120V85C18.4 70 28.8 62.2 44 62.2S69.6 70 69.6 85V120H65V85C65 73 57 66.6 44 66.6S23 73 23 85V120Z"/><g class="k-cut k-line" style="stroke-width:1.5"><path d="M18 102H23.4M64.6 102H70M18 90H23.4M64.6 90H70M27.4 68.4L30.4 72M60.6 68.4L57.6 72M44 61.8V67"/></g>' +
    // its window, with two records for eyes
    '<path class="k-cut" d="M27 94V86C27 76.4 33 71 44 71S61 76.4 61 86V94Z"/><circle cx="36" cy="84" r="6.6"/><circle cx="52" cy="84" r="6.6"/><g class="k-cut"><circle cx="36" cy="84" r="3.1"/><circle cx="52" cy="84" r="3.1"/><circle class="k-line" style="stroke-width:.7" cx="36" cy="84" r="4.9"/><circle class="k-line" style="stroke-width:.7" cx="52" cy="84" r="4.9"/></g><circle cx="36.6" cy="84.6" r="1.6"/><circle cx="51.4" cy="84.6" r="1.6"/>' +
    // the buttons, and the grille
    `<g class="k-gold">${[30, 35.6, 41.2, 46.8, 52.4, 58]
      .map((x) => `<rect x="${x - 1.9}" y="96.4" width="3.8" height="3" rx="1"/>`)
      .join(
        ''
      )}</g><g class="k-cut k-line" style="stroke-width:1.5" opacity=".75">${both('<path d="M28 104V117M32 104V117"/>')}</g>` +
    `<circle class="k-cut" cx="44" cy="110.4" r="8.4"/>${put(44, 110.4, 12)}${hat(13, 44, 60, 0.9)}`,
};

// ---------------- the back ----------------
// the floor: two rows of checks, 6.5 each, from the edge
const FLOOR = Array.from({ length: 12 }, (_, i) => `M${5 + i * 6.5} ${i % 2 ? 10 : 3.5}h6.5v6.5h-6.5z`).join(
  ''
);
/** A tube of light around the record. */
const tube = (r, colour, w) =>
  `<circle r="${r}" fill="none" stroke="${colour}" stroke-width="${w}"/><circle r="${r - w * 0.18}" fill="none" stroke="#fff" stroke-width="${w * 0.2}" opacity=".55"/>`;
/** A cup of coffee on its saucer, with steam. */
const COFFEE =
  '<path d="M-2.2-7.4C-3.6-9 -1-10.4-2.2-12.4M2-7.4C.6-9 3.2-10.4 2-12.4" fill="none" stroke="#d6efe9" stroke-width=".9" stroke-linecap="round" opacity=".8"/><path d="M5.4-3.4C9-4.4 9.4 1 5 .8" fill="none" stroke="#fff6e6" stroke-width="1.4"/><path d="M-6-5.6H6C6 .6 3.6 3.2 0 3.2S-6 .6-6-5.6Z" fill="#fff6e6"/><path d="M-5.9-4H5.9L5.7-2.2H-5.7Z" fill="#ff8573"/><ellipse cy="4" rx="8" ry="1.5" fill="#d9e8e4"/>';

export default {
  colours: {
    face: '#113b43',
    ink: '#fff3dc',
    red: '#ff9080',
    back: '#1f6a72',
    line: '#8fd3cf',
    emblem: '#ff8573',
    gold: '#ffcf6b',
    edge: '#5fa9ab',
  },
  art: {
    letters,
    // a star cut out
    pip: (suit, place) => (place === 'middle' ? starry(suit) : shape(SOFT, suit)),
    // a record
    ace: () => `<g opacity=".62">${RECORD}</g>`,
    // a hamburger, a milkshake and the jukebox
    court: (rank, put) => COURTS[rank](put),
    // the record in the jukebox
    back: (c) =>
      back(
        c,
        '<g transform="translate(44 64)">' +
          around(32, '<path d="M0 0L-3.6-80H3.6Z" fill="#2b8088"/>') +
          '</g>' +
          twoWay(
            `<path d="M3 3H85V16.5H3Z" fill="#fff6e6"/><path d="${FLOOR}" fill="#14262c"/><path d="M3 18.4H85" stroke="#dbe9ea" stroke-width="3.4"/><path d="M3 17.8H85" stroke="#fff" stroke-width="1"/><path d="M3 21.4H85" stroke="#ff8573" stroke-width="1.4"/>` +
              `<g transform="translate(14.4 31) scale(.7)">${COFFEE}</g><path transform="translate(70 31)" d="${star(4, 6.6, 1)}${star(4, 3.8, 1, 45)}" fill="#ffd27a"/><path transform="translate(59.6 26.4)" d="${star(4, 3, 0.6)}" fill="#fff6e6"/>`,
            'counter'
          ) +
          `<g transform="translate(44 64)"><circle r="38.6" fill="#123d45"/>${tube(35.6, '#ff7fb0', 4.2)}${tube(31, '#a87cf0', 4.2)}${tube(26.4, '#ffc65a', 4.2)}` +
          `<circle r="23.6" fill="#dbe9ea"/><circle r="22.4" fill="#14161d"/><g fill="none" stroke="#3a3f4d" stroke-width=".6"><circle r="20.4"/><circle r="18.4"/><circle r="16.4"/><circle r="14.4"/><circle r="12.4"/></g>${around(2, '<path d="M0 0L-3.4-22A22.4 22.4 0 0 1 3.4-22Z" fill="#fff" opacity=".17"/>', 32, 392)}` +
          `<circle r="9.4" fill="#e2434a"/><circle r="7.6" fill="none" stroke="#ffe3bd" stroke-width=".7"/><path d="${star(8, 6, 2.6)}" fill="#ffe3bd"/><path d="${round(0, 0, 1.4)}" fill="#14161d"/></g>`
      ),
  },
};
