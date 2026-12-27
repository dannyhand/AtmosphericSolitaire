// Lighthouse: two of them on their rocks, back to back in the same sea, under a line of
// flags. The court is a buoy, the lighthouse and a ship that's coming home, the suits are
// striped like the tower, and the light turns around the aces.
import letters from './letters/harbour.js';
import { SOFT, back, both, hat, outline, shape, twoWay, within } from './kit.js';

// ---------------- the suits and the aces ----------------
// the stripes run around the tower, so they hang a little in the middle
const STRIPES = [-10.5, -1.7, 7.1].map((y) =>
  Array.from({ length: 121 }, (_, i) => [-15 + i * 0.25, y + 1.9 - ((-15 + i * 0.25) / 15) ** 2 * 1.9])
);
const STRIPED = SOFT.map((d) => within(outline(d), STRIPES));
/** A suit with stripes: this much of the card's colour in them. */
const striped = (suit, much) =>
  `${shape(SOFT, suit)}<path class="k-cut k-line" opacity="${much}" style="stroke-width:4.3;stroke-linecap:butt" d="${STRIPED[suit]}"/>`;
/** A ray of the lamp around 0,0: wider further out. */
const ray = (deg, wide, near, far) =>
  `M${[
    [-wide / 2, near],
    [-wide / 2, far],
    [wide / 2, far],
    [wide / 2, near],
  ]
    .map(([side, r]) =>
      [Math.sin(((deg + side) * Math.PI) / 180) * r, -Math.cos(((deg + side) * Math.PI) / 180) * r]
        .map((v) => v.toFixed(1))
        .join(' ')
    )
    .join('L')}Z`;
// two beams with a fading trail behind each, as the light goes round
const BEAMS = Array.from({ length: 14 }, (_, i) => {
  const deg = 60 - i * 12.857;
  return `<path opacity="${(0.95 * (1 - i / 14) ** 1.5 + 0.05).toFixed(2)}" d="${ray(deg, 9.6, 26, 35.5)}${ray(deg + 180, 9.6, 26, 35.5)}"/>`;
}).join('');

