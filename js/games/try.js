// The page for trying the games (games.html): what js/app.js is for the real one, with only
// what's needed to play each of them. It goes when they're part of the game.
import { Settings } from '../storage.js';
import { THEMES, getTheme, applyTheme } from '../../themes/js/themes.js';
import { Motion } from '../../themes/js/motion.js';
import { applyDeck, artOf } from '../deck-maker.js';
import { HANDMADE, waitForDeck } from '../decks.js';
import { drawArt, sizeBoard, dealing, isClear } from './table.js';
import * as Game from './play.js';
import * as table from './table.js';
import { makePicker } from './picker.js';
import { solve } from './solver.js';
import { sound } from '../sound.js';

/** The element with this id. */
const $ = (id) => document.getElementById(id);
/** Seconds as minutes and seconds, as in 1:05. */
const minutes = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;

// ---------------- the theme ----------------
const scenes = import('../../themes/js/backgrounds.js').then((m) => m.Background);
/** Do something with the scenes, once they're here. (If they can't be loaded, there's none.) */
const withScenes = (fn) => scenes.then(fn, () => {});
/** Dress everything in the theme that's chosen. */
async function showTheme() {
  const theme = getTheme(Settings.get('theme'));
  applyTheme(theme.id);
  withScenes((Background) => Background.render(theme.id, true));
  await waitForDeck(theme.id, 600);
  applyDeck(theme, Settings.get('lightCards'));
  drawArt(artOf(theme.id));
}
/** Go to another theme with a handmade deck, the next in the list. */
function nextTheme() {
  const ids = THEMES.map((t) => t.id).filter((id) => HANDMADE.has(id));
  const id = ids[(ids.indexOf(Settings.get('theme')) + 1) % ids.length];
  Settings.set('theme', id);
  showTheme();
  say(getTheme(id).englishName);
}

// ---------------- messages ----------------
const messages = [];
let saying = false;
/** Short messages that rise over the bar, one after another. */
function say(text) {
  messages.push(text);
  if (!saying) sayNext();
}
/** Show the next message that's waiting, if there is one. */
function sayNext() {
  const text = messages.shift();
  saying = !!text;
  if (!text) return;
  (document.querySelector('dialog[open]') ?? document.body).append($('say'));
  $('say').textContent = text;
  $('say').animate(
    [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }],
    {
      duration: 1500,
    }
  ).onfinish = sayNext;
}

// ---------------- the two screens ----------------
let screen = 'pick';
/** Show the table, or the games to choose from. */
function goTo(next) {
  if (screen === 'table') Game.leave();
  messages.length = 0;
  screen = next;
  $('pick').hidden = next !== 'pick';
  $('table').hidden = next !== 'table';
  if (next === 'table') Game.arrive();
  else updatePicker();
}
const show = makePicker($('tiles'), $('choice'), {
  /** A game was chosen. */
  game(id) {
    Game.choose(id);
    updatePicker();
  },
  /** Something was chosen for it. */
  option(value) {
    Game.chooseOption(value);
    updatePicker();
  },
  /** Off to the table. */
  play: () => goTo('table'),
  how: showRules,
});
/** Show which game is chosen, and whether there's one to go on with. */
function updatePicker() {
  const { R, S } = Game;
  const going = Game.inProgress();
  show(R, {
    option: Game.chosenFor(),
    play: going ? 'Continue' : 'Play',
    note: going ? `${Game.titleOf(R, S.option)}: ${minutes(S.time)}, ${S.moves} moves` : undefined,
  });
}
/** The rules of the game that's chosen. */
function showRules() {
  $('how-title').textContent = Game.R.name;
  $('how-rules').replaceChildren(
    ...Game.R.how.map((line) => Object.assign(document.createElement('li'), { textContent: line }))
  );
  $('dlg-how').showModal();
}

/** What js/games/play.js tells the page, and asks it. (See `page` in js/app.js.) */
const page = {
  /** Is the table showing? */
  playing: () => screen === 'table',
  say,
  /** Wait for the next deal's deck of cards: it's always here. */
  readyToDeal: () => null,
  /** New cards are about to be dealt. */
  newDeal: () => stopWatching(),
  /** Show the score, time and moves as they are now, and which buttons can be used. */
  update() {
    const S = isClear() ? null : Game.S;
    const moves = S?.moves ?? 0;
    $('score').textContent = S?.score ?? 0;
    $('time').textContent = minutes(S?.time ?? 0);
    $('moves').textContent = `${moves} ${moves === 1 ? 'move' : 'moves'}`;
    $('btn-new').disabled = Game.isFinishing();
    $('btn-undo').disabled = !S || !Game.canUndo();
    $('btn-hint').disabled = !S || S.won || Game.isFinishing();
    $('btn-finish').hidden = !S || !Game.canFinish();
  },
  /** Play the scene's own win animation. */
  cheer: () => withScenes((Background) => Background.celebrate(Settings.get('theme'))),
  /** Show the pop-up for a win. */
  won(S) {
    const st = Game.statsOf(S);
    $('won-note').textContent =
      `${Game.titleOf(Game.R, S.option)}. ${S.score} points in ${minutes(S.time)} and ${S.moves} moves. ` +
      `${st.won} won of ${st.played}.`;
    if (!document.querySelector('dialog[open]')) $('dlg-won').showModal();
  },
};

