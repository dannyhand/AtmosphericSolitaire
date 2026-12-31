// Starboard Serenity: the view over the rail from both sides of the deck, with a coil of rope
// between them. The court is a flying fish, the island and the gull who thinks that the ship is
// his, the suits are sewn from sailcloth, and gulls circle around the aces.
import letters from './letters/breezy.js';
import { SOFT, back, hat, outline, shape, twoWay, within } from './kit.js';

// ---------------- the suits and the aces ----------------
// the seams of a sail that's full of wind: they bend outwards, those at the sides the most
const SEAMS = [-9, -3, 3, 9].map((x) =>
  Array.from({ length: 129 }, (_, i) => {
    const y = -16 + i * 0.25;
    return [x * (1.12 - (y / 16) ** 2 * 0.3), y];
  })
);
// and the band across it, where it's tied up in a strong wind
const REEF = [Array.from({ length: 121 }, (_, i) => [-15 + i * 0.25, 0.6 + ((i - 60) / 60) ** 2 * -1.6])];
const SEWN = SOFT.map((d) => within(outline(d), SEAMS));
const TIED = SOFT.map((d) => within(outline(d), REEF));
/** A suit made of sailcloth. */
const sail = (suit) =>
  `${shape(SOFT, suit)}<g class="k-cut k-line"><path opacity=".5" style="stroke-width:.9" d="${SEWN[suit]}"/><path opacity=".6" style="stroke-width:1.3;stroke-dasharray:1.5 1.9" d="${TIED[suit]}"/></g>`;
// a gull far away, and where they are around an ace: [x, y, how big, how much it leans over]
const GULL = 'M-10 1C-7.4-4.2-3.2-4.6 0-.6C3.2-4.6 7.4-4.2 10 1C7-1.6 3.6-1.2 0 3.2C-3.6-1.2-7-1.6-10 1Z';
const CIRCLING = [
  [0, -30.5, 0.62, -6],
  [21.5, -23, 0.5, 10],
  [30, -1, 0.58, 14],
  [22.5, 22, 0.66, 4],
  [0, 31, 0.6, -8],
  [-22.5, 22, 0.52, -12],
  [-30, -1, 0.66, -10],
  [-21.5, -23, 0.56, 6],
]
  .map(
    ([x, y, size, lean]) =>
      `<path transform="translate(${x} ${y}) rotate(${lean}) scale(${size})" d="${GULL}"/>`
  )
  .join('');

// ---------------- the court ----------------
// the leaves of the palm on the island, around the top of its trunk
const LEAF =
  'M0 0C-6-9-15.5-9.6-21.5-1.4C-22 3.6-21 7.4-19.6 10C-16.6 2.4-9.6-.8 0 0C-9.6 3-13.6 9.6-13 18C-7 15.6-.8 9.4 0 0C1.8 9 6.6 14.6 12.4 16.6C13 9.4 9 3 0 0C9.6 .2 14.2 3.4 17 8.4C18.8-1 11-8.4 0 0C4.6-7.2 10.4-9.4 15.6-8.6C11-16.6 1.4-12.6 0 0C-.6-11.6-8.4-17.4-15.6-15.4C-10.4-12.2-4.6-7.2 0 0Z';
