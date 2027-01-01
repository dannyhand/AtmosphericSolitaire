// Starts the game and runs the page around the board: the theme, going between
// the menu and the table, the buttons, the pop-ups and the options.
import { BETA, Store, Settings } from './storage.js';
import { THEMES, getTheme, applyTheme } from '../themes/js/themes.js';
import { Motion } from '../themes/js/motion.js';
import { applyButtons, applyDeck, artOf } from './deck-maker.js';
import { HANDMADE, deckHere, loadDeck, waitForDeck } from './decks.js';
import { drawArt, sizeBoard, dealing, isClear } from './games/table.js';
import { titleOf } from './games/texts.js';
import * as Game from './games/play.js';
import { drawMenuCard, drawStats, minutes, runMenu, shortDate, updateMenu } from './menu.js';
import { makeCalendar, openCalendar } from './calendar.js';
import { openPicker } from './game-picker.js';
import { openHelp } from './help.js';
import { forget, startCounting } from './counting.js';
import { readBackup, saveBackup, useBackup, wonHere } from './backup.js';
import { backToThemes, makeSelector, markTheme, openSelector, takeLocksOff } from './theme-selector.js';
import * as Shuffle from './theme-shuffle.js';
import { isOpen } from './locks.js';
import { whenIdle } from './idle.js';
import { Native, PLAY_BUILD, PLAY_GAMES_URL } from './native.js';
import { sound } from './sound.js';
import { LANGUAGES, language, pickLanguage, tr, useLanguage } from './i18n.js';

/** The element with this id. */
const $ = (id) => document.getElementById(id);

// ---------------- the theme ----------------
// The scenes are nearly all of the game's size, so they come on their own: the
// menu shows and works before them, in the theme's plain colour.
const scenes = import('../themes/js/backgrounds.js').then((m) => m.Background);
/** Do something with Lettersphere's Background, once it's here. (If it can't be loaded, there's no scene.) */
const withScenes = (fn) => scenes.then(fn, () => {});

let looking = null; // a locked theme (its id) that the player is having a look at (js/unlock.js)
/** The theme on the screen. */
const theme = () => getTheme(looking ?? Shuffle.shown());
/** Put the theme's scene behind the page, unless it's already there. */
const showScene = () => withScenes((Background) => Background.render(theme().id, true));

let artShown = null; // the drawings on the cards: a theme's own, or the shared ones
/** Dress the cards and the menu's card in a theme's deck. */
function showDeck(now) {
  applyDeck(now, Settings.get('lightCards'));
  const art = artOf(now.id);
  if (art === artShown) return;
  artShown = art;
  drawArt(art);
  drawMenuCard(art);
}
/** Keep what index.html needs to know to begin like this the next time: the theme's colour and deck, and the language. */
function keepLook() {
  const { id, vars } = theme();
  Store.set('look', { bg: vars.bg, deck: HANDMADE.has(id) && id, language: language() });
}
/** Say how Theme Shuffle is set: its switch on the menu, with a heart when it keeps to the favorites, and the one for that. */
function showShuffle() {
  $('shuffle').checked = Settings.get('themeShuffle');
  $('shuffle-heart').toggleAttribute('hidden', !Shuffle.isPicky());
  $('shuffle-favorites').checked = Settings.get('onlyFavorites');
}
/**
 * Dress everything in the theme: the page, the scene, the cards and the menu's card. A handmade
 * deck that isn't here yet gets a moment to come (ms), so the automatic one isn't seen first. If
 * it's later than that, it follows.
 */
async function showTheme(patience = 300) {
  const now = theme();
  applyTheme(now.id);
  applyButtons(now);
  markTheme(now.id);
  showShuffle();
  if (!looking) keepLook();
  showScene();
  if (!deckHere(now.id) && patience) await waitForDeck(now.id, patience);
  if (now !== theme()) return; // (it was changed again meanwhile)
  showDeck(now);
  if (!deckHere(now.id)) loadDeck(now.id).then(() => now === theme() && showDeck(now));
}
const unlock = PLAY_BUILD && (await import('./unlock.js')); // what's for sale in the app from Google Play
/** The player chose this theme (its id). A locked one opens the page of All Themes. */
function pickTheme(id) {
  if (!isOpen(id)) return unlock.openUnlock(id);
  if (Shuffle.choose(id)) say('say.shuffleOff');
  showTheme();
}
let preparing = 0; // the timer
/**
 * Get ready for the next deal's theme (Theme Shuffle), so that a deal doesn't have to wait
 * for it. Its deck is fetched now, and its scene made a few seconds from now, when this deal
 * is over and nothing is going on.
 */
