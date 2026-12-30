// The menu: its card, which sways, wears the theme's deck and now and then
// turns over to show one of its faces, and what the buttons say.
import { faceSvg } from './card-art.js';
import { chosenFor, stats, inProgress, waiting, today, R, S } from './games/play.js';
import { familyOf, headOf, kindOf } from './games/index.js';
import { choiceOf, kindName, nameOf } from './games/texts.js';
import { language, tr } from './i18n.js';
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
// a tap turns it at once
card.addEventListener('click', () => {
  sound('flip');
  turnCard();
  runMenu(true); // (its next turn waits its full time)
});

/** Seconds as minutes and seconds, as in 1:05. */
export const minutes = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;

/** A date like 2027-01-31 as short as it gets: "Jan 31", or 31/1 in Vietnamese, where months have no names but numbers. */
export const shortDate = (date) =>
  new Date(`${date}T12:00`).toLocaleDateString(language(), {
    month: language() === 'vi' ? 'numeric' : 'short',
    day: 'numeric',
  });

/** What a game on the table is, and how long it has taken, as in "Draw 3, 1:05". rules: its rules. An earlier day's deal has its date. */
export function gameSays(rules, game) {
  // (Klondike has kept its number of cards as `draw` since before there were other games)
  const option = game.option ?? game.draw;
  const old = game.daily && game.daily !== today();
  const what = old ? shortDate(game.daily) : game.daily ? tr('common.daily') : choiceOf(rules, option);
  return [what, game.started && minutes(game.time)].filter(Boolean).join(', ');
}
/** What the Play button says now: [Play or Continue, what is played]. */
export const playSays = () => [
  tr(inProgress() ? 'menu.continue' : 'menu.play'),
  gameSays(R, waiting() ? S : { option: chosenFor() }),
];
/** Write on the buttons what they'll do now: what Play plays, which game is chosen, and today's date. */
export function updateMenu() {
  const [play, more] = $('btn-play').children;
  [play.textContent, more.textContent] = playSays();
  $('btn-games').children[1].textContent = nameOf(R);
  const date = shortDate(today());
  const won = stats.daily[`${today()}-${kindOf(R, chosenFor())}`] !== undefined;
  $('btn-daily').children[1].textContent = won ? tr('menu.dailyWon', { date }) : date;
}

/** The statistics of the chosen game: a column for each kind there is of it, like Draw 1, Draw 3 and Double. */
export function drawStats() {
  // a best result, or a dash when there's none yet
  const best = (v, show = String) => (v == null ? '–' : show(v));
  // what each row is about (stats.… in js/i18n/), and what it says of a kind of game
  const ROWS = [
    ['played', (s) => s.played],
    ['won', (s) => s.won],
    ['rate', (s) => (s.played ? `${Math.round((s.won / s.played) * 100)}%` : '–')],
    ['streak', (s) => s.streak],
    ['bestStreak', (s) => s.bestStreak],
    ['bestTime', (s) => best(s.bestTime, minutes)],
    ['bestMoves', (s) => best(s.bestMoves)],
    ['bestScore', (s) => s.bestScore || '–'],
    // (they're kept under the date and the kind, as in 2027-01-31-spider-2)
    ['daily', (s, kind) => Object.keys(stats.daily).filter((k) => k.slice(11) === kind).length],
  ];
  const kinds = familyOf(R);
  // (when there's only one, its name stands there already)
  const names = kinds.map((k) => `<th scope="col">${kinds.length > 1 ? kindName(k.R, k.option) : ''}</th>`);
  $('stats').innerHTML =
    `<tr><th><b>${nameOf(headOf(R))}</b></th>${names.join('')}</tr>` +
    ROWS.map(
      ([row, value]) =>
        `<tr><th scope="row">${tr(`stats.${row}`)}</th>${kinds.map(({ kind }) => `<td>${value(stats[kind], kind)}</td>`).join('')}</tr>`
    ).join('');
}
