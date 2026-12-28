// Midnight: two sleeping moons around a star, above and below planets with their
// cities lit. The court is a shooting star, the moon and a ringed planet, and the
// moon's phases go around the aces.
import letters from './letters/vintage.js';
import { back, hat, star, twoWay } from './kit.js';

/** The lit part of the moon in one of its eight phases (0: new, 4: full), `r` big around x, y. */
function phase(i, x, y, r) {
  if (!i) return '';
  const at = `${x.toFixed(1)} ${(y - r).toFixed(1)}`;
  const down = `${x.toFixed(1)} ${(y + r).toFixed(1)}`;
  if (i === 4) return `M${at}A${r} ${r} 0 0 1 ${down}A${r} ${r} 0 0 1 ${at}Z`;
  const side = i < 4 ? 1 : 0; // (it grows from the right, and goes from there too)
  const half =
    i % 4 === 2 ? `L${at}` : `A${r * 0.55} ${r} 0 0 ${(i % 4 === 1) === i < 4 ? 1 - side : side} ${at}`;
  return `M${at}A${r} ${r} 0 0 ${side} ${down}${half}Z`;
}
// where the moon's phases are around an ace, each [which one, x, y]
const PHASES = Array.from({ length: 8 }, (_, i) => {
  const a = (i / 8) * Math.PI * 2;
  return [i, Math.sin(a) * 29.5, -Math.cos(a) * 29.5];
});

const SLEEPY =
  '<path d="M27.5 60.5Q30.5 63 33 60.5M29.5 69Q31.5 71 34 69.8" fill="none" stroke="#8a5a1c" stroke-width="1.1" stroke-linecap="round"/>';
const COURTS = {
  // a shooting star
  11: (put) =>
    '<g class="k-soft"><path d="M50 72L80 41L58 80Z"/><path d="M42 68L62 41L52 72Z"/><path d="M58 82L82 62L60 90Z"/></g>' +
    `<path d="${star(5, 23.5, 12.5, -10)}" transform="translate(39 89)" stroke="currentColor" stroke-width="7" stroke-linejoin="round"/>` +
    `<g class="k-cut"><circle cx="33" cy="84" r="2.5"/><circle cx="46" cy="83" r="2.5"/><path class="k-line" style="stroke-width:1.8" d="M36 89Q40 92 44 88.5"/>${put(40.5, 98.5, 12)}</g>${hat(11, 35, 67.5, 0.75, -10)}`,
  // the moon
  12: (put) =>
    '<path d="M59 45C38 45 18 59 18 82S37 118 60 116C67 115.5 70 113 70 113C61 114 53 109 52 103.5C51.5 101 54 100 53 97.5C52.5 96 51 96 51.5 94.5C52 93 54 93 53.5 91C53 88.5 57.5 88.5 59 86.5C60 85 57 82.5 54.5 79C52 75 51.5 67 52.5 61C53.5 54 56 48 59 45Z"/>' +
    '<g class="k-cut"><path class="k-line" d="M37 77Q42 82 47.5 78M37.5 77.5L34.5 79M40 80L38 82.8M43.5 80.8L43 84"/><circle class="k-soft" cx="38" cy="93" r="4"/><path class="k-line k-soft" style="stroke-width:1.5" d="M30 104Q34 109 40 111M25 90Q25 96 27 100"/></g>' +
    `<path class="k-line k-soft" style="stroke-width:1.2" d="M60 47L68 62"/>${put(68.5, 71, 17)}${hat(12, 30, 60.5, 0.82, -40)}`,
  // a planet with a ring
  13: (put) =>
    `<path class="k-soft" d="${star(4, 5, 1.3)}" transform="translate(17 55)"/><path class="k-soft" d="${star(4, 4, 1)}" transform="translate(73.5 56)"/><path class="k-soft" d="${star(4, 3, 0.8)}" transform="translate(18 111)"/>` +
    '<g transform="rotate(-14 44 85)"><ellipse class="k-line k-soft" style="stroke-width:5" cx="44" cy="88" rx="35" ry="9.5"/></g><circle class="k-edge" cx="44" cy="85" r="23"/>' +
    '<g class="k-cut"><path class="k-line" d="M32.5 78Q36 81 39.5 78M48.5 78Q52 81 55.5 78"/><path class="k-line" style="stroke-width:1.7" d="M40.5 84Q44 87 47.5 84"/></g>' +
    '<g transform="rotate(-14 44 85)"><path d="M9 88A35 9.5 0 0 0 79 88" class="k-cut k-line" style="stroke-width:9.5;stroke-linecap:butt"/><path d="M9 88A35 9.5 0 0 0 79 88" class="k-line" style="stroke-width:5"/></g>' +
    `${put(69.5, 109, 14)}${hat(13, 44, 65, 1)}`,
};