// ---------------- watching it being solved ----------------
let watching = 0;
/** Stop making the solver's moves. */
function stopWatching() {
  clearInterval(watching);
  watching = 0;
}
/** Let the solver play this game from where it is, a move at a time, to see that it can be won and what a win looks like. */
function watch() {
  $('dlg-new').close();
  const path = Game.R.jobs ? null : solve(Game.R, Game.S, 40000);
  if (!path) return say(Game.R.jobs ? 'Not for Klondike' : 'The solver found no way');
  stopWatching();
  watching = setInterval(() => {
    if (screen !== 'table' || Game.S.won || Game.isFinishing()) return stopWatching();
    if (Game.busy()) return;
    const next = path.shift();
    // (the solver stops where the rest goes by itself)
    if (!next && Game.canFinish()) Game.finish();
    else if (next?.draw) Game.drawFromDeck();
    else if (next && Game.R.legal(Game.S, next.src, next.dst)) Game.move(next.src, next.dst);
    else stopWatching();
  }, 420);
}

// ---------------- buttons, pop-ups and options ----------------
/** Makes a button's function do nothing while the cards are being dealt. */
const settled = (fn) => () => {
  if (!dealing()) fn();
};
$('btn-menu').addEventListener('click', () => (stopWatching(), goTo('pick')));
$('btn-undo').addEventListener(
  'click',
  settled(() => (stopWatching(), Game.undo()))
);
$('btn-hint').addEventListener('click', settled(Game.hint));
$('btn-finish').addEventListener('click', settled(Game.finish));
$('btn-new').addEventListener(
  'click',
  settled(() => {
    $('new-note').textContent = Game.inProgress() ? 'This game will count as a loss.' : '';
    $('dlg-new').querySelector('[data-deal="again"]').hidden = !Game.S?.started;
    $('dlg-new').showModal();
  })
);
$('btn-watch').addEventListener('click', watch);
$('btn-theme').addEventListener('click', nextTheme);
$('btn-theme').hidden = THEMES.length < 2; // (as in a copy by tools/Claude/phone-page.mjs)
for (const b of document.querySelectorAll('[data-deal]'))
  b.addEventListener('click', () => {
    b.closest('dialog').close();
    stopWatching();
    Game.newGame(b.dataset.deal);
  });
for (const d of document.querySelectorAll('dialog')) {
  d.querySelector('[data-close]').addEventListener('click', () => d.close());
  d.addEventListener('click', (e) => e.target === d && d.close());
}
for (const el of document.querySelectorAll('dialog > :not(.stack), .rows'))
  el.addEventListener('click', (e) => e.stopPropagation());
document.addEventListener('click', (e) => e.target.closest('button') && sound('tap'));
addEventListener('keydown', (e) => {
  if (screen !== 'table' || document.querySelector('dialog[open]') || e.altKey) return;
  const key = e.key.toLowerCase();
  if (key === 'z') settled(Game.undo)();
  else if (e.ctrlKey || e.metaKey) return;
  else if (key === 'h') settled(Game.hint)();
  else if (key === 'd') Game.drawFromDeck();
  else if (key === 'n') $('btn-new').click();
});

const settings = [...document.querySelectorAll('[data-setting]')];
$('btn-options').addEventListener('click', () => {
  settings.forEach((el) => (el.checked = Settings.get(el.dataset.setting)));
  $('dlg-options').showModal();
});
for (const el of settings)
  el.addEventListener('change', () => {
    const key = el.dataset.setting;
    Settings.set(key, el.checked);
    if (key === 'winnable' || key === 'baby') Game.dealsChanged();
    if (key === 'lightCards') showTheme();
    if (key === 'leftHanded') sizeBoard();
    if (key === 'reduceMotion') Motion.apply();
    updatePicker();
  });

// ---------------- go ----------------
await showTheme();
Game.start(page);
addEventListener('resize', sizeBoard);
$('pick').hidden = false;
updatePicker();
page.update();

// for tests/, only when the page is opened with #test
if (location.hash === '#test')
  window.game = { Game, Settings, THEMES, board: table, dealing, goTo, watch, showTheme };
