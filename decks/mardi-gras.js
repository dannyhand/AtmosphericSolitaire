// Mardi Gras: two masks with their feathers, on both sides of a doubloon, under swags of purple, green
// and gold. The court is the opossum who leads the parade with a parasol, a feathered mask and a king
// cake, the suits are made of lozenges, like Harlequin's coat, and a string of beads lies around the aces.
import letters from './letters/parade.js';
import { SOFT, back, both, hat, outline, ribbon, round, shape, slice, smooth, twoWay } from './kit.js';

// ---------------- the ranks ----------------
/** An ellipse that leans over like the letters, around 9.6,-10.8. way: -1 for the other way round, which makes it a hole. */
const leaning = (rx, ry, way = 1) =>
  smooth(
    Array.from({ length: 16 }, (_, i) => {
      const a = (way * i * Math.PI) / 8;
      const y = -Math.cos(a) * ry;
      return [9.6 + Math.sin(a) * rx - y * 0.2, -10.8 + y];
    })
  );
// the lettering's J is only a slanted bar, and its Q and 0 have slots for holes: so these have shapes of their own
const OWN = {
  J: [
    20.2,
    'M8-21.2L19-22.4L16.8-7.4C15.8-1.2 11.8 1.6 7.4 1.4C3.2 1.2 .6-1.2 .4-5.4L6.2-7.6C6.4-5.4 7-4.4 8.2-4.4C9.6-4.4 10.2-5.4 10.6-7.8L12-16.6L6.8-16Z',
  ],
  Q: [20.7, `${leaning(9.2, 12)}${leaning(3.4, 7, -1)}M8.4-6.4L14.8-8L21 .2L14.2 1.8Z`],
  0: [19.4, leaning(9.2, 12) + leaning(3.2, 7, -1)],
};

// ---------------- the suits and the aces ----------------
// a lozenge is this wide and this high
const [WIDE, HIGH] = [7.6, 11];
// every other lozenge of each suit
const LOZENGES = SOFT.map((d) => {
  // (counted along both of its slants instead of across and down, ten to a lozenge, it's a square)
  const slanted = outline(d).map(([x, y]) => [10 * (x / WIDE + y / HIGH), 10 * (y / HIGH - x / WIDE)]);
  const cells = [];
  for (let i = -4; i <= 4; i++)
    for (let j = -4; j <= 4; j++) {
      if ((i + j) % 2) continue;
      const row = slice(slanted, i * 10 - 5, i * 10 + 5, 0);
      const cell = row && slice(outline(row), j * 10 - 5, j * 10 + 5);
      if (cell)
        cells.push(
          `M${outline(cell)
            .map(([u, v]) => `${(((u - v) * WIDE) / 20).toFixed(1)} ${(((u + v) * HIGH) / 20).toFixed(1)}`)
            .join('L')}Z`
        );
    }
  return `<path class="pip" opacity=".5" d="${d}"/><path d="${cells.join('')}"/>`;
});
// a mask around 0,0, 40 across, and the holes for the eyes
const MASK =
  'M0-3.4C-3.6-7.4-9-9-14-9.4C-17-9.7-20.2-11-22.6-13.6C-23.6-6.4-22.6 2-18.4 7.4C-14.4 12.2-7.6 11.8-3.6 7.4C-2.2 5.8-1 4.4 0 4.4S2.2 5.8 3.6 7.4C7.6 11.8 14.4 12.2 18.4 7.4C22.6 2 23.6-6.4 22.6-13.6C20.2-11 17-9.7 14-9.4C9-9 3.6-7.4 0-3.4Z';
const HOLES =
  'M-4.4 1C-7.4-2.6-13-3.6-17.4-2.4C-16.4 3-9 6.6-4.4 1ZM4.4 1C7.4-2.6 13-3.6 17.4-2.4C16.4 3 9 6.6 4.4 1Z';
