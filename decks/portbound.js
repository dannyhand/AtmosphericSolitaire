// Portbound: the harbour at dusk on both sides of the ship's wheel, under the yards with their
// furled sails and the red lamp and the green one. The court is the ship's bell, a lantern and the
// wheel, there's an anchor in each of the suits, and the aces have a wheel of their own.
import letters from './letters/nameboard.js';
import { SOFT, around, back, both, hat, shape, star, twoWay } from './kit.js';

// ---------------- the suits and the aces ----------------
// where the anchor hangs in each suit, and how big it is: [y, size]
const ANCHORS = [
  [0, 0.95],
  [0.7, 1],
  [0.5, 1.02],
  [0.2, 0.98],
];
/** A suit with an anchor cut out of it. */
const anchored = (suit) =>
  `${shape(SOFT, suit)}<g class="k-cut" transform="translate(0 ${ANCHORS[suit][0]}) scale(${ANCHORS[suit][1]})"><path class="k-line" style="stroke-width:1.9" d="M0-4.6V7.4M-3.4-1.8H3.4M-6.2 2.6C-5.6 5.6-3 7.5 0 7.5S5.6 5.6 6.2 2.6"/><circle class="k-line" style="stroke-width:1.6" cy="-6.4" r="1.9"/><path d="M-8 4.4L-6.6 .4L-3.8 3.4ZM8 4.4L6.6 .4L3.8 3.4Z"/></g>`;
// a handle at the end of a spoke, from 24 to 31 above the hub
const HANDLE =
  'M-1.2-23.5V-25.2C-2.5-26-2.3-29-1.4-30.3C-.8-31.2 .8-31.2 1.4-30.3C2.3-29 2.5-26 1.2-25.2V-23.5Z';

// where the pieces of the wheel's rim meet
const JOINTS = Array.from({ length: 8 }, (_, i) => ((22.5 + i * 45) * Math.PI) / 180)
  .map((a) => [20.4, 24.4].map((r) => `${(Math.sin(a) * r).toFixed(1)} ${(-Math.cos(a) * r).toFixed(1)}`))
  .map(([from, to]) => `M${from}L${to}`)
  .join('');

