// Balloons: a hot-air balloon seen from above, over fields with a river, with others on their way. The court is the
// windsock that says where they'll go, a duck in flying goggles and a zebra in a pilot's scarf. The suits are sewn from
// panels like a balloon, and eight small ones float around the aces.
import letters from './letters/aloft.js';
import { SOFT, around, back, both, hat, outline, shape, star, twoWay, within } from './kit.js';

// ---------------- the suits and the aces ----------------
// the seams of a balloon, from its top to its mouth
const SEAMS = [-12.6, -7.4, -2.4, 2.4, 7.4, 12.6].map((x) =>
  Array.from({ length: 137 }, (_, i) => {
    const y = -17 + i * 0.25;
    return [x * Math.sqrt(Math.max(0, 1 - (y / 17.4) ** 2)), y];
  })
);
const SEWN = SOFT.map((d) => within(outline(d), SEAMS));
/** A suit sewn from panels. */
const panels = (suit) =>
  `${shape(SOFT, suit)}<path class="k-cut k-line" opacity=".6" style="stroke-width:1" d="${SEWN[suit]}"/>`;
const FLOATING = around(
  8,
  '<g transform="translate(0 -8.4) scale(.77)"><path d="M0-36.4C3.8-36.4 6-33.6 6-30.6C6-27.4 3-25.2 1.8-23H-1.8C-3-25.2-6-27.4-6-30.6C-6-33.6-3.8-36.4 0-36.4Z"/><path d="M-1.7-21.6H1.7L1.4-19.2H-1.4Z"/><path class="k-cut k-line" style="stroke-width:.9" d="M-2-35.4C-3.4-31-2.4-26-1-23.4M2-35.4C3.4-31 2.4-26 1-23.4"/></g>'
);