const BEADS = (() => {
  // fourteen large ones, but for the one at the bottom, and a small golden one after each
  const at = (i) => {
    const a = (i * Math.PI) / 14;
    return [Math.sin(a) * 31, -Math.cos(a) * 31];
  };
  const large = Array.from({ length: 14 }, (_, i) => at(2 * i)).filter((_, i) => i !== 7);
  // (and none beside the doubloon)
  const small = Array.from({ length: 14 }, (_, i) => at(2 * i + 1)).filter((_, i) => i !== 6 && i !== 7);
  const gleams = large.map(
    ([x, y]) => `M${(x - 1.7).toFixed(1)} ${(y + 0.1).toFixed(1)}a1.8 1.8 0 0 1 1.6-1.7`
  );
  return `<path d="${large.map(([x, y]) => round(x, y, 3.5)).join('')}"/><path class="k-cut k-line" style="stroke-width:1" d="${gleams.join('')}"/><path class="k-gold" fill="currentColor" d="${small.map(([x, y]) => round(x, y, 2)).join('')}"/><circle class="k-edge" cx="0" cy="28.4" r="7.8"/><circle class="k-cut k-line" style="stroke-width:1" cx="0" cy="28.4" r="6"/><path class="k-cut" fill-rule="evenodd" transform="translate(0 29) scale(.2)" d="${MASK}${HOLES}"/>`;
})();

// ---------------- the court ----------------
// a plume, up from 0,0 to 34 above it, with a notch here and there
const PLUME =
  'M-1 0C-4.6-5-7.4-12.6-7.4-19.6C-7.4-24.8-5.8-29.6-2.6-32.6C-.6-34.4 2.2-34.2 4-32.2C7-28.8 8-24 7.4-18.8L4.8-17.6L7-14.6C5.8-8.8 3.6-4 1 0Z';
/** One of the mask's plumes: how it's turned, how long, and its class. */
const plume = (deg, size, cls) =>
  `<g transform="translate(44 88) rotate(${deg}) scale(${size})"><path class="k-edge ${cls}" fill="currentColor" d="${PLUME}"/><path class="k-cut k-line" style="stroke-width:1.3" d="M0-4C.6-12-.4-20 1.4-28M-.2-13L-3.4-17M.2-19L-2.8-23M.2-14L3-18.4M.4-20.6L3.6-25"/></g>`;
// the opossum's head, with its nose to the left
const HEAD =
  'M11.6 82.6C10 80.6 11 78 13.6 77.2C20.6 74.6 25 67.4 32 64.2C39.4 61 48 63 51 69.6C53.8 76.2 50.8 84.4 44 87.6C37 90.8 28 89.6 20.6 87.2C16.6 86 13.2 84.8 11.6 82.6Z';