// ---------------- the court ----------------
// the lines on what's of brass or shines: the same on every card
const BROWN = '#4a2716';
const COURTS = {
  // the ship's bell
  11: (put) =>
    '<g class="k-line k-soft" style="stroke-width:2"><path d="M12.5 68C9.5 74 8.8 80 10 86M6 65C2.6 73 2 81 3.6 89"/><path d="M77 76C79.4 82 79.6 88 78 94M82.6 72.5C85.6 80 85.6 88 83.6 96"/></g>' +
    '<g transform="rotate(7 44 88)"><path class="k-edge" d="M40.6 105H47.4L49 113C49.6 117 47.4 119.4 44 119.4S38.4 117 39 113Z"/><path class="k-edge" d="M44 57C55.5 57 60 66 61 79C61.8 90 64.5 96 71 100.5V103H17V100.5C23.5 96 26.2 90 27 79C28 66 32.5 57 44 57Z"/><path class="k-edge" d="M16 100H72C74 100 75.4 101.5 75.4 103.4S74 107 72 107H16C14 107 12.6 105.4 12.6 103.4S14 100 16 100Z"/>' +
    `<g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.4" d="M32.4 63.4C38 65.6 50 65.6 55.6 63.4M24.6 95.6L33 96.6M55 96.6L63.4 95.6"/><circle cx="36" cy="72.6" r="4"/><circle cx="52" cy="72.6" r="4"/><path class="k-line" style="stroke-width:2" d="M39.2 79.4Q44 83.6 48.8 79.4"/>${put(44, 92, 11.5)}</g><circle cx="37" cy="71.8" r="1.7"/><circle cx="53" cy="71.8" r="1.7"/>${hat(11, 44, 59, 0.88, -3)}</g>`,
  // a lantern, with its light
  12: (put) =>
    both(
      '<path class="k-line k-soft" style="stroke-width:1.9" d="M17 80L9.4 76.4M15.4 89H6.4M16.6 98.2L9 101.8"/>'
    ) +
    '<path class="k-line" style="stroke-width:1.9" d="M22.4 72.6C17.4 50 29 38.6 44 38.6S70.6 50 65.6 72.6"/>' +
    '<path class="k-edge" d="M35.4 59.4H52.6L55 64H33Z"/><path class="k-edge" d="M33.6 63H54.4L65.4 73H22.6Z"/><path class="k-edge" d="M21.6 71.8H66.4C67.9 71.8 69 72.9 69 74.3S67.9 76.8 66.4 76.8H21.6C20.1 76.8 19 75.7 19 74.3S20.1 71.8 21.6 71.8Z"/>' +
    '<path opacity=".2" d="M27.4 78H60.6L62.6 102H25.4Z"/><path class="k-line" style="stroke-width:3.2;stroke-linecap:butt" d="M27 77.8L25 102.4M61 77.8L63 102.4"/><path class="k-line" style="stroke-width:1.6" d="M26.6 89.6H32.6M55.4 89.6H61.4"/><circle class="k-soft" cx="44" cy="89.6" r="11.6"/><circle class="k-gold" cx="44" cy="89.6" r="10"/>' +
    `<path class="k-line" style="stroke-width:1.7;stroke:${BROWN}" d="M37.2 87.6Q39.6 90.4 42 87.6M46 87.6Q48.4 90.4 50.8 87.6M41.6 93.6Q44 95.7 46.4 93.6"/>` +
    '<path class="k-edge" d="M27 113H61L63 119.5H25Z"/><path class="k-edge" d="M21.4 102H66.6C68.6 102 70 103.5 70 105.4V111.6C70 113.5 68.6 115 66.6 115H21.4C19.4 115 18 113.5 18 111.6V105.4C18 103.5 19.4 102 21.4 102Z"/>' +
    `<g class="k-cut">${put(44, 108.5, 10.6)}<circle cx="24" cy="108.5" r="1.1"/><circle cx="64" cy="108.5" r="1.1"/></g>${hat(12, 44, 61.8, 0.84)}`,
  // the wheel
  13: (put) =>
    `<g transform="translate(44 89.3)">${around(8, `<path d="${HANDLE}M-1.8-14H1.8V-21H-1.8Z"/>`)}<path fill-rule="evenodd" d="M0-25A25 25 0 1 1 0 25A25 25 0 1 1 0-25ZM0-19.8A19.8 19.8 0 1 0 0 19.8A19.8 19.8 0 1 0 0-19.8Z"/><g class="k-cut k-line"><circle class="k-soft" style="stroke-width:1.1" r="22.5"/><path style="stroke-width:1.3" d="${JOINTS}"/></g><circle r="16"/><circle class="k-gold" r="14"/></g>` +
    `<g fill="${BROWN}"><circle cx="38.2" cy="82.8" r="3.5"/><circle cx="49.8" cy="82.8" r="3.5"/><path class="k-line" style="stroke-width:1.8;stroke:${BROWN}" d="M40.2 88.6Q44 91.2 47.8 88.6"/></g><g class="k-gold"><circle cx="39.1" cy="81.9" r="1.4"/><circle cx="50.7" cy="81.9" r="1.4"/></g><circle class="k-cut" cx="44" cy="99.4" r="6.2"/>${put(44, 99.3, 8.8)}${hat(13, 44, 67.6, 1.1)}`,
};

// ---------------- the back ----------------
/** One of the ship's lamps, 14 high, hanging from 0,0. */
const lamp = (light, bright) =>
  `<circle cy="8.6" r="11" fill="url(#${light})"/><path d="M0-3V2" stroke="#1d1436" stroke-width=".8"/><path d="M-1.6 3.6C-1.6 .6 1.6 .6 1.6 3.6" fill="none" stroke="#c78a3c" stroke-width=".9"/><path d="M-1.8 2.8H1.8L4 5.4H-4Z" fill="#e2a64c"/><path d="M-3.4 5.4H3.4L4.2 11.6H-4.2Z" fill="${bright}"/><ellipse cy="8.8" rx="1.7" ry="2.4" fill="#fff" opacity=".85"/><path d="M0 5.4V11.6M-3.8 8.5H3.8" stroke="#5e3420" stroke-width=".6"/><path d="M-4.8 11.4H4.8V13.2H-4.8Z" fill="#e2a64c"/>`;
