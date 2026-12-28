// Neon Orange: a night of music. The court is a microphone, a disco ball and a loudspeaker,
// the suits are cut into bars, like a sound, and louder ones stand around the aces. On the
// back is a record, between the lights of two equalizers.
import letters from './letters/stencil.js';
import { SOFT, back, both, hat, outline, shape, slice, stamp, star, twoWay } from './kit.js';

// the bars of the suits: seven, with thin gaps
const SUITS = SOFT.map((d) => {
  const points = outline(d);
  return Array.from({ length: 7 }, (_, i) => slice(points, -15.3 + i * 4.4, -11.5 + i * 4.4, 0)).join('');
});
/** Lines that stand around 0,0 from `r` outwards: `long(i)` says how long the i-th of `n` is. */
const rays = (n, r, long) =>
  Array.from({ length: n }, (_, i) => {
    const [sin, cos] = [Math.sin((i * 2 * Math.PI) / n), -Math.cos((i * 2 * Math.PI) / n)];
    const far = long(i);
    return far
      ? `M${(sin * r).toFixed(1)} ${(cos * r).toFixed(1)}L${(sin * (r + far)).toFixed(1)} ${(cos * (r + far)).toFixed(1)}`
      : '';
  }).join('');
// how loud it is all around the aces, and around the record
const LOUD = [9, 4, 6.5, 3, 7.5, 5, 2.5, 8, 4, 6, 3.5, 7];
const ACE = rays(48, 26.5, (i) => LOUD[i % 12]);

// ---------------- the court ----------------
// the disco ball's mirrors: the lines between them
const BALL =
  [-60, -40, -20, 0, 20, 40, 60]
    .map((deg) => {
      const [y, x] = [Math.sin((deg * Math.PI) / 180) * 27, Math.cos((deg * Math.PI) / 180) * 27];
      return `M${(44 - x).toFixed(1)} ${(88 + y).toFixed(1)}H${(44 + x).toFixed(1)}`;
    })
    .join('') +
  'M44 61V115' +
  [21, 42, 63]
    .map((deg) => {
      const x = (Math.sin((deg * Math.PI) / 180) * 27).toFixed(1);
      return `M44 61A${x} 27 0 0 0 44 115A${x} 27 0 0 0 44 61`;
    })
    .join('');
const SPARKLES = [
  [14, 66, 5],
  [75, 74, 4],
  [13, 101, 3.5],
  [73, 108, 5],
]
  .map(([x, y, r]) => stamp(star(4, r, r * 0.28), x, y))
  .join('');

const COURTS = {
  // a microphone
  11: (put) =>
    '<path class="k-line k-soft" style="stroke-width:3" d="M18.5 79V84C18.5 98.5 29 108 44 108S69.5 98.5 69.5 84V79"/><path d="M42 107H46V115.5H42ZM28.5 119.5C28.5 116 34 114.5 44 114.5S59.5 116 59.5 119.5Z"/>' +
    `${both('<circle cx="18.5" cy="78.5" r="3.5"/>')}<path class="k-edge" d="M44 56.5C57.5 56.5 65.5 64 65.5 75V84C65.5 96 57 103.5 44 103.5C31 103.5 22.5 96 22.5 84V75C22.5 64 30.5 56.5 44 56.5Z"/>` +
    `<g class="k-cut"><path class="k-line" style="stroke-width:2" d="M29 69V67M34 69V63.5M39 69V62M49 69V62M54 69V63.5M59 69V67M28.5 89V92M33 89V96M59.5 89V92M55 89V96"/>${both('<circle cx="34" cy="77.5" r="3"/>')}<path class="k-line" style="stroke-width:1.9" d="M40 81.5Q44 85 48 81.5"/><path class="k-line k-soft" style="stroke-width:1.3" d="M22.5 72H65.5M23 86H34.5M53.5 86H65"/>${put(44, 94, 14)}</g><circle cx="35" cy="76.5" r="1"/><circle cx="55" cy="76.5" r="1"/>${hat(11, 44, 60.8, 0.97, -3)}`,
  // a disco ball
  12: (put) =>
    `<g opacity=".28"><path d="M25 70L10 47V62ZM20 82L10 84V94ZM22 104L12 120H26ZM63 70L78 47V62ZM68 82L78 84V94ZM66 104L76 120H62Z"/></g><circle class="k-edge" cx="44" cy="88" r="27.5"/><g class="k-cut"><path class="k-line" opacity=".5" style="stroke-width:.9" d="${BALL}"/><path opacity=".28" d="M34.3 70.6H44V78.8H34.8ZM53.3 70.6H62L65.3 78.8H54.5ZM18.6 97.2H25L27.5 105.4H23.3ZM54.5 97.2H63L60 105.4H53.3ZM17 88H23.5L25 97.2H18.6ZM44 61C48 61 51 64 53 70.6H44Z"/></g><circle cx="44" cy="103" r="9"/>` +
    `<circle cx="33" cy="85" r="7"/><circle cx="55" cy="85" r="7"/><g class="k-cut">${both('<path class="k-line" style="stroke-width:2.2" d="M27.5 84.5Q32.5 89.5 37.5 84.5"/><path class="k-line" style="stroke-width:1.5" d="M27.8 85L25.2 86.8M30.3 86.7L28.8 89.4M33.3 87L33.5 90"/>')}<path class="k-line" style="stroke-width:1.9" d="M41 91.5Q44 94 47 91.5"/>${put(44, 104, 14)}</g>` +
    `<g class="k-gold"><path fill="currentColor" d="${SPARKLES}"/></g>${hat(12, 44, 64, 1.08)}`,
  // a loudspeaker
  13: (put) =>
    `${both('<path class="k-line k-soft" style="stroke-width:2.2" d="M10.5 91Q6 100.5 10.5 110M4.5 95Q2.5 100.5 4.5 106"/>')}<rect class="k-edge" x="15.5" y="58" width="57" height="61.5" rx="5"/>` +
    `<g class="k-cut">${both('<circle cx="30.5" cy="73" r="8"/><path class="k-line" style="stroke-width:1.5" d="M19.3 62h.1M19.3 115.5h.1"/>')}<circle cx="44" cy="101" r="16.5"/></g>${both('<circle cx="31.3" cy="73.5" r="4.3"/>')}<circle class="k-line" style="stroke-width:1.5" cx="44" cy="101" r="13.5"/><circle cx="44" cy="101" r="10.5"/>` +
    `<g class="k-cut">${put(44, 101, 14)}<circle cx="32.5" cy="72" r="1.5"/><circle cx="58" cy="72" r="1.5"/></g><path class="k-edge" style="stroke-width:1.8" d="M44 85C40.5 81.5 33 82 28 88.5C33.5 92 40.5 91.5 44 88.5C47.5 91.5 54.5 92 60 88.5C55 82 47.5 81.5 44 85Z"/>${hat(13, 44, 60, 0.98)}`,
};

