// Burrow: rooms with their lamps lit under the lawn, on both sides of a tunnel with a round door.
// The court is a chipmunk with an acorn, a sleeping dormouse and a mole, there's a front door in
// each of the suits, and oak leaves and acorns lie around the aces.
import letters from './letters/cosy.js';
import { SOFT, around, back, both, hat, ribbon, round, shape, stamp, twoWay } from './kit.js';

// ---------------- the suits and the aces ----------------
/** A round-topped door with a window in it, in the middle of a suit: at x, y and `size` big. */
const door = (x, y, size) =>
  `<g transform="translate(${x} ${y}) scale(${size})"><path class="k-cut" d="M-4.6 7V-1.6C-4.6-8.4 4.6-8.4 4.6-1.6V7Z"/><path d="M-2.5-2.2C-2.5-5.4 2.5-5.4 2.5-2.2Z"/><circle cx="2.6" cy="2" r=".85"/><g class="k-line" opacity=".5"><path style="stroke-width:.8;stroke-linecap:butt" d="M-1.5-.4V7M1.4-.4V7"/></g><path class="k-cut" d="M-.4-5H.4V-2H-.4Z"/></g>`;
// where the door is in each
const DOORS = [
  [0, 0.4, 0.74],
  [0, 0.4, 0.95],
  [0, 1.8, 0.92],
  [0, 1.2, 0.86],
];
const SUITS = SOFT.map((d, suit) => `<path class="pip" d="${d}"/>${door(...DOORS[suit])}`);
// an oak leaf that grows up from 0,0, and the vein in it
const OAK =
  'M0 0C-1.6-.8-3.8-1.2-3.6-3C-3.4-4.3-2.1-4.1-2.3-5.1C-2.6-6.3-4.5-6.5-3.9-8.2C-3.3-9.7-1.7-9-1.5-10.1C-1.3-11.5-1.5-13 0-13.6C1.5-13 1.3-11.5 1.5-10.1C1.7-9 3.3-9.7 3.9-8.2C4.5-6.5 2.6-6.3 2.3-5.1C2.1-4.1 3.4-4.3 3.6-3C3.8-1.2 1.6-.8 0 0Z';
// an acorn that hangs down from 0,0: the nut, and its cup
const NUT = 'M-3.3 3.6C-3.3 7.4-1.8 9.6 0 11C1.8 9.6 3.3 7.4 3.3 3.6Z';
const CUP = 'M-4 3.7C-4.4 1-2.4-.4-.5-.5L-.4-2.3L.6-2.3L.5-.5C2.4-.4 4.4 1 4 3.7C2.6 4.6-2.6 4.6-4 3.7Z';

// ---------------- the court ----------------
// the mole's hill, the clods on it, and the claws of one hand
const HILL =
  'M3 119.5C7 114 14 111.4 21 112.4C27 110 33 111.6 37 113.8C42 112.6 47 112.6 51 113.8C56 110.6 62 110 67 112.4C74 111.4 81 114 85 119.5Z';
const CLODS = [
  [38.5, 117, 1.6],
  [49, 116.6, 1.9],
  [44, 118.6, 1.1],
  [6.8, 117.6, 1.2],
  [81, 117.8, 1.2],
]
  .map((p) => round(...p))
  .join('');
const CLAWS = [-9.2, -4.7, 0, 4.7, 9.2]
  .map((x) =>
    stamp('M-1.9 0C-2.1 4-1.6 7.4 0 9.8C1.6 7.4 2.1 4 1.9 0Z', 21.3 + x, 108.4 - Math.abs(x) * 0.12, -x * 1.3)
  )
  .join('');
