// Forest: a stag by a pool, and its reflection. The court is a squirrel, a doe
// and a stag, and pine needles go around the aces.
import letters from './letters/wood.js';
import { back, hat, twoWay } from './kit.js';

/** A pine as a path, `h` high and `w` wide, standing at x on `base`. */
function pine(x, base, h, w) {
  const tiers = 5;
  let left = '';
  let right = '';
  for (let i = 1; i <= tiers; i++) {
    const y = base - h + (h * i * 0.94) / tiers;
    const half = (w / 2) * (0.25 + (0.75 * i) / tiers);
    left = `L${(x - half * 0.45).toFixed(1)} ${(y - h * 0.035).toFixed(1)}L${(x - half).toFixed(1)} ${y.toFixed(1)}${left}`;
    right += `L${(x + half).toFixed(1)} ${y.toFixed(1)}L${(x + half * 0.45).toFixed(1)} ${(y - h * 0.035).toFixed(1)}`;
  }
  return `M${x} ${(base - h).toFixed(1)}${right}L${x + w * 0.05} ${base}H${x - w * 0.05}${left}Z`;
}
/** Several of them: [x, base, height, width]. */
const pines = (list) => list.map((p) => pine(...p)).join('');

const STAG =
  '<g transform="translate(33 38.5)"><path d="M6.5 12C9 10.5 16 10.3 19 11C21.3 11.6 21.7 14 20.7 16C18 17.3 10 17.5 7.5 16.5C6 15.5 5.5 13.5 6.5 12ZM5.8 14.5L3.3 6.8L6.7 5.2L10.8 11.2ZM7 5C6 3.8 4.5 3.7 3.5 4.4L.4 6.7C.1 7.5 .9 8.1 1.8 7.9L5.5 7.6ZM6.5 4.8L9.3 3.4L7.7 6ZM20 11.5L22.3 13.5L20.5 14.5Z"/>' +
  '<path fill="none" stroke="#0c2219" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" d="M8 15.5L7.5 25.5M10.5 16L11 25.5M17.5 16L16.9 20.5L17.7 25.5M19.7 15L20.6 20L20 25.5"/><path fill="none" stroke="#0c2219" stroke-width=".95" stroke-linecap="round" d="M5.5 4.2C5 1 2.5-.5 2-3.8M4.8 1.3C3 1.3 1.5 .8 .2-.8M6 4.2C7.5 1.5 9.5 .3 9.5-3.2M7.6 1.3C9.5 1.3 11 .8 12.3-1M3-1.8L4.6-4.2M8.9-1.5L7.5-4.4"/></g>';

const NEEDLES = Array.from({ length: 40 }, (_, i) => {
  // a point this far from the middle
  const at = (deg, far) =>
    `${(Math.sin((deg * Math.PI) / 180) * far).toFixed(1)} ${(-Math.cos((deg * Math.PI) / 180) * far).toFixed(1)}`;
  return `M${at(i * 9, 28.5)}L${at(i * 9 + 8, 34)}M${at(i * 9 + 4, 28.5)}L${at(i * 9 + 12, 23.5)}`;
}).join('');

// the head that the doe and the stag share, and their shoulders
const DEER =
  '<path d="M19 120C20 107 31 101 44 101S68 107 69 120Z"/><path class="k-edge" d="M44 58C54 58 60 64.5 59.5 74C59 83 54.5 89 53 96C52 101.5 49 104.5 44 104.5S36 101.5 35 96C33.5 89 29 83 28.5 74C28 64.5 34 58 44 58Z"/>' +
  '<g class="k-cut"><ellipse cx="35" cy="78" rx="2.9" ry="3.5"/><ellipse cx="53" cy="78" rx="2.9" ry="3.5"/><path d="M39.5 94.5H48.5C48 98 46 99.5 44 100C42 99.5 40 98 39.5 94.5Z"/></g><circle cx="35.7" cy="77" r="1.3"/><circle cx="52.3" cy="77" r="1.3"/>';
const EAR =
  '<path d="M31 70C22 60 11 60 7 64C10 75 21 79 31 76.5Z"/><path class="k-cut k-soft" d="M26 70.5C20 65 14.5 64.5 12 66C15 72 21 74.5 26.5 73.5Z"/>';