function prepareNext() {
  // make its scene, unless the next deal's theme is the same
  const prepare = () => {
    const id = Shuffle.next();
    if (id) withScenes((Background) => Background.prepare(id));
  };
  clearTimeout(preparing);
  preparing = setTimeout(() => whenIdle(prepare), 3000);
  loadDeck(Shuffle.next());
}
/** Something happened to the cards that may change the theme (a function of js/theme-shuffle.js). patience: see showTheme. */
function shuffleTheme(step, patience) {
  const was = theme().id;
  step();
  if (theme().id !== was) showTheme(patience);
  prepareNext();
}
// the switch for Theme Shuffle on the menu
$('shuffle').addEventListener('change', (e) => {
  Shuffle.turn(e.target.checked);
  showTheme();
  prepareNext();
});
/** A theme got a heart, or lost it: that may change what the next deal is in. */
function heartsChanged() {
  showShuffle();
  prepareNext();
}
// "Shuffle only these", with the favorites in the theme selector. (It turns Theme Shuffle on too, or nothing would happen)
$('shuffle-favorites').addEventListener('change', (e) => {
  Settings.set('onlyFavorites', e.target.checked);
  if (e.target.checked && !Settings.get('themeShuffle')) {
    Shuffle.turn(true);
    showTheme();
  }
  heartsChanged();
});
/** Less motion was turned on or off, here or on the device. */
function motionChanged() {
  Motion.apply();
  $('bg').removeAttribute('data-bg'); // drawn again: some scenes start moving as they're drawn
  showScene();
}
Motion.onSystemChange(motionChanged);

// ---------------- the menu and the table ----------------
// The table has a place of its own in the browser's history, so Back goes from
// it to the menu, and loading the page again stays at it.
const SCREENS = { menu: $('menu'), table: $('table') };
let screen = 'menu'; // the one showing, or being turned to
let turning = false;
let leaving = false; // the Menu button was pressed, and the browser is about to go back
/** The screen that the browser's history says we're at. */
const wanted = () => (history.state?.screen === 'table' ? 'table' : 'menu');

/**
 * Turn the menu over to the table or back, like a card. The scene stays where
 * it is.
 */
function goTo(next) {
  if (turning || screen === next) return;
  const from = SCREENS[screen];
  const to = SCREENS[next];
  screen = next;
  runMenu(false);
  if (next === 'menu') {
    Game.leave();
    updateMenu();
  } else page.update();
  // edge-on, halfway: the other screen takes over
  const change = () => {
    from.hidden = true;
    to.hidden = false;
  };
  // the turn is over
  const arrived = () => {
    turning = false;
    document.body.classList.remove('turning');
    if (wanted() !== screen)
      goTo(wanted()); // (Back or Forward was pressed meanwhile)
    else if (screen === 'table') Game.arrive();
    else runMenu(true);
  };
  turning = true;
  document.body.classList.add('turning');
  if (Motion.reduced) {
    change();
    return arrived();
  }
  // turned this far
  const at = (deg) => ({ transform: `perspective(1100px) rotateY(${deg}deg)` });
  // halfway, when it's seen from its edge, the other screen takes its place and turns the rest of the way
  from.animate([at(0), at(88)], { duration: 240, easing: 'ease-in' }).onfinish = () => {
    change();
    to.animate([at(-88), at(0)], { duration: 320, easing: 'ease-out' }).onfinish = arrived;
  };
}
// Back or Forward: close what's open, and go to the screen that belongs there
addEventListener('popstate', () => {
  leaving = false;
  document.querySelectorAll('dialog[open]').forEach((d) => d.close());
  goTo(wanted());
});
/** From the menu to the table, with a place in the browser's history. */
function toTable() {
  if (turning || screen === 'table') return;
  history.pushState({ screen: 'table' }, '');
  goTo('table');
}
/** From the table to the menu: the same as the browser's own Back. */
function toMenu() {
  if (turning || leaving) return; // (a second Back would leave the game altogether)
  leaving = true;
  history.back();
}

