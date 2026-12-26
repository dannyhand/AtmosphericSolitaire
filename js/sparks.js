// Sparkles, on a canvas over the board: a glint when a card is turned up, and
// bursts in the win show.
const cv = document.getElementById('sparks');
const ctx = cv.getContext('2d');
const sparks = [];
const glows = new Map();
let running = 0;

/** A soft round glow in a colour, painted once. */
function glow(colour) {
  if (glows.has(colour)) return glows.get(colour);
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const fade = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  fade.addColorStop(0, colour);
  fade.addColorStop(0.35, `color-mix(in srgb, ${colour} 40%, transparent)`);
  fade.addColorStop(1, 'transparent');
  g.fillStyle = fade;
  g.fillRect(0, 0, 64, 64);
  glows.set(colour, c);
  return c;
}

export function sizeSparks() {
  const dpr = devicePixelRatio || 1;
  cv.width = innerWidth * dpr;
  cv.height = innerHeight * dpr;
}
export function clearSparks() {
  sparks.length = 0;
}

/**
 * Sparkles around a point of the screen (x, y in px). `u` is the board's scale;
 * sizes and speeds are in its units. dir and fan: which way they go, and how
 * widely spread (radians).
 */
export function spark(x, y, u, { n, sx, sy, speed, dir, fan, life, size, colours, delay = 0, rise = 0 }) {
  const dpr = devicePixelRatio || 1;
  const within = ([a, b]) => a + Math.random() * (b - a);
  for (let i = 0; i < n; i++) {
    const a = dir + (Math.random() - 0.5) * fan;
    const v = within(speed) * u * dpr;
    sparks.push({
      x: (x + (Math.random() - 0.5) * sx * u) * dpr,
      y: (y + (Math.random() - 0.5) * sy * u) * dpr,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      age: -delay * Math.random(),
      life: within(life),
      size: within(size) * u * dpr,
      lift: (4 + rise) * u * dpr,
      colour: colours[i % colours.length],
      twinkle: Math.random() * 6,
    });
  }
  if (!running) {
    let last = performance.now();
    const step = (t) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.age += dt;
        if (p.age > p.life) sparks.splice(i, 1);
        if (p.age > p.life || p.age < 0) continue;
        const slow = 0.55 ** dt;
        p.vx *= slow;
        p.vy = p.vy * slow - p.lift * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const fade = Math.min(1, p.age * 5) * Math.min(1, (p.life - p.age) / (p.life * 0.5));
        const s = p.size * (0.75 + 0.25 * Math.sin(p.age * 9 + p.twinkle));
        ctx.globalAlpha = fade * 0.8;
        ctx.drawImage(glow(p.colour), p.x - s, p.y - s, s * 2, s * 2);
        ctx.globalAlpha = fade;
        ctx.drawImage(glow('#ffffff'), p.x - s / 3, p.y - s / 3, s * 0.66, s * 0.66);
      }
      running = sparks.length ? requestAnimationFrame(step) : 0;
    };
    running = requestAnimationFrame(step);
  }
}
