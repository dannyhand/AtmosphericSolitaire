// Plumage: a coat of golden feathers. The court is a toucan, an ostrich and a golden eagle,
// the suits are feathers themselves, and more of them lie around the aces.
import letters from './letters/feathered.js';
import {
  SOFT,
  around,
  back,
  both,
  hat,
  outline,
  ribbon,
  round,
  shape,
  stamp,
  twoWay,
  within,
} from './kit.js';

// ---------------- the suits and the aces ----------------
// the barbs of a feather: lines that go up and outward from the quill in the middle
const BARBS = Array.from({ length: 15 }, (_, i) => -13 + i * 3).flatMap((y) =>
  [1, -1].map((side) =>
    Array.from({ length: 36 }, (_, k) => [side * (1.7 + k * 0.5), y - (k * 0.5) ** 0.9 * 0.9])
  )
);
const SUITS = SOFT.map(
  (d) =>
    `<path class="pip" d="${d}"/><g class="k-cut k-line"><path opacity=".3" style="stroke-width:.9" d="${within(outline(d), BARBS)}"/><path opacity=".75" style="stroke-width:1.2" d="${within(outline(d), [Array.from({ length: 50 }, (_, k) => [0, -10.5 + k * 0.5])])}"/></g>`
);
// a feather that points up, 1 wide and 3.4 long, and its quill
const FEATHER = 'M0 1.2C-.4 .9-.55 .3-.5-.4C-.45-1.3-.2-1.9 0-2.2C.2-1.9 .45-1.3 .5-.4C.55 .3 .4 .9 0 1.2Z';