// ---------------- what the game shows here ----------------
const messages = [];
let saying = false;
/** Short messages that rise over the bar, one after another: a text's key, and what to fill in (see js/i18n.js). */
function say(key, more) {
  messages.push(tr(key, more));
  if (!saying) sayNext();
}
/** Show the next message that's waiting, if there is one. */
function sayNext() {
  const text = messages.shift();
  saying = !!text;
  if (!text) return;
  // (an open pop-up covers the rest of the page, so the message goes in there)
  (document.querySelector('dialog[open]') ?? document.body).append($('say'));
  $('say').textContent = text;
  // its height over or under its place, or none with less motion
  const rise = (y) => (Motion.reduced ? '0 0' : `0 ${y}`);
  $('say').animate(
    [
      { opacity: 0, translate: rise('60%') },
      { opacity: 1, translate: '0 0', offset: 0.15 },
      { opacity: 1, translate: '0 0', offset: 0.8 },
      { opacity: 0, translate: rise('-40%') },
    ],
    { duration: 1500, easing: 'ease-out' }
  ).onfinish = sayNext;
}

/** What js/games/play.js tells the page, and asks it. */
const page = {
  /** Is the table showing? */
  playing: () => screen === 'table',
  say,
  /** Wait for the next deal's deck, if it isn't here yet, but not for long. */
  readyToDeal: () => waitForDeck(Shuffle.next(), 1000),
  /** New cards are about to be dealt: with Theme Shuffle, in another theme. */
  newDeal: () => shuffleTheme(Shuffle.deal, 0),
  /** The player went to another game. cards: are there any on its table, from last time? */
  gameChosen: (cards) => shuffleTheme(() => Shuffle.goTo(cards)),
  /** Show the score, time and moves as they are now, and which buttons can be used. */
  update() {
    const S = isClear() ? null : Game.S; // (a table waiting for its cards has nothing to count)
    $('score').textContent = S?.score ?? 0;
    $('time').textContent = minutes(S?.time ?? 0);
    $('moves').textContent = tr('bar.moves', { n: S?.moves ?? 0 });
    $('btn-new').disabled = Game.isFinishing();
    $('btn-undo').disabled = !S || !Game.canUndo();
    $('btn-hint').disabled = !S || S.won || Game.isFinishing();
    $('btn-finish').hidden = !S || !Game.canFinish();
  },
  /**
   * There's no sure way to win: should it go back to where there was one? why: what to say about it (a text's key). move: is
   * there a hint all the same? looking: a promise of how many moves back that is, or of null. Gives what the player wants:
   * 'back', 'hint' or nothing.
   */
  async askBack(why, move, looking) {
    const dialog = $('dlg-back');
    const button = $('btn-back');
    $('back-title').textContent = tr(why);
    $('back-note').textContent = tr('back.looking');
    button.textContent = tr('say.thinking');
    button.disabled = true;
    button.hidden = false;
    $('btn-back-hint').hidden = !move;
    dialog.returnValue = '';
    dialog.showModal();
    looking.then((n) => {
      if (!dialog.open) return;
      $('back-note').textContent = n ? tr('back.found', { n }) : tr('back.none');
      button.hidden = !n;
      button.disabled = false;
      button.textContent = tr('back.go', { n: n ?? 0 });
    });
    await new Promise((done) => dialog.addEventListener('close', done, { once: true }));
    return dialog.returnValue;
  },
  /** Play the scene's own win animation. */
  cheer: () => withScenes((Background) => Background.celebrate(theme().id)),
  /** Show the pop-up for a win. */
  won(S) {
    const st = Game.statsOf(S);
    $('won-note').textContent = [
      ...(S.daily
        ? [S.daily === Game.today() ? tr('won.daily') : tr('won.dailyOf', { date: shortDate(S.daily) })]
        : []),
      tr('won.score', { points: S.score, time: minutes(S.time), n: S.moves }),
      tr('won.count', { game: titleOf(Game.R, S.option), n: st.won, played: st.played }),
    ].join(' ');
    const open = document.querySelector('dialog[open]');
    if (!open) $('dlg-won').showModal();
    // (over Help, it waits until that's closed)
    else if (open === $('dlg-help'))
      open.addEventListener('close', () => page.playing() && Game.S === S && page.won(S), { once: true });
  },
};

