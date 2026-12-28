// Airmail: an envelope with striped edges, sealed with red wax. The court is a carrier pigeon,
// a kangaroo on her own stamp and a pillar box, the suits have the edge of a stamp, and the
// aces have been through the post office: there's a postmark around them.
import letters from './letters/addressed.js';
import { SOFT, around, back, both, hat, outline, shape, star, twoWay, wavy } from './kit.js';

// ---------------- the suits and the aces ----------------
// how many holes there are down one side of each, and which part of the outline that side is (the spade's and the club's
// foot has none)
const HOLES = [
  [10, 1],
  [13, 1],
  [11, 0.735],
  [12, 0.765],
];
/** The points of a suit's outline down its right side, from the top as far as `part` of it. */
function side(suit, part) {
  const points = outline(SOFT[suit], 16);
  // (each is drawn the way round that its path goes, from the middle at the top)
  const top = points.reduce((best, p, i) => (Math.abs(p[0]) < 0.3 && p[1] < points[best][1] ? i : best), 0);
  const right = [];
  for (let i = 0; i < points.length; i++) {
    const p = points[(top + i) % points.length];
    if (p[0] > 0 || !right.length) right.push(p);
    else if (i > 3) break;
  }
  return right.slice(0, Math.round(right.length * part));
}
/** `n` places at even steps along a line of points, its ends included. */
function spread(points, n) {
  const far = [0];
  for (let i = 1; i < points.length; i++)
    far.push(far[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  return Array.from({ length: n }, (_, k) => {
    const at = (far.at(-1) * k) / (n - 1);
    const i = Math.max(
      1,
      far.findIndex((f) => f >= at - 1e-6)
    );
    const t = (at - far[i - 1]) / (far[i] - far[i - 1]);
    return [0, 1].map((j) => points[i - 1][j] + (points[i][j] - points[i - 1][j]) * t);
  });
}
// the suits as stamps: with holes along the edge, and a line around the picture
const STAMPS = SOFT.map((d, suit) => {
  const [n, part] = HOLES[suit];
  const holes = spread(side(suit, part), n);
  const all = [...holes, ...holes.map(([x, y]) => [-x, y])];
  const inner = side(suit, part).map((p) => p.map((v) => v * 0.7));
  const around = [...inner, ...inner.map(([x, y]) => [-x, y]).reverse()];
  return `${shape(SOFT, suit)}<g class="k-cut k-line"><path style="stroke-width:1.9" d="${all.map((p) => `M${p.map((v) => v.toFixed(1)).join(' ')}h.01`).join('')}"/><path opacity=".5" style="stroke-width:1.1" d="M${around.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}Z"/></g>`;
});

/** A piece of a ring around 0,0, `r` far, from one angle to another (in degrees from the top). */
const arc = (r, from, to) => {
  /** The point this many degrees around. */
  const at = (deg) =>
    [Math.sin((deg * Math.PI) / 180) * r, -Math.cos((deg * Math.PI) / 180) * r]
      .map((v) => v.toFixed(1))
      .join(' ');
  return `M${at(from)}A${r} ${r} 0 0 1 ${at(to)}`;
};
// what's written around a postmark: only blocks, wide and narrow ones, up the left side and down the right one
const WRITTEN = [5, 3, 6, 5, 3, 5, 0, 6, 3, 5, 5, 3, 6, 5, 0, 3, 6, 5, 3];
// the writing on the postmark, above the ace and below it: a piece of a ring for each letter
const POSTMARK = [0, 180]
  .map((turn) => {
    let deg = turn + 14;
    return WRITTEN.map((wide) => {
      const from = deg;
      deg += wide + (wide ? 3.6 : 2);
      return wide ? arc(30.1, from, from + wide) : '';
    }).join('');
  })
  .join('');

// ---------------- the court ----------------
const COURTS = {
  // a pigeon with a letter
  11: (put) =>
    '<path class="k-line" style="stroke-width:2.8" d="M33.5 104L32.5 114.5M43.5 104L44 114.5"/><path class="k-line" style="stroke-width:2.1" d="M26 117L32.5 114.3L38 117.2M32.5 114.3L29.5 118.2M38.5 117.4L44 114.3L50.5 117M44 114.3L46.8 118.2"/>' +
    '<path class="k-edge" d="M36.5 53.5C42 53.5 45.3 57.3 45.2 62C45.1 66 46.8 69 50.3 73.5C57 81.5 58.8 91.5 52.3 99C46 106.3 34 107.8 25 104.3L9.8 115.3C7.6 116.6 4.4 113.8 5.4 111.4C9.2 102.8 13.8 95 19 88.3C24.6 81 27 73.5 27.7 65C28.3 57.8 31.7 53.5 36.5 53.5Z"/>' +
    '<g class="k-cut"><path opacity=".3" d="M26.5 83C35.5 77.3 48 80.8 50 89C50.7 95.6 41 100 31.5 101C23 101.9 15 105 8.4 110.5C13.4 100 19.7 89.2 26.5 83Z"/><path class="k-line" style="stroke-width:2.1" opacity=".9" d="M31.5 85.2C29 90.8 26 95.8 22.5 100.2M40 84.3C38 90.3 35 95.8 31 100.3"/><path class="k-line k-soft" style="stroke-width:1.3" d="M27.8 72q2.3 2.6 4.6 0t4.6 0 4.6 0 4.6 0M26.3 76.4q2.5 2.6 5 0t5 0 5 0 5 0 5 0"/><circle cx="37.6" cy="62.3" r="3.5"/></g><circle cx="38.4" cy="62.4" r="1.75"/>' +
    `<g transform="translate(66.3 76) rotate(8)"><path class="k-cut" d="M-13-9H13V9H-13Z"/><path class="k-line" style="stroke-width:1.7" d="M-13-9H13V9H-13ZM-13-9L0 2L13-9"/><path class="k-line k-soft" style="stroke-width:1.2" d="M-13 9L-4.5-1M13 9L4.5-1"/><g class="k-cut"><circle cy="1" r="7"/></g>${put(0, 1, 11.5)}</g>` +
    `<g class="k-gold"><path class="k-edge" fill="currentColor" style="stroke-width:1.3" d="M44.8 60.6C48.6 60.4 52.6 62.4 55.4 66.2C51.6 67.4 47.8 67.2 44.8 66Z"/></g><path class="k-cut k-line" style="stroke-width:.9" d="M46 64.2L53 65.7"/><ellipse class="k-cut" cx="47" cy="60.9" rx="2.1" ry="1.3" transform="rotate(14 47 60.9)"/>${hat(11, 34.4, 57.3, 0.8, -6)}`,
  // a kangaroo on a stamp, with her young one
  12: (put) =>
    '<g class="k-cut"><path d="M14 46H74V118H14Z"/><path class="k-line" style="stroke-width:3.4;stroke-linecap:butt" pathLength="104" stroke-dasharray="1 1" d="M14 46H74V118H14Z"/></g><path class="k-line k-soft" style="stroke-width:1.1" d="M17.5 49.5H70.5V114.5H17.5Z"/><g opacity=".26"><circle cx="62" cy="59.5" r="5.8"/><path d="M17.5 102C28 98 58 98 70.5 102V114.5H17.5Z"/></g>' +
    '<path class="k-edge" d="M55 104C63 107 68 103 67.5 95.5C67.3 92 72 91.5 72.8 95C74.5 104.5 66 114 55 112.5Z"/>' +
    both(
      '<path class="k-edge" d="M36.5 64.5C31.5 59.5 29 52.5 31 45C31.5 43.3 33.5 43.3 34.3 44.8C37.5 50 40 56 40.5 62Z"/><path class="k-cut" opacity=".5" d="M36.5 61C33.7 57 32.4 52.5 33 48C35.5 52 37.2 56.3 37.8 60.5Z"/><path class="k-edge" d="M35 91C26 93 22.5 100 23.5 108L20 115.3C19.5 117.3 20.5 118.7 22.5 118.7H35.5C38 118.7 39 116.8 38.5 114.8Z"/>'
    ) +
    '<path class="k-edge" d="M44 75C52 75 56.8 83 58.7 93C60.2 104 55.5 114 44 114S27.8 104 29.3 93C31.2 83 36 75 44 75Z"/><path class="k-edge" d="M44 56.5C51 56.5 55 61 54.5 66.5C54.2 70 52.5 72 51 74.5C49.5 77.5 48 80 44 80S38.5 77.5 37 74.5C35.5 72 33.8 70 33.5 66.5C33 61 37 56.5 44 56.5Z"/>' +
    '<g class="k-cut"><circle cx="38.6" cy="66.8" r="2.9"/><circle cx="49.4" cy="66.8" r="2.9"/><path class="k-line" style="stroke-width:1.2" d="M35.9 65.3L34.2 64.1M37.3 64.1L36.2 62.5M52.1 65.3L53.8 64.1M50.7 64.1L51.8 62.5"/><path d="M41.6 73.1C41.6 72.1 46.4 72.1 46.4 73.1C46.4 74.7 45 75.5 44 75.5S41.6 74.7 41.6 73.1Z"/><path class="k-line" style="stroke-width:1.1" d="M44 75.5V76.9Q42.5 78.1 41 77.3M44 76.9Q45.5 78.1 47 77.3"/></g><circle cx="39.2" cy="67.1" r="1.5"/><circle cx="48.8" cy="67.1" r="1.5"/>' +
    both(
      '<path class="k-edge" style="stroke-width:1.9" d="M41 91C38 89 36.7 85.8 37.4 82.6C40.2 83.8 42.2 86.4 42.9 89.4Z"/>'
    ) +
    `<path class="k-edge" style="stroke-width:1.9" d="M44 87.5C47.8 87.5 50 90 50 93.4C50 97 47.5 99.5 44 99.5S38 97 38 93.4C38 90 40.2 87.5 44 87.5Z"/><g class="k-cut"><circle cx="41.7" cy="92.7" r="1.1"/><circle cx="46.3" cy="92.7" r="1.1"/><ellipse cx="44" cy="95.2" rx="1.2" ry=".8"/><path d="M31.6 97.2C38 100.4 50 100.4 56.4 97.2C58 105.6 54 112.3 44 112.3S30 105.6 31.6 97.2Z"/></g>${put(44, 105.9, 11)}` +
    `${both('<path class="k-edge" style="stroke-width:1.9" d="M34 80.5C30 85 28.4 91 29.8 96.6C30.6 99.6 35.2 99.6 35.9 96.6C36.5 94 35.4 91.6 35.9 88.6L38 81.5Z"/>')}${hat(12, 44, 60, 0.7)}`,
  // a pillar box
  13: (put) =>
    '<path class="k-edge" d="M16.5 111H71.5V117.7C71.5 118.7 70.6 119.5 69.5 119.5H18.5C17.4 119.5 16.5 118.7 16.5 117.7Z"/><path class="k-edge" d="M20.5 67H67.5V112H20.5Z"/><path class="k-edge" d="M15.5 64C16.5 56.5 27 51.8 44 51.8S71.5 56.5 72.5 64V67C72.5 68.4 71.4 69.5 70 69.5H18C16.6 69.5 15.5 68.4 15.5 67Z"/>' +
    '<g class="k-cut"><path class="k-line" style="stroke-width:1.4" d="M18.5 64.4H69.5"/><path class="k-line k-soft" style="stroke-width:1.3" d="M20.5 114.4H67.5M24.5 72.5V108.5M63.5 72.5V108.5"/><circle cx="35.3" cy="76.6" r="4.2"/><circle cx="52.7" cy="76.6" r="4.2"/><path d="M30 83H58C59.4 83 60.5 84.1 60.5 85.5V86C60.5 87.4 59.4 88.5 58 88.5H30C28.6 88.5 27.5 87.4 27.5 86V85.5C27.5 84.1 28.6 83 30 83Z"/></g><circle cx="36.2" cy="77.2" r="2.25"/><circle cx="51.8" cy="77.2" r="2.25"/><path d="M30 84.7H58V86.8H30Z"/>' +
    `<g transform="translate(47 86) rotate(-4)"><path class="k-edge k-cut" fill="currentColor" d="M-8.6 0H8.6V9.4H-8.6Z"/><path class="k-line" style="stroke-width:1.5" d="M-8.6 .4V9.4H8.6V.4M-8.6 .4L0 6L8.6 .4"/></g><path class="k-cut" d="M33.5 98.3H54.5C55.6 98.3 56.5 99.2 56.5 100.3V109.4H31.5V100.3C31.5 99.2 32.4 98.3 33.5 98.3Z"/>${put(44, 104, 8.8)}${hat(13, 44, 56.8, 0.93)}`,
};

// ---------------- the back ----------------
const [NAVY, POST_RED, PAPER] = ['#27457c', '#d2383f', '#fdfbf4'];
/** Every fourth stripe across the back, from the i-th on: red ones and blue ones, with paper between. */
const stripes = (i) =>
  Array.from({ length: 12 }, (_, k) => {
    // (the middle one goes through the middle of the card, so that it's the same upside down)
    const x = 108 - 2.6 + (k * 4 + i - 24) * 5.2;
    return `M${x.toFixed(1)} 0h5.2l-128 128h-5.2Z`;
  }).join('');
/** An aeroplane from above, flying up from 0,0. */
const PLANE =
  'M0-7.5C1.2-7.5 1.7-5.8 1.7-4V-1.8L8 2.6V4.4L1.7 2.4V5.6L3.6 7.2V8.6L0 7.6L-3.6 8.6V7.2L-1.7 5.6V2.4L-8 4.4V2.6L-1.7-1.8V-4C-1.7-5.8-1.2-7.5 0-7.5Z';

export default {
  colours: {
    face: '#fffbf2',
    ink: '#203560',
    red: '#c92f38',
    back: PAPER,
    line: NAVY,
    emblem: POST_RED,
    gold: '#dd9a25',
    edge: '#cdb68e',
  },
  art: {
    letters: { ...letters, bold: 0.5 },
    // stamps
    pip: (suit, place) => (place === 'middle' ? STAMPS[suit] : shape(SOFT, suit)),
    // a postmark
    ace: () =>
      `<g class="k-line" opacity=".5"><circle r="35" style="stroke-width:1.5"/><circle r="25.2" style="stroke-width:1.1"/><path style="stroke-width:4.6;stroke-linecap:butt" d="${POSTMARK}"/></g><g opacity=".6">${around(2, `<path d="${star(5, 3.2, 1.35)}" transform="translate(0 -30.1)"/>`)}</g>`,
    // a pigeon, a kangaroo and a pillar box
    court: (rank, put) => COURTS[rank](put),
    // an envelope
    back: (c) =>
      back(
        c,
        `<path d="${stripes(0)}" fill="${POST_RED}"/><path d="${stripes(2)}" fill="${NAVY}"/><rect x="12.5" y="12.5" width="63" height="103" rx="1.6" fill="#eaf0f8"/>` +
          twoWay('<path d="M12.5 14V114L43 64Z" fill="#f3f7fc"/>', 'side') +
          twoWay(
            '<path d="M12.5 14.5L41 61Q44 65.5 47 61L75.5 14.5V14A1.5 1.5 0 0 0 74 12.5H14A1.5 1.5 0 0 0 12.5 14Z" fill="#fff" stroke="#b7c6dc" stroke-width="1" stroke-linejoin="round"/>',
            'flap'
          ) +
          twoWay(
            `<path d="M20 20.5C27 30.5 38 33 45 27.5C50.5 23 46 17.5 42.3 21C38.5 25 46 33 56 27.5" fill="none" stroke="${NAVY}" stroke-width="1.1" stroke-linecap="round" stroke-dasharray=".1 2.4" opacity=".75"/><path d="${PLANE}" transform="translate(62.5 22.3) rotate(56) scale(.92)" fill="${NAVY}"/>` +
              '<g transform="translate(23.5 64) rotate(-6)"><path d="M-7.6-9.6H7.6V9.6H-7.6Z" fill="#fffdf6"/><path d="M-7.6-9.6H7.6V9.6H-7.6Z" fill="none" stroke="#fffdf6" stroke-width="1.7" pathLength="60" stroke-dasharray="1 1"/><path d="M-6-8H6V8H-6Z" fill="#ffb27a"/><circle cx="2.4" cy="1" r="2.9" fill="#ffe7ad"/><path d="M-6 2.8Q-3 1.4 0 2.8T6 2.8V8H-6Z" fill="#2f86a0"/><path d="M-1-6V2L-5 1.8C-3.6-.6-2-3.4-1-6Z" fill="#f7c64b"/><path d="M-.2-6.4C2-4.2 3.2-1.4 3.6 1.6L-.2 2Z" fill="#fff"/><path d="M-.2-3.4L2.4-2.4L3.2-.2L-.2-.6Z" fill="#d2383f"/><path d="M-4.6 2.6H3.8L2.6 4.8H-3.4Z" fill="#8a4b2b"/><path d="M-6 6.2Q-4.5 5.4-3 6.2T0 6.2T3 6.2T6 6.2" fill="none" stroke="#9fd3df" stroke-width=".7"/></g>',
            'post'
          ) +
          `<path d="${wavy(11.6, 0.75, 10, 80)}" transform="translate(44 64)" fill="#b3202c"/><path d="${wavy(10.6, 0.6, 10, 80)}" transform="translate(44 64)" fill="#cf3340"/><circle cx="44" cy="64" r="7.4" fill="#b3202c"/><circle cx="44" cy="64" r="7.4" fill="none" stroke="#e8707a" stroke-width=".8" stroke-dasharray="23.2" opacity=".9"/>` +
          `<g transform="translate(44 64)">${around(4, '<path d="M0-6.2L1.5-1.5L0 0L-1.5-1.5Z" fill="#f0868e"/>')}${around(4, '<path d="M0-4L1.1-1.1L0 0L-1.1-1.1Z" fill="#dd5560"/>', 45, 405)}</g>`,
        { field: PAPER }
      ),
  },
};
