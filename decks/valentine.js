// Valentine's Day: two swans on the river at sundown, and again in the water, under a string of hearts. The court is a
// letter with wings, a rose and the lock that two people hang on a bridge. The suits are chocolates, and a paper doily
// lies around the aces.
import letters from './letters/sweetheart.js';
import { SOFT, around, back, both, hat, outline, shape, stamp, twoWay, within } from './kit.js';

// ---------------- the suits and the aces ----------------
// icing that goes to and fro across a chocolate
const TO_AND_FRO = [-22, -13, -4, 5, 14, 23].map((x) =>
  Array.from({ length: 161 }, (_, i) => {
    const t = i / 160;
    return [x + 9 - t * 18 + 0.9 * Math.sin(t * 22), -18 + t * 36];
  })
);
const ICED = SOFT.map((d) => within(outline(d), TO_AND_FRO));
/** A suit of chocolate. */
const chocolate = (suit) =>
  `${shape(SOFT, suit)}<path class="k-cut k-line" opacity=".5" style="stroke-width:1.6" d="${ICED[suit]}"/>`;
const HEART = 'M0 5C-2.4 2.6-5-.4-5-3C-5-6.8-1.4-7.2 0-4.4C1.4-7.2 5-6.8 5-3C5-.4 2.4 2.6 0 5Z';
const DOILY =
  `<path fill="currentColor" fill-rule="evenodd" d="M0-27A27 27 0 1 0 0 27A27 27 0 1 0 0-27ZM0-25A25 25 0 1 1 0 25A25 25 0 1 1 0-25Z"/>` +
  around(
    14,
    `<path class="k-line" style="stroke-width:1.7" d="M-5.9-27.4C-7.4-36.6 7.4-36.6 5.9-27.4"/><path d="${stamp(HEART, 0, -29.6, 0, 0.48)}"/><circle cx="6.8" cy="-31.4" r="1.1" transform="rotate(.6)"/>`
  );

// ---------------- the court ----------------
const WING =
  '<path class="k-edge" d="M22 86C12 86 4 78 3.6 64.4C3.4 58 5.4 53.4 8.6 51C10.4 56 13.4 58.6 16.6 59.6C16.4 57.6 16.6 56 17.4 54.4C19.6 58.6 23 60.6 25.6 63C30 67 31 74 29 82Z"/><path class="k-cut k-line" style="stroke-width:1.5" d="M8.6 62C10.6 67.4 15.4 70.6 20.6 71.6M8.4 71C11.4 75.6 16 78 21.6 78.6"/>';
/** A leaf of the rose, with its veins, from 0,0 to the right. */
const LEAF =
  '<path class="k-edge" d="M0 0C4-8.6 13.6-11.6 23-8C20.4 1.6 10.6 6 0 0Z"/><path class="k-cut k-line" style="stroke-width:1.2" d="M2.6-.6C8-2 13.6-4.4 18.4-6.6M8.4-2.2L8.6-6M12.6-4L15.6-1.4"/>';