const COURTS = {
  // a chipmunk with an acorn
  11: (put) =>
    `<path class="k-edge" d="${ribbon([
      [56, 113, 5],
      [68, 112, 7.5],
      [76.5, 101, 8],
      [76, 87, 7],
      [70, 78.5, 3.6],
    ])}"/><path class="k-cut k-line k-soft" style="stroke-width:1.8" d="M60 112.5C69 112 75.5 105 76.2 96C76.6 90 74.5 85 72.5 82"/>` +
    `${both('<circle class="k-edge" cx="26" cy="59.5" r="6.6"/><circle class="k-cut" cx="26.5" cy="60" r="3.4" opacity=".5"/><path class="k-edge" d="M35 113.5C31 111 24.5 112.5 24 116.5C23.8 118.5 25 119.5 27 119.5H37Z"/>')}<path class="k-edge" d="M44 86C56 86 61.5 95 61.5 106C61.5 115 55.5 118.8 44 118.8S26.5 115 26.5 106C26.5 95 32 86 44 86Z"/>` +
    '<path class="k-edge" d="M44 54.5C56 54.5 63.5 61 65.5 70C69.8 74 69.5 82.5 62.5 86C57.5 88.6 50.5 89.3 44 89.3S30.5 88.6 25.5 86C18.5 82.5 18.2 74 22.5 70C24.5 61 32 54.5 44 54.5Z"/>' +
    `<g class="k-cut">${both('<path class="k-line" style="stroke-width:2" d="M39 60.5C38.2 62.6 37.9 64.6 38.2 66.6M38.6 78.6C34.2 76.8 28 77 22.6 79.6"/><path class="k-line k-soft" style="stroke-width:1.7" d="M37.4 83.4C33.2 81.8 28.6 82.2 24.8 84.4"/><circle cx="33.4" cy="71.2" r="4.3"/>')}<path class="k-line" style="stroke-width:2" d="M44 60V68.6"/><path d="M41.4 76.2C41.4 74.8 46.6 74.8 46.6 76.2C46.6 78.1 45.2 79 44 79S41.4 78.1 41.4 76.2Z"/><path class="k-line" style="stroke-width:1.3" d="M44 79V80.8Q41.6 82.8 39 81.6M44 80.8Q46.4 82.8 49 81.6"/><path d="M41.6 82.4H46.4V85.6C46.4 86.4 45.8 86.8 45.2 86.8H42.8C42.2 86.8 41.6 86.4 41.6 85.6Z"/></g><path class="k-line" style="stroke-width:.8" d="M44 82.6V86.6"/>${both('<circle cx="34.2" cy="71.4" r="2.6"/>')}<g class="k-cut"><circle cx="33.2" cy="70.4" r=".95"/><circle cx="52.8" cy="70.4" r=".95"/></g>` +
    `<path class="k-edge k-cut" fill="currentColor" d="M34.8 99.5H53.2C53.2 108.6 49.6 113.6 44 117.4C38.4 113.6 34.8 108.6 34.8 99.5Z"/><path class="k-line" style="stroke-width:1.5" d="M34.8 99.5C34.8 108.6 38.4 113.6 44 117.4C49.6 113.6 53.2 108.6 53.2 99.5"/>${put(44, 108.4, 8.8)}<path class="k-edge" d="M33.2 100.2C32 94 36.5 91.4 43 91.2L43.2 88.6H45.4L45.2 91.2C51.5 91.4 56 94 54.8 100.2C51 102.4 37 102.4 33.2 100.2Z"/><path class="k-cut k-line k-soft" style="stroke-width:1" d="M37 94.5L42 101M42.5 92.5L48 101M48.5 93L53 98.6M51 94.5L46 101M45.5 92.5L40 101M39.5 93L35 98.6"/>` +
    `${both('<path class="k-edge" d="M27.8 95C28 99.6 30.4 103.8 34.4 105.2C37 106 38.8 103.8 37.6 101.8C36.4 100 35 98.2 34.8 94.6Z"/>')}${hat(11, 43.5, 58.4, 0.88, -4)}`,
  // a dormouse, asleep
  12: (put) =>
    '<g class="k-soft"><path class="k-line" style="stroke-width:1.3" d="M65 38.5V43.5"/><path d="M60.5 47.5L63 43.5H67L69.5 47.5Z"/><path fill-rule="evenodd" d="M61 48.3H69V58.5H61ZM62.7 49.8V57H67.3V49.8Z"/><path d="M60 59.3H70V61H60Z"/></g><path class="k-soft" d="M43.6 58.6H49.6V60L46 64H49.8V65.6H43.2V64.2L46.8 60.2H43.6ZM51.4 48.4H56V49.5L53.3 52.6H56.2V53.9H51V52.8L53.7 49.7H51.4Z"/>' +
    `<path class="k-soft" d="${[
      [18, 116.5, -74],
      [16, 113, -48],
      [70, 116.5, 74],
      [73.5, 112, 46],
      [30, 118.5, -88],
      [58, 118.5, 88],
    ]
      .map(([x, y, deg]) => stamp(OAK, x, y, deg, 1.02))
      .join('')}"/>` +
    '<path class="k-edge" d="M12.5 97C11.5 80 26 66.5 46 66.5C66 66.5 78.5 80 77 97C76 109.5 62 116.5 44.5 116.5C27 116.5 13.5 110 12.5 97Z"/><circle class="k-edge" cx="18.8" cy="79.5" r="6.8"/><circle class="k-edge" cx="43.5" cy="78" r="6.8"/><g class="k-cut k-soft"><circle cx="18.8" cy="79.5" r="3.4"/><circle cx="43.5" cy="78" r="3.4"/></g>' +
    `<path class="k-edge" d="M31 76.5C41.5 76.5 48.5 83 48.5 91.5C48.5 100.5 41 106.5 31 106.5S13 100.5 13 91.5C13 83 20.5 76.5 31 76.5Z"/><g class="k-cut"><path class="k-line" style="stroke-width:2" d="M19.4 90.4Q23.2 94.2 27 90.4M35 90.4Q38.8 94.2 42.6 90.4"/><path class="k-line" style="stroke-width:1.3" d="M19.6 90.9L17.8 92.4M21.4 92.6L20.4 94.6M42.4 90.9L44.2 92.4M40.6 92.6L41.6 94.6"/><path d="M28.8 95C28.8 93.8 33.2 93.8 33.2 95C33.2 96.7 32 97.4 31 97.4S28.8 96.7 28.8 95Z"/><path class="k-line" style="stroke-width:1.2" d="M31 97.4V98.6Q29.2 100.2 27.2 99.2M31 98.6Q32.8 100.2 34.8 99.2"/>${put(61.5, 86, 15)}</g>` +
    `<path class="k-edge" d="${ribbon([
      [75, 93, 2],
      [73.5, 103, 7],
      [60, 111, 9],
      [43, 112.5, 9.2],
      [27, 109.5, 7.6],
      [15.5, 103.5, 2.4],
    ])}"/><path class="k-cut k-line k-soft" style="stroke-width:1.4" d="M66.5 104.5Q64 107.5 60 108.5M59.5 114Q55 115.5 51 115M50.5 107.5Q46.5 108.8 42.5 108M43 116.5Q38 116.6 34.5 115M34 107.6Q30.5 107.6 27.5 106M26 112.6Q22.5 111.4 20.5 109"/>${hat(12, 31, 80.2, 0.8, -3)}`,
  // a mole
  13: (put) =>
    '<path class="k-edge" d="M44 58C58 58 66.5 72 67.5 114H20.5C21.5 72 30 58 44 58Z"/><path class="k-cut k-line k-soft" style="stroke-width:1.2" d="M34.5 87.5L18.5 84.5M34.8 90.3L19.5 92M53.5 87.5L69.5 84.5M53.2 90.3L68.5 92"/>' +
    '<path class="k-edge" d="M44 69.5C49.4 69.5 53.4 78 53 85.5C52.6 91.6 49 94.4 44 94.4S35.4 91.6 35 85.5C34.6 78 38.6 69.5 44 69.5Z"/><g class="k-cut"><ellipse cx="44" cy="86.6" rx="5.6" ry="4.4"/><path class="k-line" style="stroke-width:1.5" d="M37.6 95.6Q44 100.4 50.4 95.6"/><path d="M41.2 97.6H46.8V101C46.8 101.8 46.2 102.4 45.4 102.4H42.6C41.8 102.4 41.2 101.8 41.2 101Z"/><circle cx="33.8" cy="74" r="3.1"/><circle cx="54.2" cy="74" r="3.1"/></g><path class="k-line" style="stroke-width:.9;stroke-linecap:butt" d="M44 97.8V102.4"/><ellipse cx="42.4" cy="85" rx="1.7" ry="1.1" transform="rotate(-24 42.4 85)"/><circle cx="34.5" cy="74.3" r="1.6"/><circle cx="53.5" cy="74.3" r="1.6"/>' +
    `<g class="k-gold"><circle class="k-line" style="stroke-width:1.7" cx="33.8" cy="74" r="5.7"/><circle class="k-line" style="stroke-width:1.7" cx="54.2" cy="74" r="5.7"/><path class="k-line" style="stroke-width:1.7" d="M39.3 72.6Q44 69.6 48.7 72.6"/></g><g class="k-cut">${put(44, 108.4, 9.6)}</g>` +
    `<path class="k-cut" d="${HILL}"/><path opacity=".42" d="${HILL}"/><path opacity=".5" d="${CLODS}"/>` +
    `${both(`<path class="k-edge" d="${CLAWS}"/><path class="k-edge" d="M9.8 104C9.2 97.8 15 94.6 21.4 94.6S33.4 97.8 32.8 104C32.5 107.6 30.4 110 27.6 110.4H15C12.2 110 10.1 107.6 9.8 104Z"/><path class="k-cut" opacity=".3" d="M14 104.2C13.8 100.6 17 98.6 21.4 98.6S28.8 100.6 28.6 104.2C28.4 106.8 25.4 108 21.4 108S14.2 106.8 14 104.2Z"/>`)}${hat(13, 44, 61.4, 1.04)}`,
};