// ---------------- the table's buttons ----------------
/** Makes a button's function do nothing while the cards are being dealt. */
const settled = (fn) => () => {
  if (!dealing()) fn();
};
$('btn-menu').addEventListener('click', toMenu);
// (only the last move, whatever the event says)
const undo = settled(() => Game.undo());
$('btn-undo').addEventListener('click', undo);
$('btn-hint').addEventListener('click', settled(Game.hint));
// (see askBack)
$('btn-back').addEventListener('click', () => $('dlg-back').close('back'));
$('btn-back-hint').addEventListener('click', () => $('dlg-back').close('hint'));
$('btn-finish').addEventListener('click', settled(Game.finish));
// New: what the pop-up says, and offers, depends on the game that's on the table
$('btn-new').addEventListener(
  'click',
  settled(() => {
    const { S } = Game;
    $('new-note').textContent = Game.inProgress() ? tr('new.loss') : '';
    document.querySelector('#dlg-new [data-deal="again"]').hidden = !S?.started;
    document.querySelector('#dlg-new [data-close]').textContent = tr(S?.won ? 'common.close' : 'new.keep');
    $('dlg-new').showModal();
  })
);
// the keys: ? for Help, and at the table Z (also with Ctrl), H, D and N to take a move back, for a hint, to draw and
// for a new game
addEventListener('keydown', (e) => {
  if (turning || document.querySelector('dialog[open]') || e.altKey) return;
  const key = e.key.toLowerCase();
  if (key === '?') openHelp();
  else if (screen !== 'table') return;
  else if (key === 'z') undo();
  else if (e.ctrlKey || e.metaKey) return;
  else if (key === 'h') settled(Game.hint)();
  else if (key === 'd') Game.drawFromDeck();
  else if (key === 'n') {
    $('btn-new').click();
    document.querySelector('#dlg-new .main').focus(); // (so Enter deals)
  }
});

// ---------------- the menu's buttons ----------------
$('btn-play').addEventListener('click', toTable);
$('btn-games').addEventListener('click', openPicker);
// Play in the picker: at the game that was chosen there
$('games-play').addEventListener('click', () => {
  $('dlg-games').close();
  toTable();
});
// every "?": the one on the menu and the one at the table open Help at the chosen game, and those in the picker
// each at its own
document.addEventListener('click', (e) => {
  const help = e.target.closest('[data-help]');
  if (help) openHelp(help.dataset.help || undefined);
});
let wantedDay = null; // the date of the Daily Deal that the player wants
/** From the menu: turn to a clear table, and deal it there. */
function startDaily() {
  if (turning) return;
  Game.dealNext('daily', wantedDay);
  toTable();
}
/** The Daily Deal of a date: go on with it if it's on the table, and ask first if another game would be lost. */
function playDaily(date) {
  wantedDay = date;
  if (Game.onTable(date)) toTable();
  else if (Game.inProgress()) $('dlg-daily').showModal();
  else startDaily();
}
$('btn-daily').addEventListener('click', () => playDaily(Game.today()));
// and those of other days (js/calendar.js)
makeCalendar(playDaily);
$('btn-calendar').addEventListener('click', openCalendar);
// the theme selector (in the app from Google Play with the price of All Themes)
$('btn-themes').addEventListener('click', () => {
  if (unlock) unlock.draw();
  openSelector();
});
// the statistics, as they are now
$('btn-stats').addEventListener('click', () => {
  drawStats();
  $('dlg-stats').showModal();
});
// everybody's
$('btn-global').addEventListener('click', async () => {
  const { openGlobal } = await import('./global-stats.js');
  openGlobal();
});
$('btn-reset').addEventListener('click', () => $('dlg-reset').showModal());
// yes, start them again from nothing
$('btn-reset-yes').addEventListener('click', () => {
  Game.resetStats();
  drawStats();
  updateMenu();
  $('dlg-reset').close();
});
// (the date on the Daily Deal, for a menu left open overnight)
document.addEventListener('visibilitychange', () => !document.hidden && screen === 'menu' && updateMenu());

// ---------------- pop-ups ----------------
// the buttons that deal: data-deal says which kind of game
for (const b of document.querySelectorAll('[data-deal]'))
  b.addEventListener('click', () => {
    b.closest('dialog').close();
    if (screen === 'table') Game.newGame(b.dataset.deal);
    else startDaily();
  });
for (const d of document.querySelectorAll('dialog')) {
  d.querySelector('[data-close]').addEventListener('click', () => d.close());
  // a tap outside closes it
  d.addEventListener('click', (e) => {
    const r = d.getBoundingClientRect();
    const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (e.target === d && !inside) d.close();
  });
}
// (the menu's card has a sound of its own)
document.addEventListener('click', (e) => e.target.closest('button:not(#menu-card)') && sound('tap'));