const TAIL = ribbon([
  [54, 115, 3.6],
  [64, 116.6, 3],
  [73, 111.4, 2.5],
  [74.6, 102.6, 2.2],
  [69, 97.8, 1.9],
  [64.4, 101.4, 1.5],
  [66.6, 105.4, 0.8],
]);
// the stripes of sugar on the left half of the cake, from its hole to its edge, each [from, to] in degrees
const SUGAR = (() => {
  /** A point on the cake: 0 of the way from the hole to the edge, or 1, or between. */
  const at = (deg, way) => {
    const a = (deg * Math.PI) / 180;
    return `${(44 - Math.cos(a) * (12 + 18.6 * way)).toFixed(1)} ${(83 + 2.6 * way - Math.sin(a) * (4.8 + 11.6 * way)).toFixed(1)}`;
  };
  /** Such stripes, as a path. */
  const stripes = (list) =>
    list
      .map(([a, b]) => `M${at(a, 0.16)}L${at(a, 0.8)}Q${at((a + b) / 2, 0.88)} ${at(b, 0.8)}L${at(b, 0.16)}Z`)
      .join('');
  return {
    gold: stripes([
      [-44, -30],
      [-2, 12],
      [40, 54],
    ]),
    dark: stripes([
      [-23, -9],
      [19, 33],
    ]),
  };
})();
const COURTS = {
  // the opossum who leads the parade
  11: (put) =>
    // the parasol
    '<path class="k-line" style="stroke-width:2.2" d="M57.4 42V94"/><circle class="k-gold" fill="currentColor" cx="57.4" cy="40.4" r="2.2"/><path class="k-edge" d="M37 58.6C38 48.6 46 42.6 57.4 42.6S76.8 48.6 77.8 58.6Z"/><g class="k-gold"><path class="k-edge" style="stroke-width:1.4" fill="currentColor" d="M47.4 58.6C48 51 51.6 45.4 57.4 42.6C48 43.6 38.4 48.4 37 58.6ZM57.4 42.6C63.2 45.4 66.8 51 67.4 58.6H57.4Z"/></g><path class="k-line" style="stroke-width:1.5" d="M38.6 60.4V63M42.6 60.4V64M46.6 60.4V64.6M50.6 60.4V65M54.4 60.4V65M60.4 60.4V65M64.4 60.4V64.6M68.4 60.4V64.6M72.4 60.4V64M76.4 60.4V63"/>' +
    `<path class="k-edge" d="${TAIL}"/>` +
    // its coat, and the arm that holds the parasol
    '<path class="k-edge" d="M28 90H48C54.4 94 58 104 58.6 119.5H21.4C22 106 23.6 95.4 28 90Z"/><path class="k-edge" d="M46.4 92.4C52 94 57 93 61.4 88.6C63.4 90.2 64.4 92 64.6 94.2C59.4 101.4 52 103 45.6 100.6Z"/><circle class="k-line" style="stroke-width:2;fill:#fdf6ff" cx="59.4" cy="88" r="4"/><path class="k-edge" d="M27.4 95C22.6 97.4 18.6 101 15.6 106C17 108.4 19 109.8 21.6 110.2C24.4 107.4 27.6 105.6 31 104.6Z"/><circle class="k-line" style="stroke-width:2;fill:#fdf6ff" cx="16.4" cy="109" r="3.8"/>' +
    `<g class="k-gold"><path class="k-line" style="stroke-width:1.8" d="M39.4 95V118.5"/><path d="${round(34.6, 98, 1.5)}${round(34.6, 104.6, 1.5)}${round(34.6, 111.2, 1.5)}" fill="currentColor"/></g><g class="k-cut">${put(47.6, 109.6, 11)}</g>` +
    // its head: white on light cards too, as a black one looks like a mole
    `<circle class="k-edge" cx="49.6" cy="66.4" r="7"/><circle class="k-cut" opacity=".75" cx="50.2" cy="66" r="4.2"/><path class="k-line k-cut" style="stroke-width:4.6" d="${HEAD}"/><path class="k-line" style="stroke-width:2;fill:#fdf6ff" d="${HEAD}"/>` +
    '<g style="color:#2b1740"><path opacity=".3" d="M22 75.6C25.6 69.6 32 66.6 38 68.4C42.6 70 42 77.4 36.8 79.4C31.6 81.2 25.6 79.6 22 75.6Z"/><ellipse cx="33.4" cy="74" rx="3.5" ry="4.1"/><path class="k-line" style="stroke-width:1.6" d="M16.4 84.2C21.6 85.8 27 85.8 31.6 83.6"/><path class="k-line" style="stroke-width:1.1" d="M20.4 80.6L15.8 78.4M21.4 82.4L16.6 81.6"/></g><circle cx="32.2" cy="72.6" r="1.4" fill="#fff"/><path opacity=".45" d="M39.4 82.4a2.8 2.1 0 1 0 .1 0Z"/><circle cx="12.6" cy="79.6" r="2.7"/>' +
    `<g transform="matrix(-1 0 0 1 88 0)">${hat(11, 55.4, 65.4, 0.8, 8)}</g>`,
  // a mask with feathers
  12: (put) =>
    plume(-66, 0.86, 'k-gold') +
    plume(66, 0.86, 'k-gold') +
    plume(-44, 1.06, '') +
    plume(44, 1.06, '') +
    plume(-22, 1.22, 'k-gold') +
    plume(22, 1.22, 'k-gold') +
    plume(0, 1.4, '') +
    // ribbons at its sides, and beads
    '<g class="k-soft">' +
    both(
      '<path class="k-line" style="stroke-width:2.6" d="M14 98C10.6 103.4 16.6 107.4 13 112.4C11.6 114.6 12.4 117 14.4 118.6"/>'
    ) +
    '</g>' +
    '<path class="k-gold k-line" style="stroke-width:3.4" stroke-dasharray="0 4.3" d="M20.4 107.6C27 116.4 35.4 118 44 118S61 116.4 67.6 107.6"/>' +
    `<g transform="translate(44 97) scale(1.42)"><path class="k-edge" style="stroke-width:1.8" d="${MASK}"/><path d="M-7.6-6.4L0-11.4L7.6-6.4L0-2.4Z"/><path class="k-cut" d="${HOLES}"/><g class="k-gold k-line" style="stroke-width:1.1"><path d="M-20.6-9.4C-17.6-7-13.6-6.6-10.6-5.6M20.6-9.4C17.6-7 13.6-6.6 10.6-5.6"/></g></g>` +
    // somebody looks out of it
    `${both('<circle cx="29.6" cy="96.8" r="4.5"/><circle class="k-cut" cx="29.8" cy="96.8" r="2.9"/><circle cx="30.8" cy="95.6" r="1.1"/><path class="k-line" style="stroke-width:1.5" d="M18.6 93.2L15.4 91M20.4 91.6L18.4 88.4"/>')}` +
    `<g class="k-cut">${put(44, 97.4, 8.2)}</g>${hat(12, 44, 90.4, 0.86)}`,
  // a king cake
  13: (put) =>
    // confetti
    '<g class="k-soft"><path d="M17 50L20 48L21.4 50.6L18.4 52.6ZM70 47L72.4 49.6L70 51.6L67.6 49ZM25 41.6L28 42.4L27 45L24.2 44.2ZM66 61L69 61.6L68.2 64.2L65.4 63.6ZM14.6 64L17 66L15 68.2L12.6 66.4ZM60.4 48.6L63 49.6L62 52.2L59.4 51.2Z"/></g><path class="k-gold" fill="currentColor" d="M30.6 48.6L33.2 50L31.8 52.4L29.2 51ZM62 41L64.6 42.4L63.2 44.8L60.6 43.4ZM22.4 58.4L25 59.8L23.6 62.2L21 60.8ZM73.4 55.6L76 57L74.6 59.4L72 58Z"/>' +
    // the plate, and the ring of cake on it
    '<path class="k-edge" d="M8.6 102C8.6 95 24 91 44 91S79.4 95 79.4 102C79.4 111.6 63.4 119.5 44 119.5S8.6 111.6 8.6 102Z"/><path class="k-cut k-line k-soft" style="stroke-width:1.4" d="M13.6 108.4C18.6 113.6 30 116.8 44 116.8S69.4 113.6 74.4 108.4"/>' +
    '<path class="k-cut" d="M10.6 87C10.6 75 25.4 66.6 44 66.6S77.4 75 77.4 87V95C77.4 105.6 62.4 113.8 44 113.8S10.6 105.6 10.6 95Z"/><path class="k-gold" fill="currentColor" d="M12.4 88H75.6V96C75.6 105.4 61.4 112.6 44 112.6S12.4 105.4 12.4 96Z"/>' +
    // its icing, that runs down here and there
    '<path fill-rule="evenodd" d="M12.4 86C12.4 75.6 26.4 68 44 68S75.6 75.6 75.6 86C75.6 89.4 75.2 92 74.4 94.4C73.4 99 70 99.6 68.4 97.4C67 95.6 65.4 96.6 64.4 99.6C63.2 103.4 59.6 103.4 58.6 100C57.8 97.4 56 97 53.4 97.4C47.2 98.4 40.8 98.4 34.6 97.4C32 97 30.2 97.4 29.4 100C28.4 103.4 24.8 103.4 23.6 99.6C22.6 96.6 21 95.6 19.6 97.4C18 99.6 14.6 99 13.6 94.4C12.8 92 12.4 89.4 12.4 86ZM44 78.2C37.4 78.2 32.4 80 32.4 82.8S37.4 87.4 44 87.4S55.6 85.6 55.6 82.8S50.6 78.2 44 78.2Z"/>' +
    // the hole's far side
    '<path class="k-soft" d="M33.4 82.8C35 80.8 39 79.6 44 79.6S53 80.8 54.6 82.8C52.8 81.8 48.8 81.2 44 81.2S35.2 81.8 33.4 82.8Z"/>' +
    // coloured sugar on it, in stripes
    `${both(`<path class="k-gold" fill="currentColor" d="${SUGAR.gold}"/><path class="k-cut" opacity=".3" d="${SUGAR.dark}"/>`)}` +
    // its face
    `<g style="color:#3a1c05">${both('<circle cx="37" cy="103" r="1.9"/>')}<path d="M44 107C42.8 105.4 40 105.2 38.4 106.6C37.4 107.6 35.8 107.8 34.4 107C35.8 110.2 41 110.8 44 108.4C47 110.8 52.2 110.2 53.6 107C52.2 107.8 50.6 107.6 49.6 106.6C48 105.2 45.2 105.4 44 107Z"/></g>` +
    `<g class="k-edge" style="stroke-width:1.9">${hat(13, 44, 79.4, 1.26)}</g><g class="k-cut">${put(44, 72.6, 10.6)}</g>`,
};