// ---------------- the back ----------------
/** A room with a round roof: its middle, floor, width and height, the colour of its walls and what's in it. */
const room = (x, floor, wide, tall, wall, inside) => {
  const w = wide / 2;
  const top = floor - tall;
  const walls = `M${x - w} ${floor}V${(top + tall * 0.55).toFixed(1)}C${x - w} ${(top + tall * 0.02).toFixed(1)} ${x + w} ${(top + tall * 0.02).toFixed(1)} ${x + w} ${(top + tall * 0.55).toFixed(1)}V${floor}Z`;
  return `<path d="${walls}" fill="${wall}" stroke="#2a1908" stroke-width="4"/><path d="${walls}" fill="url(#lamp)" stroke="#b98a44" stroke-width="1"/>${inside}`;
};
/** A lantern that hangs at x, y. */
const lantern = (x, y) =>
  `<path d="M${x} ${y - 5}V${y - 1.6}" stroke="#2a1908" stroke-width=".8"/><path d="M${x - 2.6} ${y}L${x - 1.2} ${y - 1.8}H${x + 1.2}L${x + 2.6} ${y}V${y + 5.4}H${x - 2.6}Z" fill="#2a1908"/><path d="M${x - 1.6} ${y + 0.6}H${x + 1.6}V${y + 4.4}H${x - 1.6}Z" fill="#ffe08a"/>`;
