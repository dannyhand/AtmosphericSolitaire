// Blueprint: everything as a technical drawing. Two rockets around a gear on the
// back; a cap, a tiara and a crown with their sizes as the court.
import letters from './letters/drafted.js';
import { back, star, twoWay } from './kit.js';

/** A gear with `n` teeth around 0,0: a closed path. */
function gear(n, r, deep) {
  let d = '';
  for (let i = 0; i < n; i++)
    for (const [part, far] of [
      [0.04, r],
      [0.16, r + deep],
      [0.4, r + deep],
      [0.52, r],
    ]) {
      const a = ((i + part) / n) * Math.PI * 2;
      d += `${d ? 'L' : 'M'}${(Math.sin(a) * far).toFixed(1)} ${(-Math.cos(a) * far).toFixed(1)}`;
    }
  return `${d}Z`;
}
/** A line from x1 to x2 at y with an arrow at both ends, and what it measures (a rank from the lettering) in the middle. */
function size(x1, x2, y, text) {
  const wide = [...text].reduce((w, ch) => w + letters[ch][0], 0) * 0.42;
  const mid = (x1 + x2) / 2;
  let x = mid - wide / 2;
  const digits = [...text].map((ch) => {
    const digit = `<path transform="translate(${x.toFixed(1)} ${y + 4.6}) scale(.42)" d="${letters[ch][1]}" stroke="currentColor" stroke-width="1.5"/>`;
    x += letters[ch][0] * 0.42;
    return digit;
  });
  return (
    `<path class="k-line" style="stroke-width:1" d="M${x1} ${y}H${(mid - wide / 2 - 2).toFixed(1)}M${(mid + wide / 2 + 2).toFixed(1)} ${y}H${x2}M${x1 + 3} ${y - 2}L${x1} ${y}L${x1 + 3} ${y + 2}M${x2 - 3} ${y - 2}L${x2} ${y}L${x2 - 3} ${y + 2}M${x1} ${y - 4}V${y + 4}M${x2} ${y - 4}V${y + 4}"/>` +
    digits.join('')
  );
}

const PIPS = [
  'M0-15C3-9 7-4.5 11.5 0C7 4.5 3 9 0 15C-3 9-7 4.5-11.5 0C-7-4.5-3-9 0-15Z',
  'M0 14C-4 9.5-13.5 3.5-13.5-5C-13.5-10-10-13-6.7-13C-3.5-13-1.2-11 0-8.5C1.2-11 3.5-13 6.7-13C10-13 13.5-10 13.5-5C13.5 3.5 4 9.5 0 14Z',
  'M0-14.5C3.2-9 13-3.8 13 4C13 8.2 10 10.4 7.1 10.4C5 10.4 2.8 9.3 1.6 7.4C1.9 10.3 3 12.8 5 14H-5C-3 12.8-1.9 10.3-1.6 7.4C-2.8 9.3-5 10.4-7.1 10.4C-10 10.4-13 8.2-13 4C-13-3.8-3.2-9 0-14.5Z',
  'M0-14.3A6.3 6.3 0 0 1 4.3-3.5A6.3 6.3 0 1 1 1.8 6.2C2 9.7 3.2 12.7 5 14H-5C-3.2 12.7-2 9.7-1.8 6.2A6.3 6.3 0 1 1-4.3-3.5A6.3 6.3 0 0 1 0-14.3Z',
];
const DRAWN =
  'fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"';
const FINE = 'class="k-line" style="stroke-width:.8"';
const COURTS = {
  // a cap
  11: `<path ${FINE} stroke-dasharray="4 1.5 1 1.5" d="M42 44V92"/><circle ${FINE} opacity=".6" stroke-dasharray="1.5 1.5" cx="33" cy="77" r="17"/><path ${DRAWN} d="M48 64C52 53 62 46 74 45C73 56 64 64 53 68Z"/><path ${FINE} d="M51 66L71 48"/><path ${DRAWN} d="M17 84C11 75 18 63 34 62C51 61.5 65 68 66 78C66.5 82.5 63 84 57 83.7C45 83 30 82 17 84Z"/><path ${FINE} d="M17 79.5C30 77 46 78 65 79"/>`,
  // a tiara
  12: `<path ${FINE} stroke-dasharray="4 1.5 1 1.5" d="M44 42V92"/><path ${FINE} opacity=".6" stroke-dasharray="1.5 1.5" d="M20.5 92A23.5 23.5 0 0 1 67.5 92"/><path ${DRAWN} d="M14 86C20 72 31 67 44 67S68 72 74 86C65 79 55 76 44 76S23 79 14 86ZM44 43C49 52 55.5 57 55.5 68C48 66.5 40 66.5 32.5 68C32.5 57 39 52 44 43ZM24 55C29 60 31.5 64 31.7 68.5C28 69.5 25 71 22 73C20.5 67 21 61 24 55ZM64 55C59 60 56.5 64 56.3 68.5C60 69.5 63 71 66 73C67.5 67 67 61 64 55Z"/><circle ${DRAWN} cx="44" cy="60" r="3.3"/><circle ${DRAWN} cx="14.5" cy="71" r="2.6"/><circle ${DRAWN} cx="73.5" cy="71" r="2.6"/>`,
  // a crown
  13: `<path ${FINE} stroke-dasharray="4 1.5 1 1.5" d="M44 42V92"/><circle ${FINE} opacity=".6" stroke-dasharray="1.5 1.5" cx="44" cy="71" r="19"/><path ${DRAWN} d="M20 85L15.5 62.5L29.5 73.5L44 54L58.5 73.5L72.5 62.5L68 85C52 89.5 36 89.5 20 85Z"/><circle ${DRAWN} cx="15" cy="59.5" r="3.2"/><circle ${DRAWN} cx="73" cy="59.5" r="3.2"/><circle ${DRAWN} cx="44" cy="50" r="3.7"/><path ${FINE} d="M19 80C36 84.5 52 84.5 69 80"/>`,
};