// ---------------- the back ----------------
const [PURPLE, GREEN, GOLD] = ['#8437d8', '#1fae63', '#ffc531'];
// six swags along the edge, with a tassel between each two
const SWAGS = Array.from({ length: 6 }, (_, i) => {
  const x = 5 + i * 13;
  const colour = [PURPLE, GREEN, GOLD][i % 3];
  const light = ['#b27cf2', '#58d592', '#ffe28a'][i % 3];
  return `<path d="M${x} 4H${x + 13}V7.4C${x + 11.6} 15.6 ${x + 1.4} 15.6 ${x} 7.4Z" fill="${colour}"/><path d="M${x + 1.6} 7.4C${x + 3.4} 11 ${x + 9.6} 11 ${x + 11.4} 7.4" fill="none" stroke="${light}" stroke-width="1.1" stroke-linecap="round" opacity=".8"/>`;
}).join('');
const TASSELS = [5, 18, 31, 44, 57, 70, 83]
  .map(
    (x) =>
      `<path d="M${x - 1.5} 15.4L${x} 7.6L${x + 1.5} 15.4Z" fill="#ffc531"/><circle cx="${x}" cy="7.6" r="1.7" fill="#ffe28a"/>`
  )
  .join('');
/** A string of beads that hangs from x,y, `wide` across and `low` deep, in the colours of the day by turns. */
const string = (x, y, wide, low, from = 0) =>
  Array.from({ length: 13 }, (_, i) => {
    const t = (i / 12) * 2 - 1;
    const bx = x + (Math.sign(t) * Math.abs(t) ** 0.72 * wide) / 2;
    const by = y + low * (1 - t * t);
    return `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="1.25" fill="${[PURPLE, GREEN, GOLD][(i + from) % 3]}"/><circle cx="${(bx - 0.4).toFixed(1)}" cy="${(by - 0.4).toFixed(1)}" r=".4" fill="#fff" opacity=".8"/>`;
  }).join('');