const COURTS = {
  // a flying fish
  11: (put) =>
    '<g transform="translate(49.8 87) rotate(-24)"><path class="k-soft" d="M9-6C12-19 11-33 4-43.5C-3-36-6-22-4-7Z"/>' +
    '<path class="k-edge" d="M30 2C27-9 16-13.6 2-13C-9-12.4-19-7-27-1.5L-38-14C-37.6-7-36-2-33 2C-35.4 6.4-36.4 10.4-37 15.5C-32.4 13.4-29-10-26 6C-17 11.6-8 15 2 15C14 15 26 12 30 2Z"/>' +
    '<path class="k-edge" d="M10-2C7-18-1-34-13-43.5Q-15.5-38.5-19.5-36.5Q-20.5-31-24-28.5Q-23.5-23-26-20Q-23.5-15.5-23.5-12Q-14-6.5-6-1.5C0 1.5 7 1.5 10-2Z"/>' +
    '<g class="k-cut k-line" style="stroke-width:1.3"><path d="M5.6-4C.4-17-6-29-14-37.6M3.6-3.6C-3.4-14.6-11-23.6-19.4-30.6M1.6-3C-5.6-11-13.4-17.6-22-22.4M-.6-2.6C-7-8-14-12.6-20.6-15.2M-29 .6L-34.6-6.4M-28.8 3.6L-33.6 9.6"/><path style="stroke-width:1.8" d="M25.6 7.6C22.8 8.6 20.4 7.6 19 5.2"/></g>' +
    '<circle class="k-cut" cx="18" cy="-3.6" r="4.6"/><circle cx="19.2" cy="-3.8" r="2.2"/></g>' +
    `<g class="k-cut">${put(52.7, 95.6, 10.4)}</g>${hat(11, 60.5, 67.8, 0.88, -17)}` +
    '<path class="k-edge" d="M4 119.5C6 116.5 7.5 114.3 11 114.3C14.5 114.3 15.5 116.6 19 116.6S24.5 113.8 28.5 113.8S34 116.6 38 116.6S44 114.3 47.8 114.3S53.5 116.6 57 116.6S63 114.3 67 114.3S72.5 116.6 76 116.3S81.5 117 84 119.5Z"/><g class="k-soft"><circle cx="7.5" cy="106" r="1.8"/><circle cx="30.5" cy="108.4" r="1.7"/><circle cx="36" cy="111.4" r="1.1"/><circle cx="4.6" cy="110.8" r="1.2"/></g>',
  // the island: sand, and a palm
  12: (put) =>
    '<path class="k-edge" d="M52 90C54.6 79.6 51.6 68.6 45 59.6L49 58.4C56.6 67.4 60.6 79 58.6 90Z"/><path class="k-cut k-line" style="stroke-width:1.3" d="M49.4 68.2L54 66M52.6 74.4L57 73M54 81L58.6 80.4"/>' +
    `<path class="k-edge" transform="translate(46.6 59.6) scale(1.12)" d="${LEAF}"/>` +
    '<path class="k-edge" d="M5 116C9 98.6 25.4 86.4 43 86.4S78 98.6 83 116Z"/>' +
    `<g class="k-cut"><path class="k-line" style="stroke-width:2" d="M29.8 94.8Q33 98.4 36.2 94.8M49.8 94.8Q53 98.4 56.2 94.8"/><path class="k-line" style="stroke-width:1.4" d="M30 95.3L28.4 96.7M31.7 96.8L30.9 98.6M56 95.3L57.6 96.7M54.3 96.8L55.1 98.6"/><path class="k-line" style="stroke-width:1.8" d="M39.6 98.4Q43 101.2 46.4 98.4"/>${put(43, 107.2, 10.8)}<g class="k-soft"><circle cx="17" cy="108.6" r=".9"/><circle cx="21.4" cy="105" r=".8"/><circle cx="69.4" cy="107" r=".9"/><circle cx="65.6" cy="104" r=".8"/><circle cx="73" cy="110" r=".8"/></g></g>` +
    hat(12, 46.6, 57.6, 0.84, -2) +
    '<path class="k-edge" d="M4 119.5C5.5 115 9 113.4 13.5 113.4C17.5 113.4 19 115.4 23 115.4S29 113.2 33.5 113.2S39.5 115.4 44 115.4S50 113.2 54.5 113.2S60.5 115.4 65 115.4S70.5 113.4 74.5 113.4C79 113.4 82.5 115 84 119.5Z"/>',
  // the gull
  13: (put) =>
    '<path class="k-edge" d="M27.5 108H57.5C59 108 60 109 60 110.5V119.5H25V110.5C25 109 26 108 27.5 108Z"/><path class="k-cut k-line k-soft" style="stroke-width:1.4" d="M25.5 112.6H59.5M25.5 116.2H59.5"/>' +
    '<path class="k-gold" d="M37 98H39.4V105.6L43.4 109.6L39.6 109L37.6 110.4L35.6 109L31.6 109.6L37 105.6ZM46.6 98H49V105.6L53 109.6L49.2 109L47.2 110.4L45.2 109L41.6 109.6L46.6 105.6Z"/>' +
    // white, with grey wings that are black at their ends
    '<path d="M56 56.6C64 56.6 69 62 69 69C69 74 66.4 77 66.4 81.4C67.4 92 60 103.4 44.5 103.4C35 103.4 28.5 101.6 22.5 99L8.5 102.4L14 95.4C22 87 34 82.4 41.4 78C43.6 76 43.4 72 43.4 69C43.4 62 48 56.6 56 56.6Z"/><path class="k-cut" d="M56 58.8C62.8 58.8 66.8 63.4 66.8 69C66.8 73.4 64.2 76.6 64.2 81.4C65.2 91 58.4 101.2 44.5 101.2C35.4 101.2 28.8 99.4 22.8 96.8L15.4 98.4C22.6 89.6 35 84.6 42.6 79.8C45.8 77.2 45.6 72.4 45.6 69C45.6 63.4 49.2 58.8 56 58.8Z"/>' +
    '<path class="k-cut" d="M46.5 80C51 87 45.5 95.4 35.5 96.4C25 97.4 14 99.6 4 105.4C7.6 96 17 88.4 27 84.4C34 81.4 43 76 46.5 80Z"/><path class="k-soft" d="M46.5 80C51 87 45.5 95.4 35.5 96.4C25 97.4 14 99.6 4 105.4C7.6 96 17 88.4 27 84.4C34 81.4 43 76 46.5 80Z"/><path d="M22.6 86.4C24.4 90 24 94 21.6 98.2C15.4 99.6 9.4 102 4 105.4C6.8 97.8 14.2 90.6 22.6 86.4Z"/><path class="k-cut k-line" style="stroke-width:1.2" d="M42.6 84.6C40.6 89 35.6 91.6 29.6 92.6"/><g class="k-cut"><circle cx="12.6" cy="97.4" r="1.2"/><circle cx="17.4" cy="93.6" r="1.2"/></g>' +
    '<path class="k-gold" d="M66.2 64.2C72 63 79 64.4 82.6 68C84.6 70.2 84.2 73.6 82.4 75.2C81.4 73.2 79.4 72.8 76.6 73.2C73 73.8 69.4 73.6 66.6 72.4Z"/><path class="k-line" style="stroke-width:1.1" d="M67.4 68.8C71.4 69.4 75.4 69 79 69.8"/><circle cx="77.6" cy="71.8" r="1.25"/>' +
    `<circle cx="59.6" cy="67" r="2.7"/><circle class="k-cut" cx="60.5" cy="66" r=".9"/><path class="k-line" style="stroke-width:1.9" d="M55.4 63.4L62.4 62.8"/>${put(55.2, 89, 12)}${hat(13, 55.4, 60, 0.94, 5)}`,
};