// ---------------- the court ----------------
const COURTS = {
  // a toucan
  11: (put) =>
    '<path class="k-line" style="stroke-width:3.2" d="M8 113.5H80"/><path class="k-soft" d="M72 113C74 107 80 105.5 84.5 107.5C83 112 78 114.5 72 113Z"/><path class="k-edge" d="M27 107L18 119.5H28L35 111Z"/><path class="k-edge" d="M24 77C24 61.5 34 54 43.5 54C54 54 60 62 59.5 72C59.5 80 62 84 62 92C62 104 54 111 43 111C30 111 22 103 21.5 91C21.3 86 24 82.5 24 77Z"/>' +
    `<g class="k-cut"><path d="M44 63C52 61.5 58 65 59 72C59.5 80 57.5 87 52 90.5C46 93.5 38 90 36.5 81C35.5 73 38 64.5 44 63Z" opacity=".85"/><path class="k-line k-soft" style="stroke-width:1.5" d="M25.5 86C24.5 96 28 104 35 107.5M31 87C30.5 95 33 101 38.5 104"/></g>` +
    `<path class="k-edge" d="M53 66.5C61 60 74 61 80.5 69.5C85 76 85 84 81.5 89.5C80 83 75 79.5 67.5 79C61 79 55.5 79.5 53.5 78C51 75.5 51 69 53 66.5Z"/><path class="k-cut" d="M81.3 70.5C85 76.5 85 84 81.5 89.5C80.5 85 78 82 74.5 80.3C78.5 78.5 81 75 81.3 70.5Z" opacity=".8"/><path class="k-cut k-line" style="stroke-width:1.3" d="M53 73.5C62 71.5 72 72.5 79.5 79.5"/><circle class="k-edge" cx="46" cy="70.5" r="5.5"/><circle class="k-cut" cx="47" cy="70.5" r="3"/><circle cx="48" cy="69.5" r="1.1"/>` +
    `<g class="k-gold"><path class="k-edge" fill="currentColor" style="stroke-width:1.3" d="M36 110C36 108.3 38 108.3 38.5 109.5C39 108.3 41 108.3 41.5 109.5C42 108.3 44 108.3 44 110V115.5H36ZM48 110C48 108.3 50 108.3 50.5 109.5C51 108.3 53 108.3 53.5 109.5C54 108.3 56 108.3 56 110V115.5H48Z"/></g><g class="k-cut">${put(45, 99.5, 12)}</g>${hat(11, 40.5, 59.5, 0.9, -4)}`,
  // an ostrich
  12: (put) =>
    `<path class="k-line" style="stroke-width:3" d="M38.5 107L37 118.5H30.5M50.5 107L52 118.5H58.5"/><path class="k-edge" d="M14 102C6 100.5 3 95 7.5 92.5C3.5 87.5 9 83 15 85C18 80.5 26 81 28.5 85C36 82 53 82 59.5 85C62 81 70 80.5 73 85C79 83 84.5 87.5 80.5 92.5C85 95 82 100.5 74 102C70 108 58 110.5 44 110.5S18 108 14 102Z"/><g class="k-cut k-line"><path class="k-soft" style="stroke-width:1.5" d="M12 95.5C15 98 20 98 23 95.5M12 89.5C14.5 92.5 20 92.5 23 89.5M76 95.5C73 98 68 98 65 95.5M76 89.5C73.5 92.5 68 92.5 65 89.5M20.5 103.5C24 105.5 28.5 105 31 102.5M67.5 103.5C64 105.5 59.5 105 57 102.5"/></g>` +
    `<path class="k-edge" d="${ribbon([
      [44.5, 88, 4],
      [47.5, 80, 3.3],
      [45.5, 71, 3],
      [43, 60, 3.3],
    ])}"/><path class="k-edge" d="M34.5 86.5C33.5 82.5 37.5 80.5 40 82.5C41.5 79.8 47 79.8 48.5 82.5C51 80.5 55 82.5 54 86.5C53.5 90 50 90.5 48.5 89C47 91.5 41.5 91.5 40 89C38.5 90.5 35 90 34.5 86.5Z"/>` +
    `<path class="k-edge" d="M43 45.5C50.5 45.5 55 50 55 55.5C55 61.5 50 65 43 65S31 61.5 31 55.5C31 50 35.5 45.5 43 45.5Z"/><g class="k-cut"><circle cx="37" cy="54.5" r="4.2"/><circle cx="49" cy="54.5" r="4.2"/><path class="k-line" style="stroke-width:1.3" d="M33 52.5L30.5 51M34.8 50.5L33 48.5M53 52.5L55.5 51M51.2 50.5L53 48.5"/></g><circle cx="37.9" cy="55.2" r="2"/><circle cx="49.9" cy="55.2" r="2"/>` +
    `<g class="k-gold"><path class="k-edge" fill="currentColor" style="stroke-width:1.3" d="M43 57C47.5 57 51 59 51 61.2C51 64 46.5 65.8 43 65.8S35 64 35 61.2C35 59 38.5 57 43 57Z"/></g><path class="k-cut k-line" style="stroke-width:1.1" d="M36.3 61.5Q43 64 49.7 61.5"/><g class="k-cut">${put(44, 100, 13)}</g>${hat(12, 43, 49, 0.58)}`,
  // a golden eagle
  13: (put) =>
    `${both('<path class="k-edge" d="M31 78C21 71 12 70 3 73.5C5.5 77 7 78.5 9.5 79.5C6.5 81 5.5 82 4.5 84C7.5 86 10 86.5 12.5 86.5C10.5 88.5 10 90 10 92C13 93.5 15.5 93.5 18 93C16.5 95.5 16.5 97 17 99C20.5 99.5 23.5 98.5 25.5 97C25 99.5 25.5 101.5 27 103C32 100 35 95 35.5 88Z"/><path class="k-cut k-line k-soft" style="stroke-width:1.3" d="M11 79.5C17 78 22 79 27 82.5M14 86.5C19 84.5 23.5 85 28 88M19.5 93C23 90.5 26 90.5 29.5 92.5"/>')}<path class="k-edge" d="M35 108L30 119.5H38L44 113L50 119.5H58L53 108Z"/><path class="k-edge" d="M44 74C55 74 60 84 59.5 95C59 105 52.5 112.5 44 112.5S29 105 28.5 95C28 84 33 74 44 74Z"/>` +
    '<path class="k-edge" d="M44 53C55 53 62 60 62 70C62 74.5 63.5 77 65.5 79.5C61.5 80.5 59.5 82 58.5 85C55 84 52.5 85.5 50.5 88.5C48.5 86.5 46.5 86.5 44 89C41.5 86.5 39.5 86.5 37.5 88.5C35.5 85.5 33 84 29.5 85C28.5 82 26.5 80.5 22.5 79.5C24.5 77 26 74.5 26 70C26 60 33 53 44 53Z"/>' +
    `<g class="k-cut"><circle cx="35.5" cy="69.5" r="4"/><circle cx="52.5" cy="69.5" r="4"/><path d="M27.5 61.5C33 61 38.5 63.5 42 67.5L40.5 69.5C36.5 66 32 64.5 27 65ZM60.5 61.5C55 61 49.5 63.5 46 67.5L47.5 69.5C51.5 66 56 64.5 61 65Z"/>${put(44, 100, 14)}</g><circle cx="36.5" cy="70.3" r="1.9"/><circle cx="51.5" cy="70.3" r="1.9"/>` +
    `<g class="k-gold"><path class="k-edge" fill="currentColor" style="stroke-width:1.4" d="M44 67.5C49 67.5 51 71 50.5 74C50 76.5 48 77 46.8 78.5C46 80 45.5 82 44 84C42.5 82 42 80 41.2 78.5C40 77 38 76.5 37.5 74C37 71 39 67.5 44 67.5Z"/><path class="k-edge" fill="currentColor" style="stroke-width:1.3" d="M35 111C35 109.5 37 109.5 37.5 110.7C38 109.5 40 109.5 40.5 110.7C41 109.5 43 109.5 43 111V116H35ZM45 111C45 109.5 47 109.5 47.5 110.7C48 109.5 50 109.5 50.5 110.7C51 109.5 53 109.5 53 111V116H45Z"/></g><path class="k-cut k-line" style="stroke-width:1.1" d="M39.5 74.5Q44 77.5 48.5 74.5"/>${hat(13, 44, 58, 0.92)}`,
};

