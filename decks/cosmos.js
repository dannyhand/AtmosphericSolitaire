// Cosmos: a galaxy with two arms, between ringed planets. The court is a rocket, a visitor
// in her saucer and a walrus in a spacesuit, stars twinkle in the suits, and the aces lie in the
// arms of a galaxy.
import letters from './letters/space.js';
import { SOFT, back, both, hat, ribbon, shape, stamp, twoWay } from './kit.js';

// a twinkle around 0,0, 6 long, and where it is in each suit: x, y and its size
const TWINKLE = 'M0-6C.7-1.7 1.7-.7 6 0C1.7 .7 .7 1.7 0 6C-.7 1.7-1.7 .7-6 0C-1.7-.7-.7-1.7 0-6Z';
const TWINKLES = [
  [1.5, -2.5, 0.95],
  [5.8, -5.4, 0.95],
  [3.2, 1.2, 0.95],
  [0.8, -8.2, 0.8],
].map(([x, y, size]) => stamp(TWINKLE, x, y, 0, size));
/**
 * An arm of a galaxy around 0,0: it starts at `from` degrees, goes `round` further, from `r` to
 * `far` from the middle, and is `wide` at its widest.
 */
const arm = (from, round, r, far, wide) =>
  ribbon(
    Array.from({ length: 11 }, (_, i) => {
      const t = i / 10;
      const a = ((from + round * t) * Math.PI) / 180;
      const out = r + (far - r) * t;
      return [
        Math.sin(a) * out,
        -Math.cos(a) * out,
        wide * Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.08)) + 0.15,
      ];
    }),
    3
  );

// around an ace: two arms, two bright stars, and small ones halfway between the arms
const ARMS = arm(0, 330, 24.5, 35, 1.5) + arm(180, 330, 24.5, 35, 1.5);
const BRIGHT_ONES = stamp(TWINKLE, -25.5, -25.5, 0, 0.5) + stamp(TWINKLE, 25.5, 25.5, 0, 0.5);
// the stars in the arms of the galaxy around an ace, which get farther out as they go round
const STARS = Array.from({ length: 12 }, (_, i) => {
  const deg = 95 + i * 29;
  const a = ((deg % 360) * Math.PI) / 180;
  const r = 24.5 + (10.5 * (deg - 90)) / 330 + 0.2;
  return `M${(Math.sin(a) * r).toFixed(1)} ${(-Math.cos(a) * r).toFixed(1)}h.1M${(-Math.sin(a) * r).toFixed(1)} ${(Math.cos(a) * r).toFixed(1)}h.1`;
}).join('');