// ---------------- the court ----------------
const COURTS = {
  // a buoy
  11: (put) =>
    '<path class="k-line k-soft" style="stroke-width:1.7" d="M3 116C8 112.5 12 112.5 17 116M71 116C76 112.5 80 112.5 85 116"/><g transform="rotate(7 44 100)"><path class="k-line" style="stroke-width:2.6" d="M33 92L37.5 66M55 92L50.5 66"/><path class="k-line" style="stroke-width:1.5" d="M35.5 78H52.5M34 86L51.5 72M54 86L36.5 72"/><path class="k-edge" d="M34 62H54V67.5H34Z"/><path class="k-edge" d="M38 62V55C38 51 50 51 50 55V62Z"/>' +
    '<path class="k-edge" d="M18 91H70C72.5 91 73.5 93 73 95L68 109C66 114.5 62 117.5 57 117.5H31C26 117.5 22 114.5 20 109L15 95C14.5 93 15.5 91 18 91Z"/>' +
    `<g class="k-cut"><circle cx="35" cy="98.5" r="3.5"/><circle cx="53" cy="98.5" r="3.5"/><path class="k-line" style="stroke-width:1.8" d="M39.5 103Q44 107 48.5 103"/></g><circle cx="36" cy="97.5" r="1.25"/><circle cx="54" cy="97.5" r="1.25"/><path class="k-edge" d="M36 75C36 70.5 39.5 68 44 68S52 70.5 52 75V84C52 85.5 36 85.5 36 84Z"/><g class="k-cut">${put(44, 77, 11.5)}</g>${hat(11, 44, 58.5, 0.84, -3)}</g>` +
    '<path class="k-edge" d="M4 119.5C8 114.3 13 114 18 117C24 120 29 118 34 115.5C39 113 45 113 50 115.5C56 118 62 119 67 116C73 113 79.5 113.8 84 119.5Z"/>',
  // the lighthouse
  12: (put) =>
    '<path class="k-soft" d="M34 60L4 49V73ZM54 60L84 49V73Z" opacity=".6"/><path class="k-edge" d="M35 76H53L59.5 119.5H28.5Z"/><path class="k-edge" d="M16 119.5C19 113.5 25 111.5 30 112.5L33 119.5ZM72 119.5C69 113.5 63 111.5 58 112.5L55 119.5Z"/><path class="k-edge" d="M29.5 73H58.5V78H29.5Z"/><path class="k-edge" d="M33 56H55V73.5H33Z"/><path class="k-edge" d="M30.5 57C33 51 39 48.5 44 48.5S55 51 57.5 57Z"/>' +
    `<g class="k-cut"><path opacity=".45" d="M33.6 86.5H54.4L55.9 96.5H32.1ZM30.5 107H57.5L59 117H29Z"/><path class="k-line" style="stroke-width:1.9" d="M35.8 63Q38.8 66.5 41.6 63M46.4 63Q49.2 66.5 52.2 63"/><path class="k-line" style="stroke-width:1.3" d="M36 63.5L34.8 64.9M37.6 65.2L36.9 67M52 63.5L53.2 64.9M50.4 65.2L51.1 67"/><path class="k-line" style="stroke-width:1.5" d="M41.7 69Q44 70.9 46.3 69"/><path class="k-line k-soft" style="stroke-width:1.2" d="M34.5 75.5H53.5"/><path d="M40 119.5V113.5C40 109 48 109 48 113.5V119.5Z"/>${put(44, 98.5, 15)}</g>${hat(12, 44, 53, 0.76)}`,
  // a ship
  13: (put) =>
    '<path class="k-edge" d="M36 62H52V74H36Z"/><path class="k-edge" d="M25 70H63C65 70 66 71.5 66 73.5V88H22V73.5C22 71.5 23 70 25 70Z"/><path class="k-line" style="stroke-width:1.7" d="M14 87V76M74 87V76"/><path class="k-edge" d="M7 84C20 88 68 88 81 84C80 97 74 109 66 117H22C14 109 8 97 7 84Z"/>' +
    `<g class="k-cut"><circle cx="34.5" cy="78.5" r="4.2"/><circle cx="53.5" cy="78.5" r="4.2"/><path class="k-line k-soft" style="stroke-width:1.4" d="M10 91C24 94.5 64 94.5 78 91M44 109V117"/><circle cx="20.5" cy="99" r="2.6"/><circle cx="67.5" cy="99" r="2.6"/>${put(44, 101, 13)}</g><circle cx="35.4" cy="79" r="2.1"/><circle cx="52.6" cy="79" r="2.1"/>` +
    `<path class="k-edge" d="M44 112C39 106.5 29 106 21 111C14.5 115 8 114 3.5 109.5C4 117 11 121 20 119.5H68C77 121 84 117 84.5 109.5C80 114 73.5 115 67 111C59 106 49 106.5 44 112Z"/>${hat(13, 44, 64.5, 1.08)}`,
};

// ---------------- the back ----------------
// the flags on the line: [colours and what's on them]
const FLAGS = [
  '<path d="M-4 0H4V8.5H-4Z" fill="#f4f6fb"/><path d="M-4 0H0V4.25H-4ZM0 4.25H4V8.5H0Z" fill="#e4574c"/>',
  '<path d="M-4 0H4V8.5H-4Z" fill="#f4c653"/><path d="M-4 3H4V5.5H-4Z" fill="#2f6fc4"/>',
  '<path d="M-4 0H4V8.5H-4Z" fill="#2f6fc4"/><path d="M-1.9 2.2H1.9V6.3H-1.9Z" fill="#f4f6fb"/>',
  '<path d="M-4 0H4V8.5H-4Z" fill="#e4574c"/><path d="M-4 0L4 8.5V0L-4 8.5Z" fill="#f4c653"/>',
  '<path d="M-4 0H4V8.5H-4Z" fill="#f4f6fb"/><path d="M-4 0L4 8.5M4 0L-4 8.5" stroke="#2f6fc4" stroke-width="2.1"/>',
  '<path d="M-4 0H0V8.5H-4Z" fill="#f4c653"/><path d="M0 0H4V8.5H0Z" fill="#2b3a55"/>',
];
/** The line of flags, and how low it hangs at x. */
const hang = (x) => 7 + 2.6 * Math.sin(((x - 5) / 78) * Math.PI);

