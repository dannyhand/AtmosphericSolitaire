// Drive-In: the picture on the big screen, over the roofs of the cars, with the film itself running between two of
// them. The court is a loudspeaker on its post, a convertible from the front and the projector. Light fans out over the
// suits as it does from the projector, and a reel of film goes around the aces.
import letters from './letters/marquee.js';
import { SOFT, around, back, both, hat, outline, round, shape, star, twoWay, within } from './kit.js';

// ---------------- the suits and the aces ----------------
// rays from below the suit, up and out
const RAYS = [-64, -46, -28, -10, 10, 28, 46, 64].map((deg) => {
  const a = (deg * Math.PI) / 180;
  return Array.from({ length: 116 }, (_, i) => [Math.sin(a) * (9 + i / 4), 13 - Math.cos(a) * (9 + i / 4)]);
});
const LIT = SOFT.map((d) => within(outline(d), RAYS));
/** A suit with light on it. */
const beams = (suit) =>
  `${shape(SOFT, suit)}<path class="k-cut k-line" opacity=".62" style="stroke-width:1.3" d="${LIT[suit]}"/>`;
// film: two edges with holes along them, and the lines between the pictures
const FILM =
  '<circle class="k-line" style="stroke-width:11" r="30.4"/>' +
  `<g class="k-cut">${around(30, '<rect x="-1.2" y="-35" width="2.4" height="2" rx=".5"/><rect x="-1" y="-27.6" width="2" height="1.8" rx=".5"/>')}${around(15, '<rect x="-.5" y="-32.2" width="1" height="3.8"/>')}</g>`;