const COURTS = {
  // the letter
  11: (put) =>
    both(WING) +
    '<path class="k-edge" d="M19 72H69Q72 72 72 75V109Q72 112 69 112H19Q16 112 16 109V75Q16 72 19 72Z"/>' +
    // how it's folded, and the flap
    '<path class="k-cut k-line" style="stroke-width:1.7" d="M18.6 109.6L37.4 93M69.4 109.6L50.6 93"/><path class="k-edge" d="M17.4 72.6H70.6C71.6 73.8 71.6 75 70.4 76.2L47.4 97.6Q44 100.4 40.6 97.6L17.6 76.2C16.4 75 16.4 73.8 17.4 72.6Z"/>' +
    // the seal
    `<path class="k-gold k-edge" d="M44 88.6C47.4 87.4 49 89.4 51.4 90C53.6 91 53.4 93.6 54.4 95.6C55.6 98 54 99.8 53.6 102C52.8 104.4 50.4 104.4 48.6 105.8C46.4 107.4 44.4 106 42 106.2C39.4 106.2 38.4 104 36.4 102.6C34.4 101 35 98.8 34.2 96.6C33.6 94 35.6 92.8 36.8 90.8C38.4 88.8 41.4 89.6 44 88.6Z"/><g class="k-cut">${put(44, 97.6, 12.6)}</g>` +
    hat(11, 45, 73, 0.94, -4) +
    '<path class="k-soft k-line" style="stroke-width:1.6" d="M26 118.4C34 115.4 38 121 45 118S56 116 62 118.4"/>',
  // the rose
  12: (put) =>
    // the stem with its thorns, and two leaves
    '<path class="k-line k-edge" style="stroke:currentColor;stroke-width:3.4" d="M44 84C45.4 96 42.6 108 44 120"/><path d="M45 90.6L49.6 88.6L45 94.4ZM43 106.4L38.6 104.6L42.8 110Z"/>' +
    `<g transform="translate(45 101.6) rotate(-6)">${LEAF}</g><g transform="translate(43 98) scale(-1 1) rotate(-8)">${LEAF}</g>` +
    // the green under it
    '<path class="k-edge" d="M44 90C38 90 33 87.6 29.6 82L36 84L44 80L52 84L58.4 82C55 87.6 50 90 44 90Z"/>' +
    // petals, from the outside in
    '<path class="k-edge" d="M26 60.4C20.6 64 19 71 22 77C25.6 83.6 34 86.6 44 86.6S62.4 83.6 66 77C69 71 67.4 64 62 60.4Z"/><path class="k-edge" d="M44 86.6C32 86.6 24.4 78 25 65.4C25.4 60.4 28.6 57 33.4 56.6C35 66 38 76 44 86.6Z"/><path class="k-edge" d="M44 86.6C56 86.6 63.6 78 63 65.4C62.6 60.4 59.4 57 54.6 56.6C53 66 50 76 44 86.6Z"/>' +
    '<path class="k-edge" d="M44 82C35.4 79.4 30.6 72.4 31 64.4C31.4 58 36.6 54 44 54S56.6 58 57 64.4C57.4 72.4 52.6 79.4 44 82Z"/><path class="k-cut k-line" style="stroke-width:1.8" d="M52.6 62.6C50.6 58.6 40.4 57.6 37 62.4C33.6 68 39.6 74 45.4 72.6C51 71 50.6 63.8 45.6 63.4C42.4 63.4 41 66.4 43 68.2"/>' +
    hat(12, 44, 57, 0.84) +
    // who it's from
    `<path class="k-gold k-line" style="stroke-width:1.2" d="M45 95C52 96 58 98 62 101.6"/><g transform="rotate(14 66 109)"><path class="k-gold k-edge" d="M57.6 103.4L62 98.8H70L74.4 103.4V117.4Q74.4 119 72.8 119H59.2Q57.6 119 57.6 117.4Z"/><g class="k-cut"><circle cx="66" cy="102" r="1.3"/>${put(66, 111, 11)}</g></g>`,
  // the lock
  13: (put) =>
    // its shackle
    '<path class="k-line" style="stroke-width:6" d="M29 80V69C29 59.6 35 55 44 55S59 59.6 59 69V80"/>' +
    // its body, a heart
    '<path class="k-edge" d="M44 82C39.6 74 31.4 70.6 24.4 71.6C15 73 10.6 80.6 12 89.4C14 101.4 30 112 44 120C58 112 74 101.4 76 89.4C77.4 80.6 73 73 63.6 71.6C56.6 70.6 48.4 74 44 82Z"/><path class="k-cut k-line" style="stroke-width:1.5" opacity=".6" d="M44 87.6C39.6 79.6 32 75 25.4 76C18.4 77 15 82.6 16.2 89C18.2 98.6 31.4 107.6 44 115C56.6 107.6 69.8 98.6 71.8 89C73 82.6 69.6 77 62.6 76C56 75 48.4 79.6 44 87.6Z"/>' +
    // his face
    '<g class="k-cut"><ellipse cx="29.6" cy="87.4" rx="3.6" ry="4.4"/><ellipse cx="58.4" cy="87.4" rx="3.6" ry="4.4"/></g><circle cx="30.6" cy="88.2" r="2.2"/><circle cx="57.4" cy="88.2" r="2.2"/>' +
    // the keyhole is the suit
    `<g class="k-cut">${put(44, 98.4, 17)}</g>` +
    hat(13, 44, 53.6, 0.72) +
    // the key, on a ribbon
    '<path class="k-gold k-line" style="stroke-width:1.4" d="M60.6 66C70 64 76 70 76.6 98"/><g class="k-gold" transform="translate(76.4 103)"><path class="k-edge" fill-rule="evenodd" d="M0-6C3.6-6 6-3.4 6-.4S3.6 5 1.4 5.2V15H-1.4V5.2C-3.6 5-6 2.6-6-.4S-3.6-6 0-6ZM0-3.4A2.9 2.9 0 1 0 0 2.4A2.9 2.9 0 1 0 0-3.4Z"/><path d="M-1.4 8.4H-5V10.6H-1.4ZM-1.4 12.4H-4.4V14.6H-1.4Z"/></g>',
};