// ---------------- the court ----------------
const FIN = '<path d="M32 82C22.5 86 17.5 95 18 107.5C23 102.5 29.5 100 37 100.5Z"/>';
const COURTS = {
  // a rocket
  11: (put) =>
    '<path class="k-line k-soft" style="stroke-width:1.8" d="M11 72V84M15 60V66M77 92V106M73 79V84"/>' +
    `<g transform="rotate(9 44 84)"><g class="k-gold"><path fill="currentColor" d="M37.5 104C33.5 110 37.5 114.5 39.5 113.5C40.5 117.5 43 119.5 44 121C45 119.5 47.5 117.5 48.5 113.5C50.5 114.5 54.5 110 50.5 104Z"/></g><g class="k-cut"><path fill="currentColor" d="M41 104C40 108.5 42 111 44 113.5C46 111 48 108.5 47 104Z"/></g>${both(FIN)}` +
    '<path class="k-edge" d="M44 53.5C53 59 59.5 69 59.5 81C59.5 90 56.5 97.5 52.5 102.5H35.5C31.5 97.5 28.5 90 28.5 81C28.5 69 35 59 44 53.5Z"/><path class="k-edge" d="M37 101H51V106H37Z"/>' +
    `<g class="k-cut"><circle cx="38" cy="73" r="3.9"/><circle cx="50" cy="73" r="3.9"/><path class="k-line" d="M39 80.5Q44 85 49 80.5"/><path class="k-line k-soft" style="stroke-width:1.7" d="M32.5 87H55.5"/>${put(44, 93.8, 9.8)}</g><circle cx="38.9" cy="72.2" r="1.5"/><circle cx="50.9" cy="72.2" r="1.5"/>${hat(11, 44, 61.5, 0.86, -4)}</g>`,
  // a visitor
  12: (put) =>
    `<path opacity=".3" d="M33 92L15 119.5H73L55 92Z"/>${put(44, 111, 14)}` +
    '<path opacity=".34" d="M22.5 84C21.5 65 32 54 44 54S66.5 65 65.5 84Z"/><path class="k-line" style="stroke-width:1.7" d="M22.5 84C21.5 65 32 54 44 54S66.5 65 65.5 84"/>' +
    '<g transform="translate(3.5 1.5) scale(.92)"><path class="k-edge" d="M44 60.5C53 60.5 58.5 65.5 58 72.5C57.5 80 50.5 87 44 87S30.5 80 30 72.5C29.5 65.5 35 60.5 44 60.5Z"/>' +
    `<g class="k-cut">${both('<path d="M42 77.5C37 78.5 33 75 33 69.5C38 68 42.5 71.5 42 77.5Z"/><path class="k-line" style="stroke-width:1.4" d="M33.3 70.5L30.8 70M34.3 73.7L31.9 74.5"/>')}<path class="k-line" style="stroke-width:1.7" d="M41 81.5Q44 84.3 47 81.5"/></g><path d="M36.3 72h.1M51.7 72h.1" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></g>` +
    '<path class="k-edge" d="M44 81.5C63 81.5 81 85 81 90.5C81 97 63 101 44 101S7 97 7 90.5C7 85 25 81.5 44 81.5Z"/><g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.6" d="M20 85.5C35 88.5 53 88.5 68 85.5"/></g>' +
    `<g class="k-gold"><path class="k-edge" style="stroke-width:1.6" d="M16.5 92h.1M30 95h.1M44 96h.1M58 95h.1M71.5 92h.1"/><path d="M16.5 92h.1M30 95h.1M44 96h.1M58 95h.1M71.5 92h.1" stroke="currentColor" stroke-width="4.6" stroke-linecap="round"/></g>${hat(12, 44, 56, 0.88)}`,
  // an astronaut, a walrus
  13: (put) =>
    '<path d="M13 119.5C12.5 106 19 98.5 30 95.5H58C69 98.5 75.5 106 75 119.5Z"/><rect class="k-edge" x="15.5" y="65" width="8" height="15" rx="3.5"/><rect class="k-edge" x="64.5" y="65" width="8" height="15" rx="3.5"/>' +
    '<rect class="k-edge" x="27.5" y="91" width="33" height="6.5" rx="3.2"/><circle class="k-edge" cx="44" cy="73" r="22"/>' +
    '<g class="k-cut"><rect x="26.5" y="61.5" width="35" height="26" rx="11.5"/><rect x="33" y="102" width="22" height="17.5" rx="3"/><path class="k-line k-soft" style="stroke-width:1.7" d="M21 119C21 113 22.5 109 25.5 106M67 119C67 113 65.5 109 62.5 106"/></g>' +
    // (he fills his helmet, and his tusks hang out of it)
    '<path opacity=".45" d="M30 86C29 72 34 65 44 65S59 72 58 86Z"/><path d="M38 71.6h.1M50 71.6h.1" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>' +
    both(
      '<path class="k-cut k-line" style="stroke-width:3.6" d="M36.6 84C36 90 37 95.6 39.4 99.4C41 95.6 41.6 90 41.2 84Z"/><path style="fill:#fffaf0" d="M36.6 84C36 90 37 95.6 39.4 99.4C41 95.6 41.6 90 41.2 84Z"/>'
    ) +
    `${both('<path class="k-edge" style="stroke-width:1.7" d="M44.6 76.6C40 74.6 33.4 76 32.2 80.6C31.2 85 35 88 39 87.6C42 87.4 44.6 85.4 44.6 82.6Z"/><path class="k-cut k-line" style="stroke-width:1.7" d="M36.4 80h.1M39.8 79.4h.1M37 83.4h.1M40.4 83h.1"/>')}<path class="k-cut" d="M40.8 75.4C40.8 73.6 47.2 73.6 47.2 75.4C47.2 77.4 45.4 78.6 44 78.6S40.8 77.4 40.8 75.4Z"/><path class="k-line k-soft" style="stroke-width:1.9" d="M30.5 70.5C31 67.5 32.8 65.4 35.6 64.8"/>` +
    `${put(44, 110.5, 13)}${hat(13, 44, 55.5, 0.86)}`,
};

// ---------------- the back ----------------
/** Stars strewn along an arm like the first of the back's, and small ones around: a path each. */
const DUST = [0, 1].map((big) =>
  Array.from({ length: big ? 14 : 40 }, (_, i) => {
    // numbers that jump about, but are the same each time
    const [a, b] = [(i * 0.618 + big * 0.37) % 1, (i * 0.381 + big * 0.21) % 1];
    const deg = ((20 + 330 * a + (b - 0.5) * 46) * Math.PI) / 180;
    const r = 6 + 36 * a + (b - 0.5) * 7;
    const [x, y] = [Math.sin(deg) * r, -Math.cos(deg) * r];
    return `M${x.toFixed(1)} ${y.toFixed(1)}h.1M${(-x).toFixed(1)} ${(-y).toFixed(1)}h.1`;
  }).join('')
);
/** Both arms of the back's galaxy, this wide. */
const arms = (wide, late = 0) => arm(late, 340, 3, 43, wide) + arm(180 + late, 340, 3, 43, wide);