// ---------------- the court ----------------
const COURTS = {
  // the loudspeaker for a car's window
  11: (put) =>
    // its post, with a hook, and the wire
    '<path class="k-soft" d="M40.6 96H47.4V120H40.6Z"/><path class="k-soft" d="M30 116.4H58V120H30Z"/><path class="k-line" style="stroke-width:2" d="M62 104C74 104 78 110 72 113.6S60 110 64 106.6C70 102 82 108 79.4 119.6"/>' +
    // what comes out of it
    '<g class="k-gold k-line" style="stroke-width:2.2"><path d="M14.4 74C12 79 12 86 14.4 91M9 70C5.4 78 5.4 87 9 95M73.6 74C76 79 76 86 73.6 91M79 70C82.6 78 82.6 87 79 95"/></g>' +
    '<path class="k-edge" d="M30 62H58Q68 62 68.6 72L69.4 96Q69.6 106 60 106H28Q18.4 106 18.6 96L19.4 72Q20 62 30 62Z"/>' +
    '<path class="k-cut" d="M30.6 65.6H57.4Q64.4 65.6 64.9 72.4L65.2 82H22.8L23.1 72.4Q23.6 65.6 30.6 65.6Z"/><circle cx="35.4" cy="74.6" r="4.6"/><circle cx="52.6" cy="74.6" r="4.6"/><g class="k-cut"><circle cx="36.8" cy="73.2" r="1.5"/><circle cx="54" cy="73.2" r="1.5"/></g>' +
    // its mouth, and the knobs
    `<g class="k-cut"><path d="M30.4 85.6H57.6Q59 85.6 59 86.6T57.6 87.6H30.4Q29 87.6 29 86.6T30.4 85.6ZM32.6 89.4H55.4Q56.8 89.4 56.8 90.4T55.4 91.4H32.6Q31.2 91.4 31.2 90.4T32.6 89.4Z"/>${put(44, 98.8, 9.4)}</g><g class="k-gold">${both('<circle cx="27.6" cy="98.6" r="3.5"/>')}</g>` +
    hat(11, 45, 64.2, 0.96, -4),
  // the convertible
  12: (put) =>
    // the seats, and the windscreen
    `${both('<path class="k-soft" d="M22 75C21 67 24 63.6 31 63.6S42 67 42 75Z"/>')}<path class="k-line k-edge" style="stroke:currentColor;stroke-width:2.6" d="M17.6 79C18.6 70 21 64.6 24.6 62.4C36 58.6 52 58.6 63.4 62.4C67 64.6 69.4 70 70.4 79"/><path class="k-line k-soft" style="stroke-width:1.6" d="M27 74L34 65M32 75L40 65"/>` +
    // tyres
    `${both('<path d="M12 104H25V116.4Q25 119.6 21.8 119.6H15.2Q12 119.6 12 116.4Z"/>')}` +
    // her body
    '<path class="k-edge" d="M9 88C9 81.6 13 78 19.6 77.4C34 75.4 54 75.4 68.4 77.4C75 78 79 81.6 79 88V101C79 106.4 76 109 71 109H17C12 109 9 106.4 9 101Z"/><path class="k-cut k-line" style="stroke-width:1.5" d="M31 78.4C33 82.4 34.6 85.4 35.4 88.4M57 78.4C55 82.4 53.4 85.4 52.6 88.4"/><path class="k-gold k-edge" d="M44 72.6L46.4 83.4H41.6Z"/>' +
    // headlights with lids for eyes
    `${both('<circle class="k-gold" cx="21" cy="90" r="9.4"/><circle class="k-cut" cx="21" cy="90" r="7.2"/><circle cx="22.4" cy="91" r="3.7"/><circle class="k-cut" cx="23.6" cy="89.6" r="1.3"/><path class="k-edge" d="M12 88.2C12.6 83 16.4 80.4 21 80.4S29.4 83 30 88.2C24.4 85.6 17.6 85.6 12 88.2Z"/>')}` +
    // the grille, and the bumper
    '<path class="k-cut" d="M32.4 91.4C39 94 49 94 55.6 91.4C56.8 98.4 52 102.6 44 102.6S31.2 98.4 32.4 91.4Z"/><path class="k-line" style="stroke-width:1.5" d="M37 93.6V100.6M41.6 94.2V102M46.4 94.2V102M51 93.6V100.6"/>' +
    '<path class="k-gold k-edge" d="M9.4 105H78.6Q82 105 82 108.4T78.6 111.8H9.4Q6 111.8 6 108.4T9.4 105Z"/>' +
    `<path class="k-edge" d="M33.6 102.8H54.4Q56.4 102.8 56.4 104.8V116.6Q56.4 118.6 54.4 118.6H33.6Q31.6 118.6 31.6 116.6V104.8Q31.6 102.8 33.6 102.8Z"/><g class="k-cut">${put(44, 110.8, 11)}</g>` +
    hat(12, 44, 62, 0.9),
  // the projector
  13: (put) =>
    // its light
    '<path class="k-gold k-soft" d="M20 84L4.6 71V108L20 97Z"/>' +
    // its two reels
    `${[
      [31, 65.6, 10.4],
      [57, 64, 12.6],
    ]
      .map(
        ([x, y, r]) =>
          `<g transform="translate(${x} ${y})"><circle class="k-edge" r="${r}"/><g class="k-cut">${around(5, `<circle cy="${(-r * 0.6).toFixed(1)}" r="${(r * 0.23).toFixed(1)}"/>`)}</g></g>`
      )
      .join('')}` +
    // the legs
    '<path class="k-edge" d="M36 108H41.6L33 120H26.6ZM55.4 108H61L70.4 120H64Z"/>' +
    // the lens, and the body with its face
    '<path class="k-edge" d="M17 82.6H29V98.4H17Z"/><path class="k-gold k-edge" d="M14 80.6H19.4V100.4H14Z"/><path class="k-edge" d="M31.4 77.4H69Q74.6 77.4 74.6 83V104.4Q74.6 110 69 110H31.4Q25.8 110 25.8 104.4V83Q25.8 77.4 31.4 77.4Z"/>' +
    '<g class="k-cut"><circle cx="37.6" cy="87.4" r="4.4"/><circle cx="51" cy="87.4" r="4.4"/><path class="k-line" style="stroke-width:1.8" d="M39.4 95.6C42 98.6 46.6 98.6 49.2 95.6"/><path class="k-line" style="stroke-width:1.4" d="M31.4 104.8H48.4"/></g><circle cx="36.6" cy="88" r="2.4"/><circle cx="50" cy="88" r="2.4"/>' +
    `<circle class="k-gold" cx="64" cy="98.6" r="8.6"/><g class="k-cut">${put(64, 98.6, 12)}</g><g class="k-cut"><path d="M60 81.4H70V83H60ZM60 84.6H70V86.2H60Z"/></g>` +
    hat(13, 57, 54.6, 0.74, 4),
};

// ---------------- the back ----------------
// lamps along the top, as around a cinema's sign
const LAMPS = Array.from({ length: 13 }, (_, i) => round(5 + i * 6.5, 9.4, 1.5)).join('');
/** A car from behind, about 22 wide, its foot at x, y: its colour, and a darker one for its roof. */
const car = (x, y, fill, roof) =>
  `<g transform="translate(${x} ${y})"><path d="M-7.4-7C-6.6-11.4-5-12.4 0-12.4S6.6-11.4 7.4-7Z" fill="${roof}"/><path d="M-5.6-7.4C-5-10.4-4-11 0-11S5-10.4 5.6-7.4Z" fill="#6a70b4"/><path d="M-4.2-7.4L-4-10.4L-2.9-9.6L-1.7-10.4L-1.4-7.4ZM1.4-7.4C1.4-10.4 4.2-10.4 4.2-7.4Z" fill="#17132c"/><path d="M-11-3C-11-6.4-9-7.6-6-7.6H6C9-7.6 11-6.4 11-3V0H-11Z" fill="${fill}"/><path d="M-11-6.8L-8-6V-2.6H-11ZM11-6.8L8-6V-2.6H11Z" fill="#ff4d5c"/><circle cx="-9.5" cy="-4.4" r="2.6" fill="#ff4d5c" opacity=".35"/><circle cx="9.5" cy="-4.4" r="2.6" fill="#ff4d5c" opacity=".35"/><path d="M-11.6-1.4H11.6V.6H-11.6Z" fill="#c9d2ea"/><path d="M-2.4-4.6H2.4V-2.2H-2.4Z" fill="#f1f4ff"/></g>`;