/** A daisy in the grass at x, y. */
const daisy = (x, y) =>
  `<path d="M${x} ${y}V${y + 4}" stroke="#4d8a34" stroke-width=".8"/><g transform="translate(${x} ${y})">${around(7, '<ellipse cy="-1.5" rx=".75" ry="1.3" fill="#fff8ea"/>')}<circle r=".95" fill="#ffc43d"/></g>`;
/** A carrot in the earth, with its top at x, y, turned by `deg`. */
const carrot = (x, y, deg) =>
  `<g transform="translate(${x} ${y}) rotate(${deg})"><path d="M-1.9 0C-1.9-1.4 1.9-1.4 1.9 0C1.9 3.4 .9 6.6 0 8.6C-.9 6.6-1.9 3.4-1.9 0Z" fill="#ff8f33" stroke="#7a3a0c" stroke-width=".5"/><path d="M-1.4 2H.2M.2 4H1.1" stroke="#c25f12" stroke-width=".5" stroke-linecap="round"/><path d="M0-.8C-1.4-2.6-2.4-3.6-2.6-5.6M0-.8C-.2-3-.2-4.4 0-6.4M0-.8C1.4-2.6 2.4-3.6 2.6-5.6" stroke="#79b84a" stroke-width="1.1" stroke-linecap="round" fill="none"/></g>`;