// ---------------- the back ----------------
// hearts on a string, each on its place of it: [x, y, colour]
const BUNTING = [
  [9, 8.6, '#ff5a78'],
  [17, 10.6, '#fff1ec'],
  [25.4, 11.4, '#ffb0c0'],
  [34, 10.8, '#ff5a78'],
  [44, 8.4, '#ffc978'],
  [54, 10.8, '#fff1ec'],
  [62.6, 11.4, '#ff5a78'],
  [71, 10.6, '#ffb0c0'],
  [79, 8.6, '#fff1ec'],
]
  .map(([x, y, fill]) => `<path d="${stamp(HEART, x, y + 2.4, 0, 0.82)}" fill="${fill}"/>`)
  .join('');
// one of the swans, the left one: her body with a wing, and a neck that makes half of a heart
const SWAN =
  '<path d="M12 52.4C15 45.4 21 43.6 26.6 46C31 47.6 35 48.6 38.4 46.6L41.6 51C40.4 57 34 60.4 27 60.4C19 60.4 13.4 57.4 12 52.4Z" fill="#fff"/><path d="M10 45C16 42.4 26 43 33 50C28 55.4 20 55 15.4 51.4C13 49.6 11.4 47.4 10 45Z" fill="#ffe6e6"/><path d="M10 45C15.4 45.6 20 47 24.6 50M13 49C17 49.4 20 50.4 22.6 52" stroke="#f4b3bf" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
  '<path d="M37.4 52C37.4 46 28 40.4 27.4 31.6C27 25.4 31.4 21.4 36 21.6C40 21.8 42.4 24.4 43 28" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M39 24.6C41.4 24.6 43.6 26.6 43.8 29.4C43.8 31.4 42.8 32.8 41.4 33C39 31.4 37.6 28 39 24.6Z" fill="#fff"/>';
// and her bill, which is over both of their heads
const BILL =
  '<path d="M41 31.2L43.8 30L43.9 37.2C42.2 35.8 41.2 33.8 41 31.2Z" fill="#ff8a3c"/><path d="M40.6 29L43.8 28.2V31L41.2 32Z" fill="#3b1230"/><circle cx="40" cy="27.6" r=".9" fill="#3b1230"/>';
/** A rose in the corner, seen from above. */
const rose = (x, y, r, light, dark) =>
  `<g transform="translate(${x} ${y}) scale(${r / 5})"><circle r="5" fill="${dark}"/><path d="M-4.4-1.6C-3.6-5 2.4-5.6 4.2-2.4C5.4 .6 3 4.6-.6 4.2C-3.6 3.8-4.8 1.2-4.4-1.6Z" fill="${light}"/><path d="M-2.6 .6C-3-2.4 1.4-3.4 2.4-1C3 1.2 .6 2.6-.6 1.4C-1.4 .4-.2-.8 .6-.2" fill="none" stroke="${dark}" stroke-width="1" stroke-linecap="round"/></g>`;