/** One of the feathers on the back: how it's turned, how long, its colour, and a lighter one. */
const feather = (deg, size, colour, light) =>
  `<g transform="translate(44 47) rotate(${deg}) scale(${size})"><path d="${PLUME}" fill="${colour}" stroke="#1c0c3a" stroke-width="1"/><path d="M0-4C.6-12-.4-20 1.4-28M-.2-13L-3.4-17M.2-19L-2.8-23M.2-14L3-18.4M.4-20.6L3.6-25" fill="none" stroke="${light}" stroke-width="1.1" stroke-linecap="round"/></g>`;
const LILY =
  '<path d="M0-8.8C2.6-6.4 3-4.2 1.7-1.4H-1.7C-3-4.2-2.6-6.4 0-8.8ZM2.2-1.4C2.4-4.4 4.8-6.6 6.8-5.4C8.4-4.2 7.2-2 5.4-2.4C4.8-2.4 4.4-2 4.4-1.4ZM-2.2-1.4C-2.4-4.4-4.8-6.6-6.8-5.4C-8.4-4.2-7.2-2-5.4-2.4C-4.8-2.4-4.4-2-4.4-1.4Z"/>';

export default {
  colours: {
    face: '#26114f',
    // (green and pink would look much the same to people who can't see green, so one is much lighter)
    ink: '#86f5b8',
    red: '#ff6299',
    back: '#43207f',
    line: '#ffc531',
    emblem: '#2fce7b',
    gold: '#ffc936',
    edge: '#a873ee',
  },
  art: {
    letters: { ...letters, ...OWN },
    // like Harlequin's coat
    pip: (suit, place) => (place === 'middle' ? LOZENGES[suit] : shape(SOFT, suit)),
    // a string of beads, with a doubloon on it
    ace: () => BEADS,
    // an opossum, a mask and a cake
    court: (rank, put) => COURTS[rank](put),
    // masks on both sides of a doubloon
    back: (c) =>
      back(
        c,
        '<rect x="5" y="5" width="78" height="118" fill="url(#coat)"/><rect x="5" y="5" width="78" height="118" fill="url(#glow)"/>' +
          twoWay(
            `${string(17.4, 15, 11, 19)}${string(70.6, 15, 11, 19, 1)}` +
              feather(-68, 0.62, GREEN, '#58d592') +
              feather(68, 0.62, GREEN, '#58d592') +
              feather(-46, 0.76, GOLD, '#fff0b8') +
              feather(46, 0.76, GOLD, '#fff0b8') +
              feather(-23, 0.86, PURPLE, '#c79bff') +
              feather(23, 0.86, PURPLE, '#c79bff') +
              feather(0, 0.94, GREEN, '#58d592') +
              // the mask
              `<g transform="translate(44 47.6) scale(1.16)"><path d="${MASK}" fill="#ffc531" stroke="#1c0c3a" stroke-width=".9"/><path d="M0-3.4C3.6-7.4 9-9 14-9.4C17-9.7 20.2-11 22.6-13.6C23.6-6.4 22.6 2 18.4 7.4C14.4 12.2 7.6 11.8 3.6 7.4C2.2 5.8 1 4.4 0 4.4Z" fill="#e3a020"/><path d="${HOLES}" fill="#1c0c3a"/><path d="M-20.6-9.6C-15.6-6.6-9-6.8-4.6-3.6M20.6-9.6C15.6-6.6 9-6.8 4.6-3.6" fill="none" stroke="${PURPLE}" stroke-width="1.2" stroke-linecap="round"/><path d="M-18.6 4.4C-15.4 8.6-9.6 9.6-5.4 6M18.6 4.4C15.4 8.6 9.6 9.6 5.4 6" fill="none" stroke="${GREEN}" stroke-width="1.2" stroke-linecap="round"/><path d="M0-3.2L2 .2L0 3.4L-2 .2Z" fill="${GREEN}"/></g>` +
              SWAGS +
              TASSELS,
            'mask'
          ) +
          // the doubloon
          `<circle cx="44" cy="64" r="11" fill="#1c0c3a"/><circle cx="44" cy="64" r="10" fill="#ffd65c"/><circle cx="44" cy="64" r="8.8" fill="none" stroke="#b97a12" stroke-width="1" stroke-dasharray=".1 1.72" stroke-linecap="round"/><g fill="#6a22b8"><g transform="translate(44 64)">${twoWay(`${LILY}`, 'lily').replace('rotate(180 44 64)', 'rotate(180)')}<rect x="-4.6" y="-1" width="9.2" height="2" rx=".8"/></g></g>`,
        {
          defs:
            '<pattern id="coat" x="37" y="54" width="14" height="20" patternUnits="userSpaceOnUse"><rect width="14" height="20" fill="#3a1a78"/><path d="M7 0L14 10L7 20L0 10Z" fill="#47228f"/></pattern>' +
            '<radialGradient id="glow" gradientUnits="userSpaceOnUse" cx="44" cy="64" r="64"><stop stop-color="#7a3bd0" stop-opacity=".55"/><stop offset="1" stop-color="#1c0c3a" stop-opacity=".5"/></radialGradient>',
        }
      ),
  },
};