const ANT = `<path d="${round(-1.5, 0, 0.9)}${round(0, -0.1, 0.65)}${round(1.4, -0.3, 0.8)}"/><path d="M-1.2 .3L-1.8 1.9M0 .3V1.9M1 .3L1.7 1.9M1.9-.8L2.7-1.7" stroke-width=".4" stroke-linecap="round" fill="none"/>`;
// two hares in bed, under a quilt, and tea on a toadstool
const BEDROOM =
  lantern(70.8, 30.5) +
  '<path d="M41.4 39.5V49.5M65 41.5V49.5" stroke="#a8733a" stroke-width="1.8" stroke-linecap="round"/><path d="M41 45H65.6V48H41Z" fill="#a8733a"/>' +
  `<g fill="#d9b48c"><path d="${stamp('M0 0C-1.6-1.6-2-5-1-7.4C.6-6.4 1.4-2.6 1.2 0Z', 46, 38.6, -14)}${stamp('M0 0C-1.6-1.6-2-5-1-7.4C.6-6.4 1.4-2.6 1.2 0Z', 48.6, 38.2, 12)}"/><circle cx="47.2" cy="40.8" r="3.6"/></g><path d="M44.9 41Q45.7 42 46.5 41M48 41Q48.8 42 49.6 41" fill="none" stroke="#5a3a1c" stroke-width=".7" stroke-linecap="round"/>` +
  '<path d="M43 44.5C43 42 51 41.6 52.4 43.4C56 40.4 62 40.4 65 43.6V46H43Z" fill="#e4574c"/><path d="M49 43.1L51.6 42.9V46H49ZM54.6 41.9L57.4 41.3V46H54.6ZM60.4 41.4L63 42.2V46H60.4Z" fill="#ffc43d"/><path d="M51.6 42.9L54.6 41.9V46H51.6ZM57.4 41.3L60.4 41.4V46H57.4Z" fill="#4f9a8f"/>';
const TEA =
  lantern(20.2, 33.5) +
  '<path d="M18.6 43.5H21.8L22.4 49H18Z" fill="#fff1d6"/><path d="M12.8 43.8C13 40 27.4 40 27.6 43.8Z" fill="#e4574c"/><path d="M15.6 42.6h.01M19.4 41.8h.01M23.4 42.4h.01" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/><path d="M18.2 38.4H22.2C22.4 40 21.6 41 20.2 41S18 40 18.2 38.4ZM22.2 39.2L24 38.2" fill="#8fd0c8" stroke="#8fd0c8" stroke-width=".6"/>';

