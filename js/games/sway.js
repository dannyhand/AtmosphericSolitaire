// How a card sways while it's dragged: it hangs from the finger, or the mouse, and stays a little behind it. So it leans
// more the faster that goes, to the other side when it turns back, and swings out when it stops.
//
// It knows nothing about the page: table.js says where the finger is, and turns the cards around it. Lengths are in
// points (see table.js), so it's the same on every screen; times are in seconds, and angles in degrees.
import { CW, CH } from './kit.js';

const MOST = 10; // how far one card leans at most...
const BRISK = 700; // ...and how fast a finger goes for three quarters of that (points per second; the board is some 320 wide)
const SPRING = 13; // how fast it swings: about twice in a second...
const DAMPING = 0.3; // ...and how soon that's over: 0 would be never, and with 1 it wouldn't swing at all
const SMOOTH = 0.035; // over how long the finger's speed is taken, as not every frame has news of it
const LONGEST = 1 / 30; // a step longer than this (the device was busy) counts as this long

/**
 * Something is picked up. x, y: where the finger has it, from its top left corner; high: how high it is (a run of cards
 * is higher than one); at: where the finger is on the board.
 * What it gives back is for `swing`, which keeps `angle` up to date.
 */
export function hang(x, y, high, at) {
  return {
    // Going sideways moves it more when it's held near the top, and up or down only when it's held to one side
    sideways: 1 - 0.5 * (y / high),
    upright: 1.5 * (0.5 - x / CW),
    // (the far end of a long run would go a long way)
    most: MOST * Math.sqrt(CH / high),
    at,
    vx: 0,
    vy: 0,
    angle: 0,
    turning: 0, // how fast the angle changes
  };
}

/** Let it swing for so many seconds, with the finger at `at` now. Does it still move after that? */
export function swing(sway, at, seconds) {
  if (seconds <= 0) return true;
  const fresh = 1 - Math.exp(-seconds / SMOOTH);
  sway.vx += ((at.x - sway.at.x) / seconds - sway.vx) * fresh;
  sway.vy += ((at.y - sway.at.y) / seconds - sway.vy) * fresh;
  sway.at = at;
  // where it would hang if the finger went on like this
  const pull = (sway.vx * sway.sideways - sway.vy * sway.upright) / BRISK;
  const goal = sway.most * Math.tanh(pull);
  const time = Math.min(seconds, LONGEST);
  sway.turning += (SPRING * SPRING * (goal - sway.angle) - 2 * DAMPING * SPRING * sway.turning) * time;
  sway.angle += sway.turning * time;
  if (Math.abs(goal) > 0.05 || Math.abs(sway.angle) > 0.05 || Math.abs(sway.turning) > 0.5) return true;
  Object.assign(sway, { vx: 0, vy: 0, angle: 0, turning: 0 });
  return false;
}