// ---------------- options ----------------
const settings = [...document.querySelectorAll('[data-setting]')];
// the options, with every switch as it's set
$('btn-options').addEventListener('click', () => {
  for (const el of settings) el.checked = Settings.get(el.dataset.setting);
  // when the device asks for less motion, that's how it is
  const motion = document.querySelector('[data-setting="reduceMotion"]');
  motion.checked = Motion.reduced;
  motion.disabled = Motion.system;
  $('motion-note').hidden = !Motion.system;
  $('dlg-options').showModal();
});
// what else to do after a setting changed
const AFTER = {
  winnable: Game.dealsChanged,
  baby: Game.dealsChanged,
  /** Light cards on dark themes. */
  lightCards: () => showTheme(),
  leftHanded: sizeBoard,
  reduceMotion: motionChanged,
  /** Turned off, what wasn't sent yet is never sent. */
  globalStats: () => Settings.get('globalStats') || forget(),
};
// a switch was turned: keep that, and do what comes with it
for (const el of settings)
  el.addEventListener('change', () => {
    const key = el.dataset.setting;
    Settings.set(key, el.checked);
    AFTER[key]?.();
  });

// the language: each by its own name
const languages = $('languages');
for (const [lang, name] of Object.entries(LANGUAGES))
  languages.append(Object.assign(new Option(name, lang), { lang }));
// another one was chosen
languages.addEventListener('change', async () => {
  const worked = await useLanguage(languages.value);
  languages.value = language();
  if (!worked) return say('say.noLanguage');
  Settings.set('language', language());
  keepLook();
  // what isn't marked as a text in the page is written again: the menu, the bar and the cards' names now, and the
  // picker and Help when they're opened
  updateMenu();
  page.update();
  sayWho();
  sizeBoard();
  $('game-list').replaceChildren();
  $('help-body').replaceChildren();
});

// ---------------- the backup (js/backup.js) ----------------
// save it, and say where it is
$('btn-save').addEventListener('click', async () => {
  try {
    const message = await saveBackup(version);
    if (message) say(message);
  } catch {
    say('say.backup.failed');
  }
});
let backup = null; // the one that was read, while the player is asked
$('btn-load').addEventListener('click', () => $('backup-file').click());
// a file was chosen: say what's in it, and ask before it takes the place of what's here
$('backup-file').addEventListener('change', async ({ target }) => {
  const [file] = target.files;
  if (!file) return;
  backup = await readBackup(file).catch(() => null);
  target.value = ''; // (or the same file couldn't be chosen again)
  if (!backup) return say('say.backup.wrong');
  const date = backup.saved?.toLocaleDateString(language(), { dateStyle: 'long' }) ?? '–';
  $('backup-text').textContent = tr('backup.text', { date });
  $('backup-won').textContent = tr('backup.won', { there: backup.won, here: wonHere() });
  $('dlg-backup').showModal();
});
// yes, load it
$('btn-backup-yes').addEventListener('click', () => {
  try {
    useBackup(backup);
  } catch {
    $('dlg-backup').close();
    say('say.backup.noRoom');
  }
});

// the version, from the top of index.html. (The beta says that it is one, as nothing else tells the two apart)
const { content: version } = document.querySelector('meta[name="version"]');
$('version').append(` ${version}${BETA ? ' beta' : ''}`);

// Google Play turns down apps with a way to donation links, also when they're a page or two away. GitHub, dannyhand.us and
// atmos.cards have some or lead there, so the app from Google Play has no link to those (Help and the privacy page neither).
if (PLAY_BUILD) {
  $('github-link').remove();
  $('site-link').remove();
  $('privacy-link').href += '?store';
  if (PLAY_GAMES_URL) $('banner').href = PLAY_GAMES_URL;
  else $('banner').remove(); // (css/game.css gives its room to the menu's card)
}
/** In the app from Google Play: say who made the game, after the version, in place of those links. */
const sayWho = () => PLAY_BUILD && ($('version').textContent = tr('options.versionBy', { version }));