// ---------------- the back ----------------
/** A ring of rope: its edge, the rope itself and the strands that go round it (an even number, so that it's the same upside down). */
const coil = (r) => {
  const strand = (Math.PI * r) / Math.round((Math.PI * r) / 2.3);
  return `<circle r="${r}" stroke="#7d5526" stroke-width="3.3"/><circle r="${r}" stroke="#eacb8c" stroke-width="2.5"/><circle r="${r}" stroke="#bb8f4d" stroke-width="2.3" stroke-dasharray=".55 ${(strand - 0.55).toFixed(4)}"/>`;
};
const BALUSTER =
  'M-1.6 0H1.6V1.2C1 1.6 .9 2.2 1.4 3C2.2 4.4 2 6 1 7.2C.8 7.6 1.6 7.9 1.6 8.4V9.4H-1.6V8.4C-1.6 7.9-.8 7.6-1 7.2C-2 6-2.2 4.4-1.4 3C-.9 2.2-1 1.6-1.6 1.2Z';
const LEAVES =
  'M0 0C-1.4-2.2-3.6-2.4-5 -.6C-3.2-1-1.6-.8 0 0C-2 .2-3.2 1.4-3.4 3.2C-1.6 2.6-.4 1.6 0 0C.6 1.6 1.8 2.6 3.4 3C3.2 1.2 2 .2 0 0C1.6-.8 3.4-1 5-.4C3.6-2.4 1.4-2.2 0 0Z';