// ---------------- the court ----------------
const COURTS = {
  // the windsock
  11: (put) =>
    // its pole
    '<path class="k-soft" d="M68.6 56H72.6V120H68.6Z"/><circle class="k-gold" cx="70.6" cy="54.4" r="3.4"/>' +
    // the wind, and a cloud
    '<g class="k-line k-soft" style="stroke-width:1.8"><path d="M14 70C20 66 24 72 30 67M12 112C20 107 26 115 34 110S48 110 52 113M60 104C62 102.6 63 103 64.6 104"/></g>' +
    // the sock, in stripes
    '<path class="k-edge" d="M66 59C50 58 28 67 9.6 87.6C8.6 93 11.6 99.6 17.4 101.6C31 91.6 48 91.4 66 95Z"/>' +
    '<g class="k-cut"><path d="M48.6 60.6C42 62.2 37 64.6 32 67.8C31 76 32.6 85.6 36 93C41 91.8 46 91.6 51 92.2C47.6 82.6 46.6 70.4 48.6 60.6Z"/><path d="M22.4 74.8C18.6 78 15.6 81 12.6 84.4C13 89.6 16 95.6 20.4 99.4C23.4 97.6 25.6 96.4 28.4 95.4C24.4 89.4 22.2 81.6 22.4 74.8Z"/></g>' +
    // the ring that keeps it open
    '<path class="k-gold k-line" style="stroke-width:2.6" d="M66.4 58.4C62 68 62 86 66.4 95.6C71 86 71 68 66.4 58.4Z"/>' +
    // its face, and the suit on a stripe
    '<g class="k-cut"><circle cx="54.4" cy="71.6" r="3.3"/><circle cx="60.8" cy="73" r="2.9"/><path class="k-line" style="stroke-width:1.8" d="M53.4 81.4C55.4 84.6 58.6 85 61 83"/></g><circle cx="53.8" cy="72.2" r="1.7"/><circle cx="60.2" cy="73.6" r="1.5"/>' +
    `${put(40.4, 78.4, 12.6)}${hat(11, 51, 60.8, 0.86, -9)}`,
  // the duck, up in her basket
  12: (put) =>
    // the ropes
    '<g class="k-line k-soft" style="stroke-width:1.8"><path d="M18.6 94L14 40M69.4 94L74 40"/></g>' +
    // her scarf, in the wind
    '<path class="k-gold" d="M53 86C61 82.6 66 88.6 73 84.6C79 81.4 81 84.6 84.4 83.6C81.6 89.6 76 89 72 91.6C66 95.4 58 93.6 52 92.6Z"/>' +
    // her body and her head
    '<path class="k-edge" d="M26 100C25 90 32 84 44 84S63 90 62 100Z"/><path class="k-edge" d="M44 54.6C54.6 54.6 61 62 61 71C61 81 53.6 87.4 44 87.4S27 81 27 71C27 62 33.4 54.6 44 54.6Z"/><path class="k-cut" d="M44 56.8C53.4 56.8 58.8 63.2 58.8 71C58.8 79.6 52.4 85.2 44 85.2S29.2 79.6 29.2 71C29.2 63.2 34.6 56.8 44 56.8Z"/>' +
    '<path class="k-gold k-edge" d="M31.6 85.4C39 89.6 49 89.6 56.4 85.4L57.6 90.6C49 95.2 39 95.2 30.4 90.6Z"/>' +
    // goggles, on their strap
    '<path d="M28 65.4H60V69.2H28Z"/><g class="k-gold"><circle cx="36" cy="68" r="7.8"/><circle cx="52" cy="68" r="7.8"/><path d="M42 66.4H46V69.6H42Z"/></g><g class="k-cut"><circle cx="36" cy="68" r="5.7"/><circle cx="52" cy="68" r="5.7"/></g><circle cx="37" cy="68.4" r="2.9"/><circle cx="51" cy="68.4" r="2.9"/><g class="k-cut"><circle cx="38" cy="67.2" r="1"/><circle cx="52" cy="67.2" r="1"/></g>' +
    // her bill
    '<path class="k-gold k-edge" d="M44 74C48 74 49.6 76.4 54 77.6C56.6 78.4 55.6 81.6 52.6 82C49.6 82.6 47 83.2 44 83.2S38.4 82.6 35.4 82C32.4 81.6 31.4 78.4 34 77.6C38.4 76.4 40 74 44 74Z"/><path class="k-cut k-line" style="stroke-width:1.2" d="M35.6 79.6C40 80.8 48 80.8 52.4 79.6"/><g class="k-cut"><circle cx="42" cy="76.6" r=".7"/><circle cx="46" cy="76.6" r=".7"/></g>' +
    hat(12, 44, 57.4, 0.86) +
    // the basket, with a bag of sand on each side
    '<path class="k-edge" d="M17 96.6H71L67.6 120H20.4Z"/><path class="k-edge" d="M16.4 94H71.6Q74 94 74 96.4T71.6 98.8H16.4Q14 98.8 14 96.4T16.4 94Z"/>' +
    '<g class="k-cut k-line" opacity=".55" style="stroke-width:1.1"><path d="M22 103.4H32M56 103.4H66M22.6 108.4H31M57 108.4H65.4M23.4 113.4H32M56 113.4H64.6M27 100.6V103.4M61 100.6V103.4M31 103.4V108.4M57 103.4V108.4M26.6 108.4V113.4M61.4 108.4V113.4M31 113.4V118M57 113.4V118"/></g>' +
    `<circle class="k-cut" cx="44" cy="109" r="9.4"/>${put(44, 109, 13.4)}`,
  // the zebra
  13: (put) =>
    // his ears
    `${both('<path class="k-edge" d="M31 66C23.6 63 20 57 21.4 50.6C28 50.4 34 55 36 61Z"/><path class="k-cut" d="M29.8 61.6C26.6 59.8 25 57 24.8 54.2C28 54.8 31 57 32.4 59.8Z"/>')}` +
    // his neck and shoulders, with stripes
    '<path class="k-edge" d="M29 82C29 92 25 97 15.6 101.4C12.6 103 11 108 11 120H77C77 108 75.4 103 72.4 101.4C63 97 59 92 59 82Z"/>' +
    `<g class="k-cut">${both('<path d="M27.4 96.4C31 99.4 35 101 39 101.6C34.6 103.4 28 102 23.4 98.6ZM18.6 101.6C22 106 27 108.6 32 109C26 111.6 18.6 109 14.4 104.4ZM13 110C16.6 113.6 21 115.4 25.6 115.4C21 118.4 15.6 117.6 12.6 115.4Z"/>')}</g>` +
    // his long face
    '<path class="k-edge" d="M44 56C55 56 60.6 62.6 59.6 71C58.8 78 56 82 55.6 88C55.2 95.6 51 99.4 44 99.4S32.8 95.6 32.4 88C32 82 29.2 78 28.4 71C27.4 62.6 33 56 44 56Z"/>' +
    `<g class="k-cut">${both('<path d="M44 64.4L40.6 58.6L38.4 59.4L42.4 70.4ZM36.4 60.4L34.4 61.8L40.4 74.6L42.6 75.4ZM29.8 74.4L38.6 80.6L39.6 78.6L30.4 71ZM32.4 81.4L38.6 85.4L39 83.2L31.6 78.4Z"/>')}<path d="M44 78.6L42.6 84H45.4Z"/></g>` +
    // his eyes, and the muzzle
    `<g class="k-cut">${both('<ellipse cx="34.8" cy="70.6" rx="3.1" ry="3.5"/>')}</g>${both('<circle cx="35.2" cy="71" r="1.9"/>')}<g class="k-cut">${both('<ellipse cx="39.6" cy="90.4" rx="1.6" ry="1.9"/>')}<path class="k-line" style="stroke-width:1.4" d="M39 95.4C41.6 97 46.4 97 49 95.4"/></g>` +
    // a scarf, a pilot's, that blows in the wind, and the suit on it
    '<path class="k-gold k-edge" d="M56 100C62 94.6 67.6 99 73.6 94.4C78 91 80.6 92.4 85 90.6C83.4 97.4 78.6 98 74.6 101C69 105.2 63.6 105.6 57.6 107Z"/>' +
    '<path class="k-gold k-edge" d="M27.4 97C33 103.6 55 103.6 60.6 97L64 102.4C57 109 52 109.8 44 109.8S31 109 24 102.4Z"/>' +
    `<circle class="k-edge k-gold" cx="44" cy="110" r="9.2"/><g class="k-cut">${put(44, 110, 13)}</g>` +
    hat(13, 44, 58.6, 0.86),
};

