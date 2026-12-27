// Reef: two clownfish going round each other between the corals. The court is a
// clownfish, a seahorse and a turtle, and bubbles go around the aces.
import letters from './letters/splash.js';
import { SOFT, back, hat, shape, twoWay } from './kit.js';

/** A circle as a path, so many can be one drawing. */
const round = (x, y, r) =>
  `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const BUBBLES = [4.2, 2.2, 3.2, 1.6, 4.6, 2.6, 1.7, 3.6, 2.1, 4.3, 1.6, 3, 2.3, 3.9, 1.8, 2.8]
  .map((r, i) => {
    const a = (i / 16) * Math.PI * 2;
    const far = i % 3 === 1 ? 31.5 : 28.5;
    return round(Math.sin(a) * far, -Math.cos(a) * far, r);
  })
  .join('');

// a clownfish for the back, swimming to the right around 0,0
const CLOWNFISH =
  '<g stroke="#2b1b3f" stroke-width=".9" stroke-linejoin="round"><path d="M-10 0C-14-7-20-9-20.5-5.5C-21-2.5-18.5-1.5-18.5 0S-21 2.5-20.5 5.5C-20 9-14 7-10 0Z" fill="#ff9a45"/><path d="M7-7.5C3-14-6-13-9-5.5ZM2 8C0 13-6 13-8 6Z" fill="#f47a2c"/>' +
  '<path d="M16.5 0C12-9 0-11-9-5C-11-3.5-12-1.5-12 0S-11 3.5-9 5C0 11 12 9 16.5 0Z" fill="#ff8b3a"/><path d="M8.5-7C5.5-3 5.5 3 8.5 7L4.5 8.3C1.5 3.5 1.5-3.5 4.5-8.3ZM-2.5-8.5C-4.5-3-4.5 3-2.5 8.5L-6 6.9C-8 2.5-8-2.5-6-6.9Z" fill="#fff"/><path d="M1 1C-2 1-3.5 4-1.5 6C1 6 3.5 3.5 1 1Z" fill="#f47a2c"/></g><circle cx="11.8" cy="-2.4" r="1.7" fill="#2b1b3f"/><circle cx="12.3" cy="-3" r=".6" fill="#fff"/>';

const COURTS = {
  // a clownfish
  11: (put) =>
    '<path d="M24 86C16 73 7 69 6 76C5.5 81 10 83 10 86S5.5 91 6 96C7 103 16 99 24 86Z"/><path class="k-soft" d="M58 71C50 59 33 60 27 74ZM50 102C46 112 34 112 30 98Z"/>' +
    '<path d="M77 86C68 69 46 65 29 76C25 79 23 82 23 86S25 93 29 96C46 107 68 103 77 86Z"/>' +
    '<g class="k-cut"><path d="M64.5 73.5C60 81 60 91 64.5 98.5L58.5 100.8C53 92 53 80 58.5 71.2ZM34 74C30.5 81.5 30.5 90.5 34 98L29 95.5C26 89 26 83 29 76.5Z"/>' +
    `<circle cx="69" cy="82" r="2.7"/>${put(44.5, 86, 17)}</g><circle cx="69.6" cy="81.5" r="1.2"/><path class="k-line" style="stroke-width:1.4" d="${round(15, 63, 3)}${round(20.5, 53.5, 2)}${round(14.5, 46, 1.4)}"/>` +
    hat(11, 58, 73, 0.85, 14),
  // a seahorse
  12: (put) =>
    '<path class="k-soft" d="M58 72C68 70 72 82 59 90Z"/><path d="M48 55C59 58 64 70 62 81C60 91 51 97 50 104C49.5 108.5 53 110.5 55.5 109C57.5 107.5 56.5 105 54.8 105.3C54.5 103 57.5 101.5 60 103.5C63.5 106.5 62 114 55.5 115.5C47 117.5 40.5 111.5 41.5 102.5C42.5 95 46 93 44 89.5C41 85.5 34 84.5 33.5 78.5C33 73.5 37.5 71.5 38 70L25.5 71.5C22.5 71.5 22 66.5 25 66L35.5 62C37 56.5 42 53.5 48 55Z"/>' +
    `<g class="k-cut"><circle cx="42" cy="62" r="2.4"/><path class="k-line k-soft" style="stroke-width:1.5" d="M36 77.5L40 76M37.5 82.5L41 81M45 97.5L50 98.5M43.5 103L48 103"/>${put(50.5, 78, 15)}</g><circle cx="41.6" cy="62" r="1.1"/>` +
    hat(12, 46.5, 57, 0.72, 10),
  // a turtle
  13: (put) =>
    '<path class="k-soft" d="M70 91C73 99 77 103 81 103C82 97 80 90 74 86ZM40 95C44 104 49 109 55 110C56 103 53 97 49 93Z"/><path d="M34 91C31 103 23 112 13 113.5C13 104 19 95 26 89Z"/>' +
    '<path d="M31 88C22 88 17 83 15 79C8 78 7 71 10 67C14 62 22 62 26 67C29 71 28 75 33 80Z"/>' +
    '<path class="k-edge" d="M23 90C22 73 35 64 50 64S77 73 77 90C63 97 38 97 23 90Z"/>' +
    `<g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.7" d="M27 86C41 91 60 91 73 86M37 69L34 87.5M63 69L66 87.5M34 78L27 77M66 78L73 77"/><circle cx="15.5" cy="70" r="2.1"/><path class="k-line" style="stroke-width:1.3" d="M10.5 75Q13 76.5 15.5 75.5"/>${put(50, 78.5, 17)}</g>` +
    hat(13, 18.5, 65.5, 0.66, -6),
};