export default {
  colours: {
    face: '#392810',
    ink: '#fdf2d8',
    red: '#ff9a72',
    back: '#6a481c',
    line: '#b8de5a',
    emblem: '#ffa552',
    gold: '#ffc95e',
    edge: '#a98444',
  },
  art: {
    letters: { ...letters, bold: 0.7 },
    // with a front door
    pip: (suit, place) => (place === 'middle' ? SUITS[suit] : shape(SOFT, suit)),
    // oak leaves and acorns
    ace: () =>
      around(
        6,
        `<path opacity=".42" d="${stamp(OAK, 1, -33, 98, 0.94)}${stamp(OAK, -1, -33, -98, 0.94)}"/><path class="k-edge" style="stroke-width:1.1" d="${stamp(NUT, 0, -36, 0, 0.94)}"/><path class="k-edge" style="stroke-width:.9" d="${stamp(CUP, 0, -36, 0, 0.94)}"/>`
      ),
    // a chipmunk, a dormouse and a mole
    court: (rank, put) => COURTS[rank](put),
    // the rooms under the lawn
    back: (c) =>
      back(
        c,
        twoWay(
          '<path d="M3 20C20 17 34 22 50 19S76 21 86 18V36C70 40 50 34 30 38S12 36 3 38Z" fill="#7a5524" opacity=".7"/><path d="M12 24h.1M33 22.5h.1M82 27h.1M34 53h.1M8 52h.1M80 54h.1M46 53.6h.1M69 54h.1" stroke="#a88a5c" stroke-width="2.4" stroke-linecap="round"/><path d="M34.5 12C33 20 36 27 33 33S32 44 34.5 50M34.4 24C37 26 37.6 28 37.4 31M33.4 34C31.6 36 31 38 31.2 40" fill="none" stroke="#9a6d34" stroke-width="1.1" stroke-linecap="round" opacity=".8"/>',
          'earth'
        ) +
          '<path d="M3 59.4H85M3 68.6H85" stroke="#2a1908" stroke-width="4"/><path d="M3 59.4H85V68.6H3Z" fill="#3a2610"/>' +
          twoWay(
            '<path d="M17.4 48H23V61H17.4ZM56.4 48H62V61H56.4Z" fill="#3a2610" stroke="#2a1908" stroke-width="2.4"/><path d="M17.4 50H23V61H17.4ZM56.4 50H62V61H56.4Z" fill="#3a2610"/><path d="M18.6 51V60M21.8 51V60M18.6 52.6H21.8M18.6 55.2H21.8M18.6 57.8H21.8" stroke="#b98a44" stroke-width=".7" stroke-linecap="round"/><path d="M3 67.6H31" stroke="#b98a44" stroke-width=".9"/>',
            'tunnel'
          ) +
          twoWay(
            `<g fill="#1c1005" stroke="#1c1005"><g transform="translate(9.5 65.2)">${ANT}</g><g transform="translate(16.5 65.2)">${ANT}</g><g transform="translate(23.5 65.2)">${ANT}</g></g><path d="M8 63.4C9.4 61.4 12 61.4 13 62.2C12 63.8 10 64.2 8 63.4Z" fill="#8fc24e"/><circle cx="17" cy="62.8" r="1.4" fill="#e4574c"/>`,
            'ants'
          ) +
          twoWay(
            room(57.6, 49.5, 39, 27.5, '#34427c', BEDROOM) + room(20.2, 49, 21, 23.5, '#5a7a34', TEA),
            'rooms'
          ) +
          '<circle cx="44" cy="64" r="12.6" fill="#2a1908"/><circle cx="44" cy="64" r="11" fill="#3f8a92"/><path d="M38.4 54.6V73.4M44 53V75M49.6 54.6V73.4" stroke="#2c666d" stroke-width=".9"/><circle cx="44" cy="64" r="11" fill="none" stroke="#b98a44" stroke-width="1.5"/><circle cx="44" cy="64" r="5" fill="#ffe08a" stroke="#2a1908" stroke-width="1.3"/><path d="M44 59V69M39 64H49" stroke="#2a1908" stroke-width="1"/>' +
          twoWay('<circle cx="52.2" cy="65.4" r="1" fill="#ffc95e"/>', 'knob') +
          twoWay(
            `<path d="M3 3H85V9.6Q74 7.6 62 9.4T38 9.2T14 9.6T3 9Z" fill="#4f8f38"/><path d="${Array.from({ length: 27 }, (_, i) => `M${3 + i * 3.1} 10.4L${(4 + i * 3.1 + (i % 3) * 0.5).toFixed(1)} ${(6.4 - (i % 2) * 0.9).toFixed(1)}L${(5.6 + i * 3.1).toFixed(1)} 10.4Z`).join('')}" fill="#6fae45"/>${carrot(17.5, 11, 5)}${carrot(25, 11, -6)}${carrot(48.5, 11, 4)}${carrot(56, 11, -5)}${carrot(79, 11, 3)}${daisy(10, 8.2)}${daisy(36.5, 8)}${daisy(67.5, 8.2)}`,
            'lawn'
          ),
        {
          field: '#6a481c',
          defs: '<radialGradient id="lamp" cx=".5" cy=".4" r=".62"><stop stop-color="#ffe6a8" stop-opacity=".85"/><stop offset=".45" stop-color="#ffd98a" stop-opacity=".38"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>',
        }
      ),
  },
};