// ---------------- the back ----------------
/** A balloon from above, `r` across to its edge: `n` panels in these colours by turns, two rings of others, and its top. */
function above(r, n, colours, top) {
  const a = Math.PI / n;
  /** A piece of a panel, from this far out to that far. */
  const piece = (from, to) => {
    const [x0, y0, x1, y1] = [from, to]
      .flatMap((f) => [Math.sin(a) * f, -Math.cos(a) * f])
      .map((v) => v.toFixed(2));
    return `M-${x0} ${y0}L-${x1} ${y1}A${to} ${to} 0 0 1 ${x1} ${y1}L${x0} ${y0}Z`;
  };
  const parts = [
    [0.12, 1, 0],
    [0.44, 0.72, 2],
  ].map(([from, to, on]) =>
    around(n, (i) => `<path d="${piece(r * from, r * to)}" fill="${colours[(i + on) % colours.length]}"/>`)
  );
  return `${parts.join('')}<circle r="${(r * 0.17).toFixed(1)}" fill="${top}"/>`;
}
// what grows in the fields: [colour, outline], for one half
const FIELDS = [
  ['#a9cf6a', 'M3 3H30L26 24L3 30Z'],
  ['#d9d774', 'M30 3H54L52 20L26 24Z'],
  ['#86ba5c', 'M54 3H85V16L52 20Z'],
  ['#c3dc82', 'M3 30L26 24L24 44L3 48Z'],
  ['#8fc063', 'M26 24L52 20L50 40L24 44Z'],
  ['#e6cf6c', 'M52 20L85 16V36L50 40Z'],
  ['#74ad57', 'M3 48L24 44L22 66H3Z'],
  ['#d3e08a', 'M24 44L50 40L47 66H22Z'],
  ['#9cc866', 'M50 40L85 36V66H47Z'],
]
  .map(([fill, d]) => `<path d="${d}" fill="${fill}"/>`)
  .join('');
