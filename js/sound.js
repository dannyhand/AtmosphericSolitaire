// Card sounds and vibration. One sample does everything: "card-slide" by
// bapttx (Freesound #843344, CC0), played from different points and at slightly
// different pitches, so its snap lands when the card does.
import { Settings } from './storage.js';

const SNAP = 0.259; // where the snap is in the sample, in seconds
// lead: how long after the call the snap should land
const VOICES = {
  place: { lead: 0.12, rate: 1, gain: 0.5 },
  flip: { lead: 0.1, rate: 1.06, gain: 0.42 },
  slide: { lead: 0.14, rate: 0.94, gain: 0.48 },
  draw: { lead: 0.07, rate: 1.14, gain: 0.4 },
  tap: { lead: 0.015, rate: 1.22, gain: 0.3 },
};
const BUZZ = { place: [12], flip: [9], invalid: [28, 45, 28], win: [40, 70, 40, 70, 40, 90, 160] };

let ctx = null;
let sample = null;
const last = {};

// Browsers only allow sound after a touch, and don't agree on which part of one
// counts (Safari wants its end), so all of them try.
function wake() {
  if (ctx) {
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    return;
  }
  if (!Settings.get('sound') || !window.AudioContext) return;
  ctx = new AudioContext({ latencyHint: 'interactive' });
  fetch(new URL('../sounds/card-slide.wav', import.meta.url))
    .then((r) => r.arrayBuffer())
    .then((b) => ctx.decodeAudioData(b))
    .then((b) => (sample = b))
    .catch(() => {});
}
for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'])
  addEventListener(e, wake, { capture: true, passive: true });

/** throttle: seconds before the same sound may play again. */
export function sound(name, { gain = 1, vary = 0.08, throttle = 0 } = {}) {
  if (!Settings.get('sound') || !sample || ctx.state !== 'running' || document.hidden) return;
  const v = VOICES[name];
  const now = ctx.currentTime;
  if (throttle && now - (last[name] ?? -1) < throttle) return;
  // the card a move uncovers flips with it: one sound is enough
  if (name === 'flip' && now - (last.any ?? -1) < 0.09) return;
  last[name] = last.any = now;
  const from = ctx.createBufferSource();
  const soft = ctx.createBiquadFilter();
  const volume = ctx.createGain();
  from.buffer = sample;
  from.playbackRate.value = v.rate * (1 + (Math.random() - 0.5) * vary);
  soft.type = 'lowpass';
  soft.frequency.value = 2800;
  soft.Q.value = 0.5;
  volume.gain.value = v.gain * gain;
  from.connect(soft).connect(volume).connect(ctx.destination);
  from.start(now, Math.max(0, SNAP - v.lead * from.playbackRate.value));
}

export function buzz(name) {
  if (Settings.get('vibration')) navigator.vibrate?.(BUZZ[name]);
}