/** A house on the shore, its feet at y: [x, how wide, how high]. Its windows are lit. */
const house = ([x, y, w, h], i) =>
  `<path d="M${x} ${y}V${y - h}H${x + w}V${y}Z" fill="${['#4a3370', '#573b79', '#40295f'][i % 3]}"/><path d="M${x - 0.7} ${y - h}L${x + w / 2} ${y - h - 2.3}L${x + w + 0.7} ${y - h}Z" fill="#2f1e4c"/><path d="M${x + w * 0.2} ${y - h * 0.72}h1.2v1.5h-1.2ZM${x + w * 0.6} ${y - h * (i % 2 ? 0.72 : 0.42)}h1.2v1.5h-1.2Z" fill="#ffd67c"/>`;
// those on the hill first, and those at the water in front of them
const HOUSES = [
  [58, 41.5, 4.6, 4.2],
  [66, 39.6, 5, 4.6],
  [73.5, 38.4, 4.8, 4.4],
  [80, 37.6, 5, 5],
  [50, 46.6, 5, 4.2],
  [56.4, 46.6, 5.4, 5.6],
  [63.6, 46.6, 4.6, 4.4],
  [69.4, 46.6, 5.6, 6],
  [76.8, 46.6, 5, 4.8],
];

export default {
  colours: {
    face: '#372850',
    ink: '#fff0e0',
    red: '#ff9b7f',
    back: '#41306a',
    line: '#ffb057',
    emblem: '#7fe0b4',
    gold: '#ffc35c',
    edge: '#9a7cb4',
  },
  art: {
    letters,
    // with an anchor
    pip: (suit, place) => (place === 'middle' ? anchored(suit) : shape(SOFT, suit)),
    // a wheel
    ace: () =>
      `<g opacity=".6">${around(8, `<path transform="scale(1.17)" d="${HANDLE}"/>`)}<path fill-rule="evenodd" d="M0-28.8A28.8 28.8 0 1 1 0 28.8A28.8 28.8 0 1 1 0-28.8ZM0-24A24 24 0 1 0 0 24A24 24 0 1 0 0-24Z"/></g><circle class="k-cut k-line" style="stroke-width:1.1" opacity=".7" r="26.4"/>`,
    // the bell, a lantern and the wheel
    court: (rank, put) => COURTS[rank](put),
    // two harbours and the wheel
    back: (c) =>
      back(
        c,
        twoWay(
          // the sky, the moon and the far hills
          '<rect x="3" y="3" width="82" height="45" fill="url(#dusk)"/><path d="M26 21h.1M47 19.6h.1M39 25h.1M56 23h.1M62.6 18.6h.1M20.5 31h.1M31.6 29.6h.1" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".85"/><path d="M44.4 27.5A5.4 5.4 0 1 0 50 34A4.6 4.6 0 0 1 44.4 27.5Z" fill="#fff2cf"/>' +
            '<path d="M6 38.4H26C24 36.6 15 36.4 6 38.4ZM20 42H40C37 40.4 27 40.4 20 42Z" fill="#8c4a86" opacity=".75"/><path d="M40 47C50 43.4 56 36.6 66 34C73 32 80 32.6 86 32V47Z" fill="#7d4a86"/><path d="M46 47C54 45.6 58 41 67 38.4C74 36.4 80 36.6 86 36V47Z" fill="#54387a"/>' +
            // the lighthouse at the end of its wall, and the town
            '<circle cx="18.6" cy="33.6" r="9" fill="url(#glow)"/><path d="M16.6 46L17.2 36H20L20.6 46Z" fill="#6b4682"/><path d="M16.6 34H20.6V36H16.6Z" fill="#40295f"/><path d="M17.2 31.6H20V34H17.2Z" fill="#fff0c0"/><path d="M16.4 31.8L18.6 29L20.8 31.8Z" fill="#40295f"/><path d="M3 45.4H27L29 47H3Z" fill="#3a2659"/>' +
            HOUSES.map(house).join('') +
            '<path d="M42 46.4H86V48H40Z" fill="#33214f"/>',
          'town'
        ) +
          // the water between them, with their lights on it
          '<rect x="3" y="47" width="82" height="34" fill="url(#water)"/>' +
          twoWay(
            '<path d="M14 49.6H23M16.4 51.6H21.4M12.6 53.6H18.6M15 55.6H20M52 49.6H56M59 49.8H64M67 49.6H73M77 49.8H81M57 51.8H61M69.6 51.8H75M79.6 52H83M73 54H77" stroke="#ffd58c" stroke-width=".9" stroke-linecap="round" opacity=".85"/><path d="M6 58.6H13M72 58H82M5 62.4H10M77 62H83" stroke="#d58fa6" stroke-width=".8" stroke-linecap="round" opacity=".7"/>',
            'lights'
          ) +
          twoWay(
            // a yard with its sail tied up under it, and the lamps
            `<g transform="translate(13 14)">${lamp('red', '#f0483c')}</g><g transform="translate(75 14)">${lamp('green', '#33bd74')}</g>` +
              `${[4, 15.5, 27, 38.5, 50, 61.5, 73].map((x) => `<path d="M${x - 0.6} 7H${x + 11.6}C${x + 11.4} 12 ${x + 8.6} 15.2 ${x + 5.5} 16.6C${x + 2.4} 15.2 ${x - 0.4} 12 ${x - 0.6} 7Z" fill="url(#cloth)"/><path d="M${x + 1.6} 10C${x + 3.6} 12.6 ${x + 7.4} 12.6 ${x + 9.4} 10" fill="none" stroke="#a07a92" stroke-width=".6"/>`).join('')}` +
              '<path d="M3 5H85V8.6H3Z" fill="#4a2a3c"/><path d="M3 5H85V6.1H3Z" fill="#c47a58"/><path d="M15.5 4.6V9.8M27 4.6V9.8M38.5 4.6V9.8M50 4.6V9.8M61.5 4.6V9.8M73 4.6V9.8" stroke="#2c1a30" stroke-width="1.7" stroke-linecap="round"/>',
            'yard'
          ) +
          // the wheel
          `<g transform="translate(44 64)"><circle r="17.6" fill="#241540" opacity=".28"/>${around(8, `<path transform="scale(.72)" d="${HANDLE}" fill="#d58248" stroke="#3a1d2c" stroke-width="1.1"/><path d="M-1-5V-14H1V-5Z" fill="#c06f3c" stroke="#3a1d2c" stroke-width=".7"/>`)}<g fill="none"><circle r="15.6" stroke="#3a1d2c" stroke-width="5.4"/><circle r="15.6" stroke="#c06f3c" stroke-width="4"/><circle r="16.6" stroke="#e89a5c" stroke-width="1.1"/><circle r="14.7" stroke="#ffc861" stroke-width="1"/></g><circle r="6.6" fill="#8d4a30" stroke="#3a1d2c" stroke-width=".8"/><circle r="4.4" fill="#ffc861"/><path d="${star(8, 3.7, 1.2)}" fill="#7a3d2a"/></g>`,
        {
          defs:
            '<linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2a2160"/><stop offset=".42" stop-color="#5b3580"/><stop offset=".78" stop-color="#d06a72"/><stop offset="1" stop-color="#ffb066"/></linearGradient><linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#e48766"/><stop offset=".3" stop-color="#84508c"/><stop offset=".5" stop-color="#5b3b7c"/><stop offset=".7" stop-color="#84508c"/><stop offset="1" stop-color="#e48766"/></linearGradient><linearGradient id="cloth" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#b99aa6"/><stop offset="1" stop-color="#ffd9b0"/></linearGradient>' +
            [
              ['red', '#ff5a48'],
              ['green', '#3fe08c'],
              ['glow', '#ffe2a0'],
            ]
              .map(
                ([id, colour]) =>
                  `<radialGradient id="${id}"><stop stop-color="${colour}" stop-opacity=".75"/><stop offset="1" stop-color="${colour}" stop-opacity="0"/></radialGradient>`
              )
              .join(''),
        }
      ),
  },
};