const COURTS = {
  // a squirrel with an acorn
  11: (put) =>
    '<path d="M52 114C70 116 81 103 78 88C75.5 76 65 72 65.5 62C66 55 73.5 54.5 74 60C74.3 63.5 70.5 64.5 69 62.5C68.5 69 78 71 82 63C86.5 53 77 43.5 67 45C55 47 50.5 59 54.5 70C57 78 58 80 57 88Z"/>' +
    '<path class="k-edge" d="M37 75C52 73 62 85 61 99C60 110 54 115.5 45 115.5H27C22.5 115.5 22.5 110 27 109.5C30 109 32 108 32.5 105C27 97 28 83 37 75Z"/>' +
    '<path d="M41 60L46.5 47L50.5 62Z"/><path class="k-edge" d="M17.5 73C18.5 64 27 57.5 36 58C46 58.5 51.5 65 50.5 73C49.5 81 41 84 34 83C27.5 82.5 16.5 81 17.5 73Z"/>' +
    '<g class="k-gold"><path class="k-edge" d="M14.5 90H26.5C27 97 24 102 20.5 104C17 102 14 97 14.5 90Z"/><path class="k-edge" d="M12 92C12 86.5 16 84 20.5 84S29 86.5 29 92C23 90.5 18 90.5 12 92Z"/><path class="k-line" style="stroke-width:1.8" d="M20.5 84L21.5 80.5"/></g><path class="k-line k-edge" style="stroke-width:7.5" d="M37 92L26.5 93.5"/><path class="k-line" style="stroke-width:4.6" d="M39 92L26.5 93.5"/>' +
    `<g class="k-cut"><circle cx="30" cy="69.5" r="2.6"/>${put(47.5, 102, 15)}</g><circle cx="29.5" cy="69" r="1.1"/><circle class="k-cut" cx="19" cy="74" r="1.3"/>${hat(11, 36, 60.5, 0.88, -10)}`,
  // a doe
  12: (put) =>
    `${EAR}<g transform="matrix(-1 0 0 1 88 0)">${EAR}</g>${DEER}` +
    '<g class="k-cut"><path class="k-soft" d="M39 67h.1M49 67h.1M44 71.5h.1" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path class="k-line" style="stroke-width:1.3" d="M31.5 76L29.8 74.5M56.5 76L58.2 74.5"/>' +
    `${put(44, 112.5, 12)}</g>${hat(12, 44, 60.5, 0.85)}`,
  // a stag
  13: (put) => {
    const antler =
      '<path class="k-line" style="stroke-width:3.4" d="M35 62C31 53 19 56 14.5 41M26 55.3C21 57 14 56.5 9.5 51.5M19.5 51C21.5 47 21 44 24 40.5"/>';
    return (
      `${antler}<g transform="matrix(-1 0 0 1 88 0)">${antler}</g><g transform="translate(6.5 15) scale(.8)">${EAR}</g><g transform="matrix(-.8 0 0 .8 81.5 15)">${EAR}</g>${DEER}` +
      `<g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.6" d="M44 70V84"/>${put(44, 112.5, 12)}</g>${hat(13, 44, 61, 0.82)}`
    );
  },
};

export default {
  colours: {
    face: '#1b2d24',
    red: '#ff7668',
    back: '#205e42',
    line: '#8fd3ae',
    emblem: '#ffcf5c',
    gold: '#ffcf5c',
    edge: '#587065',
  },
  art: {
    letters,
    // a wreath of pine needles
    ace: () => `<path class="k-line" style="stroke-width:1.4" opacity=".55" d="${NEEDLES}"/>`,
    // a squirrel, a doe and a stag
    court: (rank, put) => COURTS[rank](put),
    // the pool: the upper half, and the same upside down as its reflection
    back: (c) =>
      back(
        c,
        // (the upper half; the lower one is its reflection)
        twoWay(
          '<circle cx="44" cy="25" r="17" fill="#eafadf" opacity=".16"/><circle cx="44" cy="25" r="10" fill="#f0fbe4" opacity=".9"/>' +
            `<path d="${pines([
              [13, 62, 30, 11],
              [23, 62, 24, 10],
              [33, 62, 18, 8],
              [56, 62, 19, 8],
              [65, 62, 26, 10],
              [75, 62, 31, 11],
            ])}" fill="#7fbf9d"/>` +
            `<path d="${pines([
              [9, 64, 40, 14],
              [19, 64, 30, 12],
              [70, 64, 32, 12],
              [80, 64, 41, 14],
            ])}" fill="#3f8465"/>` +
            `<path d="${pines([
              [3, 64, 54, 17],
              [13, 64, 27, 11],
              [76, 64, 28, 11],
              [86, 64, 54, 17],
            ])}" fill="#12382a"/>` +
            `<path d="M20 64C28 61.5 36 60.8 44 60.8S60 61.5 68 64Z" fill="#1a4a37"/><g fill="#0c2219" transform="translate(0 -2.5)">${STAG}</g>`
        ) +
          '<path d="M5 64H83" stroke="#eafbee" stroke-width="1.1" opacity=".85"/><rect x="8" y="8" width="72" height="112" rx="3" fill="none" stroke="#dff5e4" stroke-opacity=".45" stroke-width=".9"/>',
        {
          field: 'url(#mist)',
          defs: '<linearGradient id="mist" x2="0" y2="1"><stop stop-color="#164635"/><stop offset=".25" stop-color="#4d9576"/><stop offset=".5" stop-color="#b9e3c6"/><stop offset=".75" stop-color="#4d9576"/><stop offset="1" stop-color="#164635"/></linearGradient>',
        }
      ),
  },
};