export default {
  colours: {
    face: '#12213a',
    ink: '#eaf2fc',
    red: '#ff8d79',
    back: '#0f2342',
    line: '#f4c653',
    emblem: '#ff7d66',
    gold: '#f4c653',
    edge: '#6d90c0',
  },
  art: {
    letters,
    // striped
    pip: (suit, place) =>
      place === 'court' ? shape(SOFT, suit) : striped(suit, place === 'corner' ? 0.36 : 0.5),
    // the light
    ace: () => BEAMS,
    // a buoy, the lighthouse and a ship
    court: (rank, put) => COURTS[rank](put),
    // two lighthouses
    back: (c) =>
      back(
        c,
        '<rect x="3" y="3" width="82" height="122" fill="url(#dark)"/>' +
          twoWay(
            '<path d="M32 31.5L86 17V43Z" fill="#ffe9a3" opacity=".28"/><path d="M32 31.5L86 23.5V37Z" fill="#ffe9a3" opacity=".35"/><path d="M32 31.5L2 24.5V39Z" fill="#ffe9a3" opacity=".28"/><path d="M12 22h.1M20 43h.1M10 47h.1M55 20.5h.1M66 47h.1M78 50h.1M50 45h.1M72 17h.1M8 34h.1M59 53h.1" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".8"/><circle cx="68" cy="43" r="4.5" fill="#f4ecd0"/><circle cx="70" cy="42" r="3.9" fill="#17315a"/>',
            'light'
          ) +
          '<rect x="3" y="58" width="82" height="12" fill="#1c4a7c"/>' +
          twoWay(
            '<path d="M3 58.3C8 55.5 12 56.5 16 56C20 53 25 52.5 30 53L40 52.5C46 53 48 56 53 58.3L58 61H3Z" fill="#0b1626"/><path d="M12 58.5L18 56L23 58.5M33 56L38 58.5L44 56.5" fill="none" stroke="#2a4365" stroke-width=".9" stroke-linecap="round" stroke-linejoin="round"/><path d="M28 36H36L39 54H25Z" fill="#f4f6fb"/><path d="M27.3 40.2H36.7L37.5 45H26.5ZM25.8 49.3H38.2L39 54H25Z" fill="#e4574c"/><path d="M25.5 34H38.5V36.5H25.5Z" fill="#2b3a55"/><path d="M28.5 28.5H35.5V34H28.5Z" fill="#ffe9a3"/><path d="M32 28.5V34M28.5 28.5V34M35.5 28.5V34" stroke="#2b3a55" stroke-width=".8"/><path d="M27 28.7C28.5 25.5 30.5 24.5 32 24.5S35.5 25.5 37 28.7Z" fill="#e4574c"/><path d="M32 24.5V22.5" stroke="#e4574c" stroke-width="1" stroke-linecap="round"/><path d="M30.7 54V51.5C30.7 49.9 33.3 49.9 33.3 51.5V54Z" fill="#2b3a55"/><path d="M9 56.5V51.5L13 48.5L17 51.5V55.5Z" fill="#f4f6fb"/><path d="M7.5 52L13 47.5L18.5 52Z" fill="#e4574c"/><path d="M11.5 52.5H14V55H11.5Z" fill="#ffd66b"/>',
            'rock'
          ) +
          twoWay(
            '<path d="M56 60.5H64M69 59.7H77M50 62.7H58M74 62.3H82M63 63.3H69" stroke="#ffe9a3" stroke-width=".9" stroke-linecap="round" opacity=".75"/><path d="M3 62C7 60.5 10 60.5 14 62S21 63.5 25 62S32 60.5 36 62S43 63.5 47 62" fill="none" stroke="#7fb3e6" stroke-width=".9" stroke-linecap="round" opacity=".8"/>',
            'waves'
          ) +
          twoWay(
            `<path d="M3 3H85V5.8H3Z" fill="#f4c653"/><path d="M3 ${hang(3).toFixed(1)}Q44 ${(2 * hang(44) - hang(3)).toFixed(1)} 85 ${hang(85).toFixed(1)}" fill="none" stroke="#e9d9ae" stroke-width="1"/>${[9.5, 19.4, 29.2, 39.1, 48.9, 58.8, 68.6, 78.5].map((x, i) => `<g transform="translate(${x} ${hang(x).toFixed(1)}) rotate(${((44 - x) * 0.1).toFixed(1)})">${FLAGS[(i * 5 + 1) % 6]}<path d="M-4 0H4V8.5H-4Z" fill="none" stroke="#0a1424" stroke-width=".6"/></g>`).join('')}`,
            'flags'
          ),
        {
          defs: '<linearGradient id="dark" gradientUnits="userSpaceOnUse" x1="0" y1="14" x2="0" y2="114"><stop stop-color="#0d1c36"/><stop offset=".5" stop-color="#27508a"/><stop offset="1" stop-color="#0d1c36"/></linearGradient>',
        }
      ),
  },
};