export default {
  colours: {
    face: '#26346c',
    red: '#ff9180',
    back: '#26448f',
    line: '#7fb2ee',
    emblem: '#ffd95e',
    gold: '#ffd65a',
    edge: '#6473b0',
  },
  art: {
    letters,
    // soft ones
    pip: (suit) => shape(SOFT, suit),
    // bubbles
    ace: () => `<path class="k-line" style="stroke-width:1.5" opacity=".6" d="${BUBBLES}"/>`,
    // a clownfish, a seahorse and a turtle
    court: (rank, put) => COURTS[rank](put),
    // two clownfish between the corals
    back: (c) =>
      back(
        c,
        // (the lower half; the upper one is its twin)
        twoWay(
          '<path d="M5 115C20 109 34 113 46 116S72 112 83 114V123H5Z" fill="#7d6cc2"/>' +
            '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M18 118V97M18 109L10 101V93M18 104L26 96V88M18 98L15 90V84M26 97L31 92M10 98L7 94" stroke="#ff8a73" stroke-width="3.8"/><path d="M18 118V97M18 109L10 101V93M18 104L26 96V88M18 98L15 90V84" stroke="#ffb39f" stroke-width="1"/>' +
            '<path d="M71 118V95M71 108L79 99V92M71 104L63 96V89M71 97L73 88V83M63 97L58 92" stroke="#ef6aa9" stroke-width="3.6"/><path d="M71 118V95M71 108L79 99V92M71 104L63 96V89M71 97L73 88V83" stroke="#ffa7cf" stroke-width="1"/>' +
            '<path d="M37 118C33 112 40 107 36 101S39 94 37 90M54 118C58 113 52 108 55.5 103S53 97 54.5 94" stroke="#36c3ae" stroke-width="2.2"/></g>' +
            '<g fill="#ffcf54"><rect x="42" y="101" width="5" height="18" rx="2.5"/><rect x="47.5" y="106" width="4.6" height="13" rx="2.3"/></g><g fill="#a8671e"><ellipse cx="44.5" cy="103" rx="1.5" ry="1"/><ellipse cx="49.8" cy="107.8" rx="1.4" ry=".9"/></g>' +
            '<path d="M22 119A7 6 0 0 1 36 119Z" fill="#ffa157"/><path d="M25.5 118C26 115 28 114 29 114.5M33 118C32 115.5 30.5 115.5 30 117" stroke="#c9682f" stroke-width=".9" fill="none"/>' +
            `<path d="${round(24, 80, 1.6)}${round(20, 73, 1.1)}${round(65, 80, 1.3)}${round(69, 71, 2)}${round(73, 76, 1)}" fill="none" stroke="#cfe6ff" stroke-width=".8"/>` +
            `<g transform="translate(43 77) rotate(-7)">${CLOWNFISH}</g>`
        ) +
          '<rect x="7.5" y="7.5" width="73" height="113" rx="3" fill="none" stroke="#bfe0ff" stroke-opacity=".55" stroke-width=".9"/>',
        {
          field: 'url(#sea)',
          defs: '<linearGradient id="sea" x2="0" y2="1"><stop stop-color="#23307c"/><stop offset=".5" stop-color="#3d74cf"/><stop offset="1" stop-color="#23307c"/></linearGradient>',
        }
      ),
  },
};
