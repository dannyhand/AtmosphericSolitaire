// Starts the game and runs the page around the board: the buttons, the pop-ups
// and the options.
import { Settings } from './storage.js';
import { THEMES, MODES, getTheme, applyTheme } from '../themes/js/themes.js';
import { Background } from '../themes/js/backgrounds.js';
import { Motion } from '../themes/js/motion.js';
import { applyDeck } from './deck-maker.js';
import { useArt } from './card-art.js';
import { makeBoard, drawArt, sizeBoard, dealing } from './board.js';
import * as Game from './game.js';
import { sound } from './sound.js';

const $ = (id) => document.getElementById(id);
const minutes = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;

// ---------------- the theme ----------------
let artShown = null; // whose own drawings are on the cards
function showTheme(id) {
  const theme = applyTheme(id); // (one that's gone from Lettersphere becomes Midnight)
  const art = applyDeck(theme, Settings.get('lightCards'));
  const own = Object.keys(art).length ? theme.id : null;
  if (own !== artShown) {
    artShown = own;
    useArt(art);
    drawArt();
  }
  Background.render(theme.id, true);
  $('theme').value = theme.id;
  return theme;
}
const GROUPS = { light: 'Light', semi: 'Semi-dark', dark: 'Dark', special: 'Special' };
for (const { id } of MODES) {
  const group = document.createElement('optgroup');
  group.label = GROUPS[id] ?? id;
  group.append(...THEMES.filter((t) => t.mode === id).map((t) => new Option(t.englishName, t.id)));
  $('theme').append(group);
}
function pickTheme(id) {
  Settings.set('theme', id);
  showTheme(id);
}
const stepTheme = (by) => {
  const i = THEMES.indexOf(getTheme(Settings.get('theme')));
  pickTheme(THEMES[(i + by + THEMES.length) % THEMES.length].id);
};
$('theme').addEventListener('change', (e) => pickTheme(e.target.value));
$('theme-prev').addEventListener('click', () => stepTheme(-1));
$('theme-next').addEventListener('click', () => stepTheme(1));

// ---------------- what the game shows here ----------------
const waiting = [];
let saying = false;
/** Short messages that rise over the bar, one after another. */
function say(text) {
  waiting.push(text);
  if (!saying) next();
}
function next() {
  const text = waiting.shift();
  saying = !!text;
  if (!text) return;
  $('say').textContent = text;
  $('say').animate(
    [
      { opacity: 0, translate: '0 60%' },
      { opacity: 1, translate: '0 0', offset: 0.15 },
      { opacity: 1, translate: '0 0', offset: 0.8 },
      { opacity: 0, translate: '0 -40%' },
    ],
    { duration: 1500, easing: 'ease-out' }
  ).onfinish = next;
}

const page = {
  say,
  update() {
    const { S } = Game;
    $('score').textContent = S.score;
    $('time').textContent = minutes(S.time);
    $('moves').textContent = `${S.moves} ${S.moves === 1 ? 'move' : 'moves'}`;
    $('btn-undo').disabled = !Game.canUndo();
    $('btn-hint').disabled = S.won;
    $('btn-finish').hidden = !Game.canFinish();
  },
  cheer: () => Background.celebrate(getTheme(Settings.get('theme')).id),
  won(S) {
    const st = Game.stats[S.draw];
    $('won-note').textContent =
      `${S.daily ? 'Daily Deal. ' : ''}${S.score} points in ${minutes(S.time)} and ${S.moves} moves. ` +
      `Draw ${S.draw}: ${st.won} won of ${st.played}.`;
    if (!document.querySelector('dialog[open]')) $('dlg-won').showModal();
  },
};

// ---------------- buttons and pop-ups ----------------
const free = (fn) => () => {
  if (!dealing()) fn();
};
$('btn-undo').addEventListener('click', free(Game.undo));
$('btn-hint').addEventListener('click', free(Game.hint));
$('btn-finish').addEventListener('click', free(Game.finish));
$('btn-new').addEventListener(
  'click',
  free(() => {
    const { S } = Game;
    $('new-note').textContent = Game.inProgress() ? 'This game will count as a loss.' : '';
    document.querySelector('#dlg-new [data-deal="again"]').hidden = !S?.started;
    document.querySelector('#dlg-new [data-close]').textContent = S?.won ? 'Close' : 'Keep playing';
    $('dlg-new').showModal();
  })
);
for (const b of document.querySelectorAll('[data-deal]'))
  b.addEventListener('click', () => {
    b.closest('dialog').close();
    Game.newGame(b.dataset.deal);
  });
for (const d of document.querySelectorAll('dialog')) {
  // a tap outside closes it (the dialog's own padding is on its children)
  d.addEventListener('click', (e) => e.target === d && d.close());
  d.querySelector('[data-close]').addEventListener('click', () => d.close());
}
document.addEventListener('click', (e) => e.target.closest('button') && sound('tap'));

$('btn-options').addEventListener('click', () => {
  for (const el of document.querySelectorAll('[data-setting]')) {
    const v = Settings.get(el.dataset.setting);
    if (el.type === 'checkbox') el.checked = v;
    else el.value = v;
  }
  noteDraw();
  $('dlg-options').showModal();
});
function noteDraw() {
  const { S } = Game;
  const other = Game.inProgress() && S.draw !== Settings.get('draw');
  $('draw-note').hidden = !other;
  $('draw-note').textContent =
    `This game stays Draw ${S.draw}. The next one is Draw ${Settings.get('draw')}.`;
}
const AFTER = {
  draw: () => (Game.dealsChanged(), noteDraw()),
  deals: () => Game.dealsChanged(),
  lightCards: () => showTheme(Settings.get('theme')),
  leftHanded: () => sizeBoard(),
  reduceMotion: () => Motion.apply(),
};
for (const el of document.querySelectorAll('[data-setting]'))
  el.addEventListener('change', () => {
    const key = el.dataset.setting;
    Settings.set(key, el.type === 'checkbox' ? el.checked : key === 'draw' ? +el.value : el.value);
    AFTER[key]?.();
  });

addEventListener('keydown', (e) => {
  if (document.querySelector('dialog[open]') || e.altKey) return;
  const key = e.key.toLowerCase();
  if (key === 'z') free(Game.undo)();
  else if (e.ctrlKey || e.metaKey) return;
  else if (key === 'h') free(Game.hint)();
  else if (key === 'd') Game.drawFromDeck();
  else if (key === 'n') $('btn-new').click();
});

// ---------------- go ----------------
showTheme(Settings.get('theme'));
makeBoard();
sizeBoard();
addEventListener('resize', sizeBoard);
Game.start(page);
// for the tests in tests/, only when the page is opened with #test
if (location.hash === '#test')
  window.game = {
    Game,
    Settings,
    THEMES,
    pickTheme,
    dealing,
    board: await import('./board.js'),
    rules: await import('./rules.js'),
    maker: await import('./deck-maker.js'),
  };
