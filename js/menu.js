// The menu: its card, which sways, wears the theme's deck and now and then
// turns over to show one of its faces, and what the buttons say.
import { Settings } from './storage.js';
import { faceSvg } from './card-art.js';
import { stats, inProgress, waiting, today, S } from './game.js';
import { sound } from './sound.js';
import { Motion } from '../themes/js/motion.js';

/** The element with this id. */
const $ = (id) => document.getElementById(id);
const card = $('menu-card');
const sway = card.querySelector('.sway');
const turner = card.querySelector('.turner');
const face = card.querySelector('.face');
let up = false; // is its face showing?
let turning = false;
let shown = 0; // the card on its face
let art = {}; // the theme's own drawings, if it has any (js/decks.js)

const EVERY = 9000; // ms from one turn to the next
const FACES = [0, 13, 26, 39, 10, 11, 12, 23, 24, 25, 36, 37, 38, 49, 50, 51]; // aces and courts

/** Draw its face, with a theme's drawings. */
export function drawMenuCard(drawings = art) {
  art = drawings;
  face.innerHTML = faceSvg(shown, art);
}
/** Show its other side at once; a new card each time its face comes up. */
function changeSides() {
  up = !up;
  if (up) {
    const others = FACES.filter((c) => c !== shown);
    shown = others[Math.floor(Math.random() * others.length)];
    drawMenuCard();
  }
  face.className = up ? 'face' : 'face back';
}
/** Turn it over like the cards on the table: edge-on showing one side, then the other side round from there. */
async function turnCard() {
  if (turning) return;
  if (Motion.reduced) return changeSides();
  turning = true;
  // the swaying waits meanwhile, so it's exactly edge-on when its sides change
  const swaying = sway.getAnimations();
  swaying.forEach((a) => a.pause());
  const { m31, m33 } = new DOMMatrix(getComputedStyle(sway).transform);
  const swayed = (Math.atan2(m31, m33) * 180) / Math.PI;
  // turn it from one angle to another
  const turn = (from, to, easing) =>
    turner.animate([{ transform: `rotateY(${from}deg)` }, { transform: `rotateY(${to}deg)` }], {
      duration: 320,
      easing,
    }).finished;
  await turn(0, 90 - swayed, 'ease-in');
  changeSides();
  await turn(-90 - swayed, 0, 'ease-out');
  // (they've stopped for good if the menu was left meanwhile, and start again with it)
  swaying.forEach((a) => a.playState === 'paused' && a.play());
  turning = false;
}

let timer = 0;
/** Turning by itself: only while the menu is showing. */
export function runMenu(on) {
  clearInterval(timer);
  if (on) timer = setInterval(() => !Motion.reduced && !document.hidden && turnCard(), EVERY);
}
card.addEventListener('click', () => {
  sound('flip');
  turnCard();
  runMenu(true); // (its next turn waits its full time)
});

/** Seconds as minutes and seconds, as in 1:05. */
export const minutes = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;

/** Is today's Daily Deal on the table? */
export const onDaily = () => waiting() && S.daily === today();

/** Write on the buttons what they'll do now: Play or Continue, which game, and today's date. */
export function updateMenu() {
  const draw = Settings.get('draw');
  const [play, more] = $('btn-play').children;
  const which = waiting() && S.daily ? 'Daily Deal' : `Draw ${waiting() ? S.draw : draw}`;
  play.textContent = inProgress() ? 'Continue' : 'Play';
  more.textContent = inProgress() ? `${which}, ${minutes(S.time)}` : which;
  const date = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const won = stats.daily[`${today()}-${draw}`] !== undefined;
  $('btn-daily').children[1].textContent = won ? `${date}, won` : date;
}

/** The statistics table: a column each for Draw 1 and Draw 3. */
export function drawStats() {
  // a best result, or a dash when there's none yet
  const best = (v, show = String) => (v == null ? '–' : show(v));
  const ROWS = [
    ['Games played', (s) => s.played],
    ['Games won', (s) => s.won],
    ['Win rate', (s) => (s.played ? `${Math.round((s.won / s.played) * 100)}%` : '–')],
    ['Wins in a row', (s) => s.streak],
    ['Most in a row', (s) => s.bestStreak],
    ['Fastest win', (s) => best(s.bestTime, minutes)],
    ['Fewest moves', (s) => best(s.bestMoves)],
    ['Best score', (s) => s.bestScore || '–'],
    ['Daily Deals won', (s, draw) => Object.keys(stats.daily).filter((k) => k.endsWith(`-${draw}`)).length],
  ];
  $('stats').innerHTML =
    '<tr><td></td><th scope="col">Draw 1</th><th scope="col">Draw 3</th></tr>' +
    ROWS.map(
      ([name, value]) =>
        `<tr><th scope="row">${name}</th>${[1, 3].map((d) => `<td>${value(stats[d], d)}</td>`).join('')}</tr>`
    ).join('');
}