export default {
  colours: {
    face: '#151c3c',
    ink: '#f3f0e4',
    red: '#ff7f8c',
    back: '#141b45',
    line: '#ffd98a',
    emblem: '#ff6f7d',
    gold: '#ffd079',
    edge: '#6a7ac0',
  },
  art: {
    letters,
    // with light on them
    pip: (suit, place) => (place === 'middle' ? beams(suit) : shape(SOFT, suit)),
    // a reel of film
    ace: () => `<g opacity=".6">${FILM}</g>`,
    // a loudspeaker, a convertible and the projector
    court: (rank, put) => COURTS[rank](put),
    // two screens, with their cars
    back: (c) =>
      back(
        c,
        twoWay(
          '<path d="M3 3H85V65H3Z" fill="url(#night)"/>' +
            // the stars, and light from below
            '<path d="M44 60L10 14H30ZM44 60L58 14H78Z" fill="#8fa2ff" opacity=".13"/><g fill="#fff"><circle cx="8.6" cy="19" r=".7"/><circle cx="80" cy="22" r=".8"/><circle cx="11" cy="29" r=".5"/><circle cx="78.6" cy="34" r=".6"/><circle cx="9.4" cy="41" r=".7"/><circle cx="44" cy="15.4" r=".5"/><circle cx="26" cy="16" r=".6"/><circle cx="66" cy="15.6" r=".7"/></g>' +
            // the sign with its lamps
            `<path d="M3 3H85V13H3Z" fill="#c9343f"/><path d="M3 13H85" stroke="#ffd98a" stroke-width="1"/><path d="${LAMPS}" fill="#ffe9ae"/>` +
            // the screen on its frame, and what's on: a rocket that has nearly reached the moon
            '<path d="M22 44V56M66 44V56M22 56L30 44M66 56L58 44" stroke="#2c3869" stroke-width="1.6"/><rect x="14" y="17.6" width="60" height="28.4" rx="1.6" fill="#dfe6ff"/><g clip-path="url(#show)"><rect x="15.6" y="19.2" width="56.8" height="25.2" fill="#8c9ce0"/>' +
            `<g transform="translate(44 32)">${around(12, '<path d="M0 0L-4.6-36H4.6Z" fill="#a9b7f2" opacity=".75"/>')}</g>` +
            '<circle cx="61" cy="28.4" r="8.4" fill="#fff6d8"/><g fill="#e3d3a4"><circle cx="58" cy="26" r="1.7"/><circle cx="63.6" cy="31" r="2.1"/><circle cx="63" cy="24.4" r="1.1"/></g>' +
            '<g transform="translate(34 32.6) rotate(74)"><path d="M0-12C4-8 5-2 4 4H-4C-5-2-4-8 0-12Z" fill="#fff"/><path d="M0-12C1.8-10.2 3-8 3.7-5.6H-3.7C-3-8-1.8-10.2 0-12Z" fill="#ff6f7d"/><path d="M4-1L8.4 6.4L3.8 4ZM-4-1L-8.4 6.4L-3.8 4Z" fill="#ff6f7d"/><circle cy="-2.4" r="1.9" fill="#3a4c9c"/><path d="M-2.8 4.6H2.8L0 14Z" fill="#ffd079"/></g></g>' +
            // the cars
            car(21, 56.4, '#7a4fc0', '#4f3390') +
            car(67, 56.4, '#1f8f92', '#125e66') +
            car(44, 58.2, '#d9414f', '#8f2233'),
          'show-time'
        ) +
          // the film
          '<path d="M3 58.8H85V69.2H3Z" fill="#0b0f26"/><path d="M3 58.8H85M3 69.2H85" stroke="#ffd98a" stroke-width=".6"/>' +
          `<path d="${Array.from({ length: 16 }, (_, i) => `M${5.6 + i * 5}  60h2v1.6h-2zM${5.6 + i * 5} 66.4h2v1.6h-2z`).join('')}" fill="#f1f4ff"/><path d="${star(5, 2, 0.8)}" transform="translate(44 64)" fill="#ffd079"/>`,
        {
          defs: '<linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#0f1438"/><stop offset=".6" stop-color="#25306f"/><stop offset="1" stop-color="#4a3f8a"/></linearGradient><clipPath id="show"><rect x="15.6" y="19.2" width="56.8" height="25.2" rx=".8"/></clipPath>',
        }
      ),
  },
};