export default {
  colours: {
    face: '#3f1238',
    ink: '#fff1ec',
    red: '#ff89a4',
    back: '#b23a68',
    line: '#ffc978',
    emblem: '#ff7f9c',
    gold: '#ffcf80',
    edge: '#b8658f',
  },
  art: {
    letters,
    // chocolates
    pip: (suit, place) => (place === 'middle' ? chocolate(suit) : shape(SOFT, suit)),
    // a doily
    ace: () => `<g opacity=".6">${DOILY}</g>`,
    // a letter, a rose and a lock
    court: (rank, put) => COURTS[rank](put),
    // the swans, and the swans in the water
    back: (c) =>
      back(
        c,
        twoWay(
          '<path d="M3 3H85V65H3Z" fill="url(#dusk)"/><circle cx="44" cy="40" r="17" fill="#ffe0a0" opacity=".55"/><circle cx="44" cy="40" r="12.6" fill="#fff0c4" opacity=".8"/>' +
            // the hills far away, with trees like hearts
            '<path d="M3 38C12 32 20 34 26 38C34 41 54 41 62 38C68 34 76 32 85 38V46H3Z" fill="#a34066"/>' +
            `<path d="${[
              [9, 34, 0.9],
              [16, 33.6, 0.7],
              [72, 33.6, 0.7],
              [79.4, 34, 0.9],
              [22, 36, 0.56],
              [66, 36, 0.56],
            ]
              .map(([x, y, size]) => stamp(HEART, x, y, 0, size))
              .join('')}" fill="#6a1e54"/>` +
            '<path d="M3 44H85V65H3Z" fill="url(#river)"/><path d="M8 47.4H20M66 47.6H80M36 46.6H52M6 53H11M77 53.4H83" stroke="#ffd9a8" stroke-width=".9" stroke-linecap="round" opacity=".75"/>' +
            // a cloud like a heart
            `<path d="${stamp(HEART, 17, 24.6, -8, 1.3)}" fill="#ffc0b8" opacity=".55"/><path d="${stamp(HEART, 72, 22.6, 10, 0.9)}" fill="#ffc0b8" opacity=".45"/>`,
          'river-side'
        ) +
          twoWay(
            `<path d="${stamp(HEART, 44, 27, 0, 0.62)}" fill="#ff4f74"/>${both(SWAN)}${both(BILL)}` +
              // where the water is
              '<path d="M6 60.4H82" stroke="#ffd9c8" stroke-width="1" stroke-linecap="round" opacity=".8"/>' +
              rose(8.4, 58, 4.6, '#ff8aa2', '#d43c62') +
              rose(80, 58.6, 4.2, '#fff1ec', '#eba9b4') +
              '<path d="M3 5C8 7.4 14 10 22 10.4S38 8 44 6.4C50 8 58 11 66 10.4S80 7.4 85 5" fill="none" stroke="#fff1ec" stroke-width=".8"/>' +
              BUNTING,
            'swans'
          ) +
          // petals on the water
          `<g fill="#ff9db0">${twoWay('<path d="M30 63.6C31 61.8 34 61.8 35 63.6C33.6 65 31.4 65 30 63.6ZM54 62.6C55 61.2 57 61.2 58 62.6C57 63.8 55 63.8 54 62.6Z"/>', 'petals')}</g>`,
        {
          defs: '<linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#5a1c54"/><stop offset=".3" stop-color="#a5326a"/><stop offset=".62" stop-color="#ff8a78"/></linearGradient><linearGradient id="river" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#e8607a"/><stop offset="1" stop-color="#8f2b66"/></linearGradient>',
        }
      ),
  },
};