/** A little house from above, its roof in two halves. */
const house = (x, y, deg) =>
  `<g transform="translate(${x} ${y}) rotate(${deg})"><path d="M-2.4-1.8H2.4V0H-2.4Z" fill="#e8694a"/><path d="M-2.4 0H2.4V1.8H-2.4Z" fill="#c44a35"/></g>`;
/** A cloud over the fields, as big as `size` says. */
const cloud = (x, y, size) =>
  `<path transform="translate(${x} ${y}) scale(${size})" d="M-14 3C-18 3-19-2-15-3C-15-8-8-10-5-6C-3-12 6-12 8-6C12-9 17-6 16-2C20-1 19 4 15 4C10 6-8 6-14 3Z" fill="#fff" opacity=".93"/>`;

export default {
  colours: {
    face: '#fffaf3',
    ink: '#3b2433',
    red: '#cb3f37',
    back: '#8fc063',
    line: '#ffffff',
    emblem: '#ffd35c',
    gold: '#eda22b',
  },
  art: {
    letters,
    // sewn from panels
    pip: (suit, place) => (place === 'middle' ? panels(suit) : shape(SOFT, suit)),
    // eight balloons
    ace: () => `<g opacity=".6">${FLOATING}</g>`,
    // a windsock, a duck and a zebra
    court: (rank, put) => COURTS[rank](put),
    // a balloon over the fields, from above
    back: (c) =>
      back(
        c,
        twoWay(
          `${FIELDS}<g stroke="#5d9447" stroke-width=".7" opacity=".5"><path d="M6 8L25 6M6 12L24.4 10M5 16L24 14M6 20L23.4 18M56 24L84 20.6M56 28L84 24.6M55 32L84 28.6M54 36L84 32.6M4 52L20 49M4 56L20 53M4 60L20 57"/></g>` +
            `<path d="M3 30L85 16M3 48L85 36M30 3L22 66M54 3L47 66" stroke="#f4eec0" stroke-width=".9" fill="none"/><g fill="#4f8a40">${[
              [34, 28],
              [38, 32],
              [33, 35],
              [60, 9],
              [64, 12],
              [70, 8.6],
              [10, 36],
              [15, 40],
            ]
              .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2"/>`)
              .join('')}</g>`,
          'land'
        ) +
          // the river
          '<path d="M66 1C60 20 84 28 74 42S30 50 44 64S24 72 14 86S28 108 22 127" fill="none" stroke="#fdf6d8" stroke-width="8.4"/><path d="M66 1C60 20 84 28 74 42S30 50 44 64S24 72 14 86S28 108 22 127" fill="none" stroke="#5fb4de" stroke-width="6.6"/>' +
          twoWay(
            [house(40, 9, 14), house(45.4, 13, -20), house(38.6, 15.4, 40), house(47, 7.4, 60)].join('') +
              // clouds, and two smaller balloons with their shadows
              `<circle cx="20.6" cy="28.4" r="9.4" fill="#2f5a34" opacity=".28"/><g transform="translate(18 24.6)">${above(9, 12, ['#2f93b5', '#fff6e6'], '#ffd35c')}</g>` +
              `<circle cx="73.4" cy="24.6" r="5.6" fill="#2f5a34" opacity=".28"/><g transform="translate(72 22)">${above(5.4, 10, ['#8a5fc0', '#ffd35c'], '#fff6e6')}</g>` +
              cloud(60, 6, 0.8) +
              cloud(9, 9.4, 0.62) +
              cloud(80, 50, 0.72),
            'air'
          ) +
          // the big one
          `<circle cx="44" cy="64" r="29.6" fill="#2f5a34" opacity=".3"/><g transform="translate(44 64)">${above(27, 16, ['#e8503f', '#fff3dc', '#f7b13c', '#fff3dc'], '#e8503f')}<path d="${star(8, 4.4, 2)}" fill="#ffe9a8"/><circle r="27" fill="none" stroke="#8c2f2c" stroke-width=".7" opacity=".6"/></g>`
      ),
  },
};