export default {
  colours: {
    face: '#1a4186',
    red: '#ffa3a0',
    back: '#1c50a8',
    line: '#dce9ff',
    emblem: '#ffd84a',
    gold: '#ffd84a',
    edge: '#7f9fd6',
  },
  art: {
    letters: { ...letters, bold: 1.1 },
    // squared paper (in shares of the card, so it's the same on a card of any size)
    paper:
      'repeating-linear-gradient(rgb(255 255 255 / 0.1) 0 1px, transparent 0 6.25%), repeating-linear-gradient(90deg, rgb(255 255 255 / 0.1) 0 1px, transparent 0 9.09%)',
    // outlines, lightly shaded
    pip: (suit) =>
      `<path class="pip" fill-opacity=".3" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" d="${PIPS[suit]}"/>`,
    // the circle it was drawn in, with its middle marked
    ace: () =>
      '<g class="k-line" opacity=".75"><circle r="30" stroke-width="1" stroke-dasharray="5 2 1 2"/><path stroke-width="1" d="M0-35V-25M0 25V35M-35 0H-25M25 0H35M21.2-21.2L27-27M27-27H34"/><path stroke-width="1" d="M24.5-21.5L21.2-21.2L21.5-24.5"/></g>',
    // a cap, a tiara and a crown, as wide as their rank
    court: (rank, put) => `${COURTS[rank]}${size(16, 72, 94.5, String(rank))}${put(44, 110, 15.5)}`,
    // a drafted arrow
    recycle: () =>
      '<g class="k-line" stroke-width="3"><path style="stroke-width:3" d="M62.5 68A19 19 0 1 1 57 49.5M61.5 41.5V54H49"/><path opacity=".5" style="stroke-width:1" stroke-dasharray="5 2 1 2" d="M44 38V90M18 64H70"/></g>',
    // squared paper with two rockets and a gear
    back: (c) => {
      const LINE = 'fill="none" stroke="#eaf2ff" stroke-linecap="round" stroke-linejoin="round"';
      // lines both ways, this far apart, from the middle
      const grid = (step) =>
        `${Array.from({ length: 21 }, (_, i) => `M${44 + (i - 10) * step} 0V128`).join('')}${Array.from({ length: 33 }, (_, i) => `M0 ${64 + (i - 16) * step}H88`).join('')}`;
      return back(
        c,
        `<path d="${grid(4)}" stroke="#fff" stroke-opacity=".1" stroke-width=".5"/><path d="${grid(16)}" stroke="#fff" stroke-opacity=".2" stroke-width=".6"/>` +
          twoWay(
            `<g ${LINE}><path stroke-width="1.5" fill="#1c50a8" d="M44 13C51 19 53.5 27 53.5 34C53.5 38.5 52.5 41.5 51.5 44H36.5C35.5 41.5 34.5 38.5 34.5 34C34.5 27 37 19 44 13Z"/><path stroke-width="1.2" d="M37 25H51M34.8 31C30 34 28.5 39 28.5 46L36 42M53.2 31C58 34 59.5 39 59.5 46L52 42M39 44L40 47.5H48L49 44"/><circle cx="44" cy="32" r="3.7" stroke-width="1.2"/><circle cx="44" cy="32" r="2" stroke-width=".7"/>` +
              '<path stroke-width=".6" stroke-dasharray="3 1 .8 1" d="M44 9V49"/><path stroke-width=".6" d="M47 13H69M56 46H69M66.5 13V46M65.3 16L66.5 13L67.7 16M65.3 43L66.5 46L67.7 43M28.5 49V53M59.5 49V53"/>' +
              `<path stroke-width=".9" d="${star(5, 5.5, 2.3)}" transform="translate(18 24)"/><circle cx="18" cy="24" r="5.5" stroke-width=".5" stroke-dasharray="1.2 1.2"/>` +
              '<path stroke-width=".7" d="M11.5 11.5H25V16.5H11.5ZM17 11.5V16.5"/></g>'
          ) +
          `<g ${LINE}><path stroke-width="1.5" fill="#1c50a8" d="${gear(10, 9.3, 3.2)}" transform="translate(44 64) rotate(6)"/><circle cx="44" cy="64" r="4" stroke-width="1.2"/><circle cx="44" cy="64" r="7.3" stroke-width=".6" pathLength="32" stroke-dasharray="1.1 .9"/><path stroke-width=".6" stroke-dasharray="3 1 .8 1" d="M44 64H12M44 64H76M44 64V50M44 64V78"/><rect x="8.5" y="8.5" width="71" height="111" stroke-width="1.2"/></g>`
      );
    },
  },
};