export default {
  colours: {
    face: '#18123c',
    red: '#ff85a8',
    back: '#1d1152',
    line: '#9a7cff',
    emblem: '#ffcf6b',
    gold: '#ffcf6b',
    edge: '#6a5bc4',
  },
  art: {
    letters,
    // soft ones with a star in them
    pip: (suit) => `${shape(SOFT, suit)}<g class="k-cut"><path d="${TWINKLES[suit]}"/></g>`,
    // the arms of a galaxy, and stars along them
    ace: () =>
      `<g opacity=".55"><path d="${ARMS}"/><path class="k-line" style="stroke-width:1.7" d="${STARS}"/><path d="${BRIGHT_ONES}"/></g>`,
    // a rocket, a visitor and a walrus
    court: (rank, put) => COURTS[rank](put),
    // a galaxy
    back: (c) =>
      back(
        c,
        '<circle cx="44" cy="64" r="50" fill="url(#haze)"/>' +
          `<g transform="translate(44 64) rotate(-32) scale(1 .66)"><path d="${arms(7.5)}" fill="#6d4be0" opacity=".55"/><path d="${arms(4.2, 6)}" fill="#c05be0" opacity=".6"/><path d="${arms(1.9, 10)}" fill="#ffd9f3" opacity=".75"/><path d="${DUST[0]}" stroke="#fff" stroke-width=".9" stroke-linecap="round"/><path d="${DUST[1]}" stroke="#bfe6ff" stroke-width="1.7" stroke-linecap="round"/><circle r="10" fill="url(#core)"/></g>` +
          twoWay(
            // a ringed planet, a moon, and stars
            '<g transform="translate(66 28) rotate(-20)"><path d="M-12.5 0C-12.5-2.6-6.9-4.3 0-4.3" fill="none" stroke="#ffe0a3" stroke-width="1.7" stroke-linecap="round"/><circle r="6.8" fill="#ff9a5c"/><path d="M-6.5-2C-3-.5 3-.5 6.5-2L6.8 .5C3 2-3 2-6.8 .5Z" fill="#e8663f"/><path d="M-12.5 0C-12.5 2.6-6.9 4.3 0 4.3S12.5 2.6 12.5 0C12.5-2.6 6.9-4.3 0-4.3" fill="none" stroke="#ffe0a3" stroke-width="1.7" stroke-linecap="round"/><path d="M-6.2-2.8A6.8 6.8 0 0 1 6.2-2.8L4.5-3.7C2-4.2-2-4.2-4.5-3.7Z" fill="#ff9a5c"/></g>' +
              `<circle cx="17" cy="31" r="4.2" fill="#7fe0e6"/><path d="M17 26.8A4.2 4.2 0 0 1 17 35.2A6 6 0 0 0 17 26.8Z" fill="#3a9fb8"/><path d="${stamp(TWINKLE, 33, 23, 0, 0.62)}${stamp(TWINKLE, 11, 47, 0, 0.5)}${stamp(TWINKLE, 77.5, 45, 0, 0.45)}" fill="#fff"/><path d="M24 40h.1M46 32h.1M50 21h.1M24 20h.1M79 18.5h.1M10 20h.1M41 27h.1" stroke="#cfc4ff" stroke-width="1.2" stroke-linecap="round"/>`
          ) +
          twoWay(
            `<path d="M5 5H83V13.5H5Z" fill="#6a4be8"/><path d="${Array.from({ length: 8 }, (_, i) => stamp(TWINKLE, 9.25 + i * 9.93, 9.2, 0, 0.52)).join('')}" fill="#fff"/><path d="${Array.from({ length: 7 }, (_, i) => `M${(14.2 + i * 9.93).toFixed(1)} 9.2h.1`).join('')}" stroke="#ffcf6b" stroke-width="1.8" stroke-linecap="round"/><path d="M5 13.5H83" stroke="#ffcf6b" stroke-width="1"/>`,
            'band'
          ),
        {
          defs: '<radialGradient id="haze"><stop stop-color="#5a35c8" stop-opacity=".9"/><stop offset="1" stop-color="#1d1152" stop-opacity="0"/></radialGradient><radialGradient id="core"><stop stop-color="#fff6d8"/><stop offset=".45" stop-color="#ffd98a" stop-opacity=".85"/><stop offset="1" stop-color="#ff9ad1" stop-opacity="0"/></radialGradient>',
        }
      ),
  },
};