export default {
  colours: {
    face: '#1a2338',
    red: '#ff6b7a',
    back: '#1c2c60',
    line: '#7fa6f5',
    emblem: '#ffd27a',
    gold: '#ffd27a',
    edge: '#56607c',
  },
  art: {
    letters,
    // the moon's phases, from new at the top to full at the bottom
    ace: () =>
      `<g opacity=".6"><path class="k-line" style="stroke-width:1" d="${PHASES.map(([, x, y]) => `M${(x - 4.2).toFixed(1)} ${y.toFixed(1)}a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0-8.4 0`).join('')}"/><path d="${PHASES.map(([i, x, y]) => phase(i, x, y, 4.2)).join('')}"/></g>`,
    // a shooting star, the moon and a planet with a ring
    court: (rank, put) => COURTS[rank](put),
    // two sleeping moons among the stars, over two planets with their lights on
    back: (c) =>
      back(
        c,
        // (the lower half; the upper one is its twin)
        twoWay(
          '<g fill="none"><circle cx="44" cy="190" r="80" fill="#0a1230"/><circle cx="44" cy="190" r="83" stroke="#4d8dff" stroke-width="7" opacity=".18"/><circle cx="44" cy="190" r="81.5" stroke="#5f9dff" stroke-width="3.5" opacity=".4"/><circle cx="44" cy="190" r="80.2" stroke="#d5e7ff" stroke-width="1"/></g>' +
            '<path d="M30 114h.1M33 116.5h.1M36 113.5h.1M41 115h.1M45 113h.1M47 116h.1M52 114h.1M57 117h.1M27 118h.1M62 119h.1M39 118.5h.1" stroke="#ffd27a" stroke-width="1.1" stroke-linecap="round"/>' +
            '<path d="M14 80L22 91L17 101M22 91L33 94M58 98L68 91L75 97M68 91L72 80" fill="none" stroke="#a9c4ff" stroke-opacity=".55" stroke-width=".6"/>' +
            `<g fill="#eaf1ff"><path d="${star(4, 3.6, 0.9)}" transform="translate(22 91)"/><path d="${star(4, 4, 1)}" transform="translate(68 91)"/><path d="${star(4, 2.6, 0.7)}" transform="translate(47 97)"/></g><path d="M14 80h.1M17 101h.1M33 94h.1M58 98h.1M75 97h.1M72 80h.1M12 92h.1M28 82h.1M62 83h.1M40 91h.1M77 87h.1M51 90h.1M26 103h.1M66 103h.1" stroke="#eaf1ff" stroke-width="1.5" stroke-linecap="round"/>` +
            `<path d="M44 46A18 18 0 0 0 44 82A23 23 0 0 1 44 46Z" fill="url(#gold)"/>${SLEEPY}`
        ) +
          `<path d="${star(4, 9, 2.2)}" transform="translate(44 64)" fill="#fff4d6"/><path d="${star(4, 5, 1.6, 45)}" transform="translate(44 64)" fill="#ffd27a"/>` +
          '<circle cx="44" cy="64" r="22.5" fill="none" stroke="#ffd27a" stroke-width=".7"/><circle cx="44" cy="64" r="25" fill="none" stroke="#ffd27a" stroke-opacity=".6" stroke-width="1" stroke-dasharray=".1 3.827" stroke-linecap="round"/>' +
          '<rect x="8" y="8" width="72" height="112" rx="3" fill="none" stroke="#ffd27a" stroke-opacity=".75" stroke-width=".8"/>',
        {
          field: 'url(#night)',
          defs: '<radialGradient id="night" gradientUnits="userSpaceOnUse" cx="44" cy="64" r="68"><stop stop-color="#2f57b0"/><stop offset=".45" stop-color="#1f3478"/><stop offset="1" stop-color="#101a40"/></radialGradient><linearGradient id="gold" x2="0" y2="1"><stop stop-color="#ffe9b4"/><stop offset="1" stop-color="#f5bb55"/></linearGradient>',
        }
      ),
  },
};