export default {
  colours: {
    face: '#fffdf6',
    ink: '#1f4059',
    red: '#c53b2a',
    back: '#2f9fc4',
    line: '#f7e3b4',
    emblem: '#c9793a',
    gold: '#e0982c',
    edge: '#c9ad7d',
  },
  art: {
    letters,
    // sailcloth
    pip: (suit, place) => (place === 'middle' ? sail(suit) : shape(SOFT, suit)),
    // gulls
    ace: () => `<g opacity=".6">${CIRCLING}</g>`,
    // a flying fish, the island and the gull
    court: (rank, put) => COURTS[rank](put),
    // the view from both sides, and the rope between them
    back: (c) =>
      back(
        c,
        twoWay(
          '<rect x="3" y="3" width="82" height="20" fill="url(#sky)"/>' +
            // clouds, gulls, the island
            '<path d="M8 15.5C6 12.5 9 9.5 12 10.5C13 6.5 19.5 5.8 22 9C25.5 6.8 30 9.5 29 12.5C32 12.6 32.5 15.5 30 15.5Z" fill="#fff"/><path d="M8 15.5C10 13.8 13 14.6 15 13.4C18 14.8 21 13 23.5 14C26 13 29 14 30.5 15.4L30 15.5Z" fill="#d5e8f5"/><path d="M36 11.2C35 8.4 38 7.2 39.6 8.4C41 5.8 45.6 6.4 46 9C48.6 8.6 49.6 11.2 48 11.2Z" fill="#fff" opacity=".85"/>' +
            '<path d="M33.5 15.2C34.6 14 35.8 14 36.8 15.2C37.8 14 39 14 40.1 15.2M41.6 17C42.3 16.2 43.2 16.2 43.9 17C44.6 16.2 45.5 16.2 46.2 17" fill="none" stroke="#fff" stroke-width=".9" stroke-linecap="round" stroke-linejoin="round"/>' +
            '<path d="M53 19.5C58 17 61 8 65 7.4C69 8 72.5 17 78 19.5Z" fill="#6fb082"/><path d="M53 19.5C58 17 61 8 65 7.4C63.6 11 65.6 14 64 19.5Z" fill="#4f9474"/><path d="M51.5 20C51 16.8 54 15.6 55.6 16.6C56.8 14.2 60 14.4 61 16.2C62.6 14 66 14.2 66.8 16C68.6 14.2 72 14.6 72.6 16.6C74.8 15.2 78 16.8 77.5 20Z" fill="#2f8a50"/>' +
            `<path d="M56.6 20C56.8 17 56.2 14.8 55 13M74 20C73.8 16.8 74.6 14 76.2 12" fill="none" stroke="#8a5a33" stroke-width=".9"/><path transform="translate(55 13)" d="${LEAVES}" fill="#3fa35c"/><path transform="translate(76.2 12) scale(1.1)" d="${LEAVES}" fill="#3fa35c"/>` +
            // the sea
            '<rect x="3" y="20" width="82" height="24" fill="url(#sea)"/><path d="M48.5 21C52 18.9 77 18.9 81 21Z" fill="#f6dfab"/><path d="M45 21H84C80 23.4 49 23.4 45 21Z" fill="#7fd3d6"/>' +
            '<path d="M8 23.8H15M22 22.4H28M33 24.6H40M58 25H65M72 26.4H79" stroke="#c9eef2" stroke-width=".8" stroke-linecap="round"/><path d="M9 28C11 26.4 14 26.4 16 28M27 27.6C29 26 32 26 34 27.6M45 28.4C47 26.8 50 26.8 52 28.4M63 28.6C65 27 68 27 70 28.6" fill="none" stroke="#c9eef2" stroke-width="1" stroke-linecap="round"/>',
          'view'
        ) +
          twoWay(
            // the deck, with its planks worn by many feet
            '<rect x="3" y="44" width="82" height="20.3" fill="#cf9558"/><path d="M3 44H85V48.6H3Z" fill="#b87a42"/><path d="M3 54.6H85V60.4H3Z" fill="#d9a266"/><path d="M3 48.6H85M3 54.6H85M3 60.4H85M20 44V48.6M66 48.6V54.6M12 54.6V60.4M78 54.6V60.4M31 60.4V64" stroke="#84502a" stroke-width=".8"/><path d="M18.6 45.4v.1M18.6 47.2v.1M21.4 45.4v.1M21.4 47.2v.1M64.6 50.2v.1M64.6 53v.1M67.4 50.2v.1M67.4 53v.1M10.6 56.2v.1M10.6 58.8v.1M13.4 56.2v.1M13.4 58.8v.1M76.6 56.2v.1M76.6 58.8v.1M79.4 56.2v.1M79.4 58.8v.1" stroke="#6b3f20" stroke-width=".9" stroke-linecap="round"/>' +
              '<path d="M7 51.4C11 50.6 15 52 19 51.3M72 51.6C75 50.8 79 52 82 51.4M18 57.6C20 56.8 22 58.2 24 57.4M69 58C70.5 57.2 72.5 58.4 74 57.8M6 62.4H14M74 62.6H82" fill="none" stroke="#9c6334" stroke-width=".6" stroke-linecap="round" opacity=".8"/><path d="M69.5 56.4L72 55.6M20 52.8L24 53.4" stroke="#efc58c" stroke-width=".7" stroke-linecap="round"/>',
            'deck'
          ) +
          twoWay(
            // the rail
            `<g fill="#b5682f">${[9.5, 15.5, 27.5, 33.5, 39.5, 48.5, 54.5, 60.5, 72.5, 78.5].map((x) => `<path transform="translate(${x} 32.6) scale(.98 .92)" d="${BALUSTER}"/>`).join('')}</g><path d="M19 32H24V42H19ZM64 32H69V42H64Z" fill="#8f4d23"/><path d="M19 32H20.6V42H19ZM64 32H65.6V42H64Z" fill="#c97f43"/>` +
              '<path d="M3 41H85V45H3Z" fill="#8f4d23"/><path d="M3 41H85V42.2H3Z" fill="#d18a4c"/><path d="M3 29H85V33.4H3Z" fill="#a35a2a"/><path d="M3 28.6H85V30.6H3Z" fill="#e6a965"/><path d="M12 30.6L13.4 31.5H15.8L17 30.6ZM53 28.6L54 29.4H56L56.8 28.6Z" fill="#8f4d23"/>',
            'rail'
          ) +
          // the rope
          '<circle cx="44" cy="64" r="21" fill="#6b3f20" opacity=".35"/>' +
          twoWay(
            '<g fill="none" stroke-linecap="round"><path d="M61 62C64 70 68 74.5 75 73.4" stroke="#7d5526" stroke-width="3.3"/><path d="M61 62C64 70 68 74.5 75 73.4" stroke="#eacb8c" stroke-width="2.5"/><path d="M61 62C64 70 68 74.5 75 73.4" stroke="#bb8f4d" stroke-width="2.3" stroke-linecap="butt" stroke-dasharray=".55 1.75"/><path d="M73.6 71.8L74.2 75.2" stroke="#c53b2a" stroke-width="1.5"/></g>',
            'end'
          ) +
          `<circle cx="44" cy="64" r="17.5" fill="#7d5526"/><g fill="none" transform="translate(44 64)">${[17.2, 14, 10.8, 7.6, 4.4].map(coil).join('')}</g><circle cx="44" cy="64" r="2.4" fill="#84502a"/>`,
        {
          defs: '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#58b0e6"/><stop offset="1" stop-color="#d9f1f5"/></linearGradient><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2f93c6"/><stop offset=".4" stop-color="#35abc9"/><stop offset="1" stop-color="#2592b6"/></linearGradient>',
        }
      ),
  },
};