// ---------------- the back ----------------
// the lights of the equalizer: how many are on in each of its columns
const LEVELS = [12, 10, 8, 7, 5, 6, 5, 7, 6, 8, 7, 11, 13];
const LIGHTS = ['#ff3d1f', '#ff571b', '#ff6f18', '#ff8a1a', '#ffa421', '#ffbd2c', '#ffd23f'];
// the lights of an equalizer: one path for each colour
const EQUALIZER = [...LIGHTS, '#fff3d6']
  .map((colour, tone) => {
    const lights = LEVELS.flatMap((level, i) =>
      Array.from({ length: level }, (_, k) => {
        // the last one of a column is the brightest
        const now = k === level - 1 ? LIGHTS.length : Math.min(LIGHTS.length - 1, Math.floor(k / 1.6));
        return now === tone ? `M${(5.7 + i * 6).toFixed(1)} ${(5.2 + k * 2.7).toFixed(1)}h4.6v1.9h-4.6z` : '';
      })
    );
    return `<path fill="${colour}" d="${lights.join('')}"/>`;
  })
  .join('');
/** The rays of the record that stand at each second place, beginning with `first`. */
const loud = (first) => rays(72, 28.5, (i) => (i % 2 === first ? LOUD[(i * 5) % 12] * 0.8 + 1 : 0));

export default {
  colours: {
    face: '#200b02',
    ink: '#ffeedd',
    red: '#ff7a6b',
    back: '#1a0802',
    line: '#ff7a18',
    emblem: '#ffd23f',
    gold: '#ffbf2e',
    edge: '#d0641a',
  },
  art: {
    letters,
    // in bars
    pip: (suit) => shape(SUITS, suit),
    // a sound all around
    ace: () => `<path class="k-line" opacity=".5" style="stroke-width:1.7" d="${ACE}"/>`,
    // a microphone, a disco ball and a loudspeaker
    court: (rank, put) => COURTS[rank](put),
    // the record
    back: (c) =>
      back(
        c,
        `<rect x="3" y="3" width="82" height="122" fill="url(#warm)"/>${twoWay(EQUALIZER, 'lights')}` +
          `<g transform="translate(44 64)" fill="none" stroke-linecap="round"><path stroke="#ffd23f" stroke-width="1.3" d="${loud(0)}"/><path stroke="#ff7a18" stroke-width="1.3" d="${loud(1)}"/>` +
          '<circle r="26.5" fill="#120501" stroke="#ff7a18" stroke-width="1.2"/><path stroke="#4a2008" stroke-width=".7" d="M-24 0a24 24 0 1 0 48 0a24 24 0 1 0-48 0M-21.5 0a21.5 21.5 0 1 0 43 0a21.5 21.5 0 1 0-43 0M-19 0a19 19 0 1 0 38 0a19 19 0 1 0-38 0M-16.5 0a16.5 16.5 0 1 0 33 0a16.5 16.5 0 1 0-33 0M-14 0a14 14 0 1 0 28 0a14 14 0 1 0-28 0"/>' +
          '<path fill="#ff9a3d" opacity=".32" stroke="none" d="M0 0L18-19.5A26.5 26.5 0 0 1 24.5-10ZM0 0L-18 19.5A26.5 26.5 0 0 1-24.5 10Z"/><circle r="11" fill="#ff7a18" stroke="none"/><circle r="9" stroke="#ffc14d" stroke-width=".8"/></g>' +
          twoWay(
            '<path d="M41.5 58.5V64.5M41.5 58.5L48 57V62.5" fill="none" stroke="#fff3d6" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="40" cy="64.3" rx="1.9" ry="1.5" fill="#fff3d6"/><ellipse cx="46.5" cy="62.4" rx="1.9" ry="1.5" fill="#fff3d6"/>',
            'note'
          ),
        {
          defs: '<radialGradient id="warm" gradientUnits="userSpaceOnUse" cx="44" cy="64" r="62"><stop stop-color="#8a3206"/><stop offset=".6" stop-color="#3a1303"/><stop offset="1" stop-color="#1a0802"/></radialGradient>',
        }
      ),
  },
};