// ---------------- the back ----------------
const GOLDS = ['#ffc838', '#f2ab22', '#ffd767', '#e2921a'];
/** A feather that hangs down from 0,0, in these colours. */
const barbed = (fill, dark) =>
  `<path d="M-7.3-4V9C-7.3 16-3.5 19.5 0 20.5C3.5 19.5 7.3 16 7.3 9V-4Z" fill="${fill}" stroke="${dark}" stroke-width="1"/><path d="M0-4V17M0 3L-6 .5M0 3L6 .5M0 7L-6 4.5M0 7L6 4.5M0 11L-5.7 8.5M0 11L5.7 8.5M0 14.8L-4.7 12.7M0 14.8L4.7 12.7" stroke="${dark}" stroke-width=".8" stroke-linecap="round" fill="none" opacity=".75"/>`;
/** One of the coat's, from x, y. */
const plume = (x, y, i) => `<g transform="translate(${x} ${y})">${barbed(GOLDS[i % 4], '#6b4008')}</g>`;
// rows of feathers, the lower ones first, as those above lie over them
const COAT = [4, 3, 2, 1, 0]
  .map((row) =>
    Array.from({ length: 7 + (row % 2) }, (_, i) =>
      plume((row % 2 ? 0 : 5.2) + i * 12.94 - (row % 2 ? 1.3 : 0), row * 10 - 1, (i * 3 + row * 2) % 7)
    ).join('')
  )
  .join('');

export default {
  colours: {
    face: '#2c1d08',
    ink: '#fff6dc',
    red: '#ff9068',
    back: '#7a4c0b',
    line: '#ffc928',
    emblem: '#ff8a1c',
    gold: '#ffc928',
    edge: '#c89232',
  },
  art: {
    letters,
    // feathers
    pip: (suit, place) => (place === 'court' ? shape(SOFT, suit) : SUITS[suit]),
    // a ring of them
    ace: () =>
      `<g class="k-soft">${around(10, `<path d="${stamp(FEATHER, 0, -31, 62, 4.6)}"/><path class="k-line" style="stroke-width:1.1" d="${stamp('M0 1L0 1.9', 0, -31, 62, 4.6)}"/>`)}</g><g class="k-cut k-line" style="stroke-width:.8">${around(10, `<path d="${stamp('M0 1L0-1.6M0 .1L-.7-.4M0 .7L.7 .2M0-.5L.7-1', 0, -31, 62, 4.6)}"/>`)}</g>`,
    // a toucan, an ostrich and an eagle
    court: (rank, put) => COURTS[rank](put),
    // the coat, with a belt and a brooch
    back: (c) =>
      back(
        c,
        twoWay(COAT, 'coat') +
          '<path d="M3 57H85V71H3Z" fill="#4a2c07"/><path d="M3 58H85M3 70H85" stroke="#ffd767" stroke-width="1.3"/>' +
          twoWay(
            `<path d="${[8, 17].map((x) => stamp('M0-3.6L3 0L0 3.6L-3 0Z', x, 64)).join('')}" fill="#ff8a1c"/><path d="${[12.5, 21.5].map((x) => round(x, 64, 1)).join('')}" fill="#ffd767"/>`,
            'belt'
          ) +
          `<g transform="translate(44 64)">${around(14, `<g transform="translate(0 10.5) scale(.53)">${barbed('#8f4f10', '#3a2204')}</g>`)}${around(14, `<g transform="translate(0 8) scale(.4)">${barbed('#ffd767', '#8a560c')}</g>`, 90 / 7, 360 + 90 / 7)}</g><circle cx="44" cy="64" r="9.5" fill="#2c1d08" stroke="#ffc928" stroke-width="1.5"/>` +
          twoWay(
            `<path d="${stamp(FEATHER, 41, 64.5, 12, 3.5)}" fill="#ff8a1c"/><path d="${stamp('M0 1.8L0-1.4', 41, 64.5, 12, 3.5)}" stroke="#ffe08a" stroke-width=".8" stroke-linecap="round"/>`,
            'quills'
          )
      ),
  },
};