// ---------------- the apps ----------------
/** The phone's Back: from the favorites to all of the themes, or close the pop-up on top, else go to the menu, and from there ask whether to leave. */
function goBack() {
  // (the one on top has the focus. It isn't always the last one in the page)
  const open = document.activeElement?.closest('dialog[open]') ?? document.querySelector('dialog[open]');
  if (open?.id === 'dlg-themes' && backToThemes()) return;
  if (open) open.close();
  else if (turning) return;
  else if (screen === 'table') toMenu();
  else $('dlg-exit').showModal();
}
/** Look for a new version, and show it if there is one. asked: did the player ask? Then say so if there's none, too. */
async function lookForUpdate(asked) {
  let found;
  try {
    const { findUpdate } = await import('./updates.js');
    found = await findUpdate(version, Native.platform);
  } catch {
    if (asked) say('say.noAnswer');
    return;
  }
  if (!found) {
    if (asked) say('say.newest');
    return;
  }
  // (at the start, the player may be somewhere else by now: then it's for the next time)
  if (!asked && !quiet()) return;
  $('update-text').textContent = tr('update.text', { tag: found.tag, here: version });
  $('btn-update-open').href = found.url; // (in the apps, a link to another site opens in the browser)
  $('dlg-update').showModal();
}
if (Native.isApp) {
  Native.onBack(goBack);
  $('btn-exit').addEventListener('click', () => Native.exit());
  $('updates').hidden = PLAY_BUILD;
  document.querySelector('.row:has([data-setting="vibration"])').hidden = Native.isDesktop; // (no computer can)
  $('btn-update').addEventListener('click', () => lookForUpdate(true));
  $('btn-update-open').addEventListener('click', () => $('dlg-update').close());
}

// ---------------- go ----------------
await useLanguage(pickLanguage(Settings.get('language')));
languages.value = language();
sayWho();
makeSelector(pickTheme, heartsChanged);
if (unlock)
  unlock.startUnlock({
    /** Have a look at a locked theme, or go back from it (null). */
    show(id) {
      looking = id;
      showTheme();
    },
    /** All Themes was bought: the player gets the theme that they wanted. */
    opened(id) {
      looking = null;
      takeLocksOff();
      if (id) pickTheme(id);
      else showTheme();
      say('say.unlocked');
    },
  });
await showTheme(500);
Game.start(page);
addEventListener('resize', sizeBoard);
screen = wanted(); // (the table, when the page was loaded again in the middle of a game)
SCREENS[screen].hidden = false;
SCREENS[screen].animate([{ opacity: 0 }, { opacity: 1 }], 250);
updateMenu();
page.update();
if (screen === 'table') Game.arrive();
else runMenu(true);
prepareNext();
startCounting();

// Has the player done anything since the page was opened, or since they came back to it?
let touched = false;
for (const type of ['pointerdown', 'keydown']) addEventListener(type, () => (touched = true), true);
document.addEventListener('visibilitychange', () => document.hidden && (touched = false));
/** May the page be loaded again now? On the menu it may, and at the table until somebody begins to play. */
const quiet = () =>
  (screen === 'menu' || !touched) && !turning && !document.querySelector('dialog[open], #board.winning');
// The game is saved on the device (js/offline.js), once everything is here and it has been up for a moment. Only on the
// website, as a change has to show at once where it's being worked on: to try it there, open the page with #saved.
// (The app has all of its files already.)
if ((location.protocol === 'https:' && !Native.isApp) || location.hash === '#saved') {
  /** Begin with that. (If it can't be had just now, then the next time.) */
  const save = () =>
    import('./offline.js').then(
      ({ saveGame }) => saveGame(quiet),
      () => {}
    );
  // (when it's saved already, it only looks for a new version, and the sooner that comes the better)
  const wait = navigator.serviceWorker?.controller ? 200 : 2000;
  scenes.catch(() => {}).then(() => setTimeout(() => whenIdle(save), wait));
}

// (a backup was just loaded: js/backup.js)
if (Store.get('loaded', false)) {
  Store.set('loaded', false);
  say('say.backup.loaded');
}
if (Native.isApp && !PLAY_BUILD && Settings.get('updateCheck')) setTimeout(lookForUpdate, 2500);

// for tests/ and tools/, only when the page is opened with #test
if (location.hash.startsWith('#test')) {
  const board = await import('./games/table.js');
  await scenes;
  window.game = {
    Game,
    page,
    Settings,
    Shuffle,
    THEMES,
    HANDMADE,
    pickTheme,
    showShuffle,
    dealing,
    board,
    tr,
  };
}
