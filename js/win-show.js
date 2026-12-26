// The win show, from Awesome Solitaire: the cards slide one by one from the
// foundations into a stack in the middle, are flung up off it with a burst of
// sparkles, and rain back down tumbling until the next game.
import { CW, CH, U, board, cardEls, layout, px, render, sparkColours } from './board.js';
import { spark, clearSparks } from './sparks.js';
import { sound } from './sound.js';

const RAIN = 73; // how fast they fall, points a second
const GATHER = 52; // ms between one card and the next
const FLING = 150;
let timers = [];
let frame = 0;

export function stopShow() {
  timers.forEach(clearTimeout);
  timers = [];
  cancelAnimationFrame(frame);
  if (!board.classList.contains('winning')) return;
  board.classList.remove('winning');
  clearSparks();
  cardEls.forEach((el) => {
    el.getAnimations().forEach((a) => a.cancel());
    el.classList.remove('flying');
  });
}

/** onFlung: called when the last card has left the stack. */
export function winShow(S, onFlung) {
  stopShow();
  render(S, { instant: true });
  board.classList.add('winning');
  const later = (ms, fn) => timers.push(setTimeout(fn, ms));
  const g = layout();
  const height = innerHeight / U;
  const pile = { x: g.width / 2 - CW / 2, y: Math.min(height * 0.5, g.bottom - CH - 30) };
  const order = S.found.flatMap((f) => f.slice().reverse()); // next to be flung first
  order.forEach((c, i) => {
    const el = cardEls[c];
    el.style.zIndex = 600 - i;
    el.animate(
      [{ transform: el.style.transform }, { transform: `translate3d(${px(pile.x)},${px(pile.y)},0)` }],
      {
        duration: 280,
        delay: i * GATHER,
        easing: 'cubic-bezier(.3,.6,.3,1)',
        fill: 'both',
      }
    );
    if (i % 3 === 0) later(i * GATHER + 200, () => sound('place', { gain: 0.3, vary: 0.15 }));
  });

  const flying = [];
  const either = () => (Math.random() < 0.5 ? -1 : 1);
  const start = order.length * GATHER + 450;
  order.forEach((c, i) =>
    later(start + i * FLING, () => {
      const el = cardEls[c];
      el.classList.add('flying');
      el.getAnimations().forEach((a) => a.cancel());
      flying.push({
        el,
        x: pile.x,
        y: pile.y,
        vx: (Math.random() - 0.5) * 120,
        vy: -(900 + Math.random() * 300),
        turn: 0,
        spin: either() * (1.5 + Math.random()) * Math.PI * 2,
        tilt: (Math.random() - 0.5) * 0.3,
        wait: 0,
        up: true,
      });
      const last = i === order.length - 1;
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
      if (last) later(900, onFlung);
    })
  );

  // the rain covers the whole screen, which is wider than the board
  let before = performance.now();
  const step = (t) => {
    const dt = Math.min(0.05, (t - before) / 1000);
    before = t;
    const screenW = innerWidth / U;
    const edge = (g.width - screenW) / 2;
    for (const f of flying) {
      if (f.wait > 0) {
        if ((f.wait -= dt) > 0) continue;
        f.up = false;
        f.x = edge + Math.random() * (screenW - CW);
        f.y = -CH * 1.2;
        f.vx = (Math.random() - 0.5) * 10;
        f.vy = RAIN * (0.75 + Math.random() * 0.5);
        f.spin = either() * (0.5 + Math.random() * 0.9) * Math.PI * 2;
        f.turn = Math.random() * Math.PI * 2;
        f.tilt = (Math.random() - 0.5) * 0.35;
      }
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.turn += f.spin * dt;
      if (f.up && f.y < -CH * 1.5) f.wait = 0.01 + Math.random() * 12;
      else if (!f.up && f.y > height + CH * 0.2) f.wait = 8 + Math.random() * 26;
      // tumbling: narrower as it turns edge-on, and its back when it's turned away
      const c = Math.cos(f.turn);
      f.el.face.className = c >= 0 ? 'face' : 'face back';
      f.el.style.transform = `translate3d(${px(f.x)},${px(f.y)},0) rotate(${f.tilt.toFixed(3)}rad) scaleX(${Math.max(0.04, Math.abs(c)).toFixed(3)})`;
    }
    frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
}
