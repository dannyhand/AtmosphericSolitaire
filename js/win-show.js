// The win show: the cards slide one by one from the
// foundations into a stack in the middle, are flung up off it with a burst of
// sparkles, and rain back down tumbling until the next game.
//
// The browser moves the cards by itself: they're animations that run without the
// page's help, even the turning from one side to the other. And nearly all of them
// are made at the start, to begin when it's their turn, as making one in the middle
// can hold up the others for a moment. So the show stays smooth on a slow phone.
import { CW, CH, U, board, cardEls, layout, px, render, sparkColours } from './games/table.js';
import { spark, clearSparks } from './sparks.js';
import { sound } from './sound.js';

const GATHER = 52; // ms between one card and the next, on the way into the stack
const SLIDE = 280; // ms each of them takes
const FLING = 150; // ms between one card and the next, off the stack
const RAIN = 73; // how fast they fall, points a second
let timers = [];

/** Is the show on? */
const showing = () => board.classList.contains('winning');
/** Do something later, unless the show has ended by then. */
const later = (ms, fn) => timers.push(setTimeout(fn, ms));
/** A number between a and b. */
const between = (a, b) => a + Math.random() * (b - a);
/** One way or the other: 1 or -1. */
const either = () => (Math.random() < 0.5 ? -1 : 1);

/** End the show, wherever it is, and leave the cards to the next deal. */
export function stopShow() {
  timers.forEach(clearTimeout);
  timers = [];
  if (!showing()) return;
  board.classList.remove('winning');
  clearSparks();
  cardEls.forEach((el) => {
    el.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    el.replaceChildren(el.face); // (without the back it had for the show)
  });
}

/** Play the show for a game that's won (its state). onFlung: called when the last card has left the stack. */
export function winShow(S, onFlung) {
  stopShow();
  render(S, { instant: true });
  board.classList.add('winning');
  const g = layout();
  const pile = { x: g.width / 2 - CW / 2, y: Math.min((innerHeight / U) * 0.5, g.bottom - CH - 30) };
  const order = S.found.flatMap((f) => f.slice().reverse()); // the next to go first
  const start = order.length * GATHER + 450; // when they start being flung up
  order.forEach((c, i) => {
    gather(c, i, pile, start);
    fling(c, pile, start + i * FLING, i === order.length - 1);
  });
  later(start + (order.length - 1) * FLING + 900, onFlung);
}

/** Slide a card into the stack, as the i-th, under the others. start: when the first is flung up again (ms). */
function gather(c, i, pile, start) {
  const el = cardEls[c];
  const leaves = i * GATHER;
  el.style.zIndex = 600 - i;
  el.animate(
    [{ transform: el.style.transform }, { transform: `translate3d(${px(pile.x)},${px(pile.y)},0)` }],
    { duration: SLIDE, delay: leaves, easing: 'cubic-bezier(.3,.6,.3,1)', fill: 'forwards' }
  );
  later(leaves, () => el.classList.remove('covered'));
  if (i % 3 === 0) later(leaves + 200, () => sound('place', { gain: 0.3, vary: 0.15 }));
  // once there it's hidden until it's nearly on top, or the shadows of all 52 would make a dark ring
  const there = leaves + SLIDE;
  const turn = start + (i - 2) * FLING;
  if (turn > there) el.animate([{ opacity: 0 }, { opacity: 0 }], { delay: there, duration: turn - there });
}

/** Fling a card up off the stack, over the top of the screen, after `wait` ms; from then on it's rain. */
function fling(c, pile, wait, last) {
  const back = document.createElement('div');
  back.className = 'face back';
  cardEls[c].append(back);
  const vy = -between(900, 1200);
  const seconds = (pile.y + CH * 1.5) / -vy;
  fly(c, {
    ...pile,
    vx: between(-60, 60),
    vy,
    spin: either() * between(1.5, 2.5),
    tilt: between(-0.15, 0.15),
    seconds,
    wait: wait / 1000,
  });
  rain(c, wait / 1000 + seconds + between(0, 12));
  later(wait, () => burst(pile, last));
}

/** The sparkles as a card leaves the stack; more of them for the last. */
function burst(pile, last) {
  const r = board.getBoundingClientRect();
  spark(r.left + (pile.x + CW / 2) * U, r.top + (pile.y + CH / 2) * U, U, {
    n: last ? 60 : 10,
    sx: CW,
    sy: CH * 0.6,
    speed: last ? [30, 140] : [15, 70],
    dir: -Math.PI / 2,
    fan: Math.PI * 1.7,
    life: last ? [1.4, 2.6] : [0.6, 1.2],
    size: last ? [3, 8] : [2.5, 6],
    colours: ['#ffffff', ...sparkColours()],
  });
}

/** Let a card fall from above the screen to below it, anywhere, after `wait` seconds; then again, and again. */
function rain(c, wait) {
  // (all across the screen, which is wider than the board)
  const width = innerWidth / U;
  const left = (layout().width - width) / 2;
  const vy = RAIN * between(0.75, 1.25);
  const path = fly(c, {
    x: left + between(0, width - CW),
    y: -CH * 1.2,
    vx: between(-5, 5),
    vy,
    turn: Math.random(),
    spin: either() * between(0.5, 1.4),
    tilt: between(-0.175, 0.175),
    seconds: (innerHeight / U + CH * 1.4) / vy,
    wait,
  });
  // when it has fallen past the lower edge, it soon comes down again
  path.onfinish = () => showing() && rain(c, between(8, 34));
}

// Once round, for one side of a card: it's only there while it faces us.
const ROUND = [
  { transform: 'rotateY(0deg)', opacity: 1 },
  { opacity: 1, offset: 0.25 },
  { opacity: 0, offset: 0.25 },
  { opacity: 0, offset: 0.75 },
  { opacity: 1, offset: 0.75 },
  { transform: 'rotateY(360deg)', opacity: 1 },
];
/**
 * Send a card along a straight line, tumbling. Until then it stays wherever it is, and
 * afterwards where it ends. Returns the animation of its way.
 * x, y: where from, in points. vx, vy: how fast, in points a second. turn: how far round
 * it is at the start (0 to 1), and spin: how many times it goes round in a second (less
 * than 0: the other way). tilt: how askew it flies, in radians. seconds: for how long,
 * after `wait` seconds.
 */
function fly(c, { x, y, vx, vy, turn = 0, spin, tilt, seconds, wait }) {
  const how = { delay: wait * 1000, fill: 'forwards' };
  // front and back each go round by themselves, half a turn apart
  [...cardEls[c].children].forEach((side, i) => {
    const from = (turn + i / 2) % 1;
    side.animate(ROUND, {
      ...how,
      duration: 1000 / Math.abs(spin),
      iterations: seconds * Math.abs(spin),
      iterationStart: spin > 0 ? from : 1 - from,
      direction: spin > 0 ? 'normal' : 'reverse',
    });
  });
  // where it is after t seconds
  const at = (t) => ({
    transform: `translate3d(${px(x + vx * t)},${px(y + vy * t)},0) rotate(${tilt.toFixed(3)}rad)`,
  });
  return cardEls[c].animate([at(0), at(seconds)], { ...how, duration: seconds * 1000 });
}
