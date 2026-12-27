// The game being played: dealing, moves, undo, hints, finishing, winning and the
// statistics. The rules are in rules.js and what's on the screen in board.js;
// this joins them up and tells the page (js/app.js) what to show through `page`.
import { Store, Settings } from './storage.js';
import * as R from './rules.js';
import { ask, dailyDeal, prepareDeal, takeDeal, today } from './deals.js';
import { cardEls, slotEls, clearBoard, dealing, flash, glint, isClear, listen, render } from './board.js';
import { winShow, stopShow } from './win-show.js';
import { sound, buzz } from './sound.js';
import { Motion } from '../themes/js/motion.js';

const { top } = R;
export let S = null; // the game (see newState in rules.js), or null when there's none
let undos = [];
let plan = null; // the moves that would finish the game by themselves
let finishing = 0; // the timer of the next of those moves, while they're being made
let shuffling = 0; // counts the deals asked for; the one being waited for, or 0
let deals = 0;
let coming = null; // the kind of game to deal when the player gets to the table
let thinking = false;
let page = null; // the page around the board: see `page` in js/app.js

// ---------------- statistics ----------------
/** The statistics before the first game. (streak: wins in a row) */
const blank = () => ({
  played: 0,
  won: 0,
  streak: 0,
  bestStreak: 0,
  bestTime: null,
  bestMoves: null,
  bestScore: 0,
});
/** Statistics, with anything `saved` doesn't have yet at zero. */
const statsFrom = (saved) => ({
  1: { ...blank(), ...saved?.[1] },
  3: { ...blank(), ...saved?.[3] },
  daily: { ...saved?.daily }, // date and draw -> the best score of that Daily Deal
});
export const stats = statsFrom(Store.get('stats', null));
/** Keep the statistics. */
const saveStats = () => Store.set('stats', stats);
/** Start the statistics again from zero. */
export function resetStats() {
  Object.assign(stats, statsFrom(null));
  saveStats();
  // the game in progress counts from its win: it can't be won without being played
  if (inProgress()) S.uncounted = true;
  save();
}

// ---------------- how things are ----------------
/** Keep the game, to go on with it another time. */
const save = () => S && Store.set('game', S);
/** Is there a move to take back? */
export const canUndo = () => undos.length > 0 && !S.won && !finishing;
/** Would the rest go by itself? */
export const canFinish = () => !!plan && !finishing && !S.won;
/** Is the game finishing by itself just now? */
export const isFinishing = () => !!finishing;
/** Is there a game that was started and isn't won? (Dealing another one would lose it.) */
export const inProgress = () => !!S && S.started && !S.won;
/** Is there a game on the table, started or not? */
export const waiting = () => !!S && !S.won;
/** May the cards not be touched just now? */
const busy = () => !S || S.won || finishing || shuffling || coming || dealing();

// ---------------- dealing ----------------
/** Deal a deck, as a new game. daily: the date, for a Daily Deal. */
function begin(deck, draw, daily) {
  stopShow();
  S = R.newState(deck, draw, daily);
  undos = [];
  plan = null;
  save();
  render(S, { deal: true });
  page.update();
}

/**
 * Deal a new game, once there's a deck for it. kind: 'new', 'again' (the same deal from
 * the start) or 'daily'.
 */
export async function newGame(kind = 'new') {
  if (finishing) return;
  const mine = (shuffling = ++deals);
  const draw = kind === 'again' ? S.draw : Settings.get('draw');
  let slow = setTimeout(function tell() {
    if (shuffling !== mine) return;
    page.say('Shuffling…');
    slow = setTimeout(tell, 1700);
  }, 450);
  let deck;
  let daily = null;
  if (kind === 'again') ({ deck, daily } = S);
  else if (kind === 'daily') {
    const d = await dailyDeal(draw);
    deck = d.deck ?? R.newDeck();
    daily = d.deck ? d.date : null;
  } else deck = await takeDeal(kindOfDeals(), draw);
  if (kind !== 'again') await page.readyToDeal();
  clearTimeout(slow);
  if (shuffling !== mine) return; // another was asked for meanwhile, or the player left
  shuffling = 0;
  // a game that's left counts as a loss
  if (inProgress()) {
    stats[S.draw].streak = 0;
    saveStats();
  }
  if (kind !== 'again') page.newDeal();
  begin(deck, draw, daily);
}

/** The kind of deals that the player wants: 'easy' (Baby Mode), 'winnable' or 'any'. */
const kindOfDeals = () => (Settings.get('baby') ? 'easy' : Settings.get('winnable') ? 'winnable' : 'any');
/** Have the slow deals worked out ahead: the next one of the kind that's chosen, and today's. */
export function prepareDeals() {
  prepareDeal(kindOfDeals(), Settings.get('draw'));
  dailyDeal(Settings.get('draw'));
}
/** After changing Draw 1 or 3, or the kind of deals: a game not started yet is thrown away. */
export function dealsChanged() {
  prepareDeals();
  if (!S || S.started) return;
  S = null;
  Store.set('game', null);
  clearBoard();
}

// ---------------- moves ----------------
/**
 * Make a move, and everything that follows from one: score it, turn up what's uncovered,
 * keep it for undo, show it, and see whether the game is won. change() makes the move
 * itself, and says { sound, src, dst, card }: what it sounds like, and what went where.
 */
function play(change) {
  const before = JSON.stringify(S);
  const lengths = S.found.map((f) => f.length);
  const how = change();
  const turned = R.turnUp(S);
  if (how.dst) R.scoreMove(S, how.src, how.dst, how.card, turned.length);
  S.moves++;
  if (!S.started) {
    S.started = true;
    stats[S.draw].played++;
    saveStats();
  }
  undos.push(before);
  if (undos.length > 300) undos.shift();
  save();
  render(S);
  sound(how.sound);
  buzz(how.sound === 'draw' ? 'flip' : 'place');
  turned.forEach((c) => setTimeout(() => glint(c), 150));
  tellSuits(lengths);
  if (R.isWon(S)) win();
  else lookAhead();
  page.update();
}
/** Say which suits have just been completed. lengths: how many cards the foundations had before. */
function tellSuits(lengths) {
  S.found.forEach((f, i) => f.length === 13 && lengths[i] < 13 && page.say(`${R.SUITS[i]} complete`));
}
/** Move the cards at src to dst (see rules.js), which must be allowed. */
export const move = (src, dst) =>
  play(() => {
    const card = R.cardsAt(S, src)[0];
    R.moveCards(S, src, dst);
    return { sound: 'place', src, dst, card };
  });
/** Draw from the deck, or turn the drawn cards over again when it's empty. */
export function drawFromDeck() {
  if (busy() || (!S.stock.length && !S.waste.length)) return;
  play(() => {
    const again = !S.stock.length;
    R.drawCards(S);
    return { sound: again ? 'slide' : 'draw' };
  });
}
/** Take back the last move. The clock goes on. */
export function undo() {
  if (busy() || !undos.length) return;
  const { time, uncounted } = S;
  S = { ...JSON.parse(undos.pop()), time, uncounted, started: true };
  sound('slide', { gain: 0.7 });
  save();
  render(S);
  lookAhead(false);
  page.update();
}

/** Which pile a card is in, if it can be picked up: { src, cards }. */
function pick(c) {
  let src = null;
  S.tab.forEach((t, i) => {
    const j = t.indexOf(c);
    if (j >= 0 && S.up[c]) src = { pile: 'tab', i, j };
  });
  if (top(S.waste) === c) src = { pile: 'waste', i: 0 };
  S.found.forEach((f, i) => top(f) === c && (src = { pile: 'found', i }));
  return src && { src, cards: R.cardsAt(S, src) };
}

// ---------------- finishing by itself ----------------
/** See whether the rest would go by itself, and with that option on, let it. */
function lookAhead(mayStart = true) {
  plan = S.won ? null : R.finishPlan(S);
  if (plan && mayStart && Settings.get('autoFinish')) finish();
}
/** Finish the game by itself, one card after another. */
export function finish() {
  if (busy() || !plan) return;
  undos.push(JSON.stringify(S));
  const steps = plan;
  plan = null;
  // the next step, or the win after the last
  const next = () => {
    const step = steps.shift();
    if (!step) {
      finishing = 0;
      win();
      return page.update();
    }
    const lengths = S.found.map((f) => f.length);
    if (step.draw) R.drawCards(S);
    else {
      const card = R.cardsAt(S, step.src)[0];
      R.moveCards(S, step.src, step.dst);
      R.scoreMove(S, step.src, step.dst, card, 0);
    }
    S.moves++;
    finishing = setTimeout(next, step.draw ? 60 : 85);
    render(S);
    page.update();
    tellSuits(lengths);
    sound(step.draw ? 'draw' : 'place', { throttle: 0.05, gain: 0.6 });
  };
  finishing = setTimeout(next, 0);
  page.update();
}

// ---------------- winning ----------------
/** The game is won: count it, then the scene's own win animation, the win show and the pop-up. */
function win() {
  S.won = true;
  const st = stats[S.draw];
  if (S.uncounted) st.played++;
  st.won++;
  st.streak++;
  st.bestStreak = Math.max(st.bestStreak, st.streak);
  st.bestTime = Math.min(st.bestTime ?? Infinity, S.time);
  st.bestMoves = Math.min(st.bestMoves ?? Infinity, S.moves);
  st.bestScore = Math.max(st.bestScore, S.score);
  if (S.daily) {
    const key = `${S.daily}-${S.draw}`;
    stats.daily[key] = Math.max(stats.daily[key] ?? 0, S.score);
  }
  saveStats();
  save();
  buzz('win');
  page.cheer();
  const game = S;
  // (the last card lands first)
  setTimeout(() => {
    if (S !== game || !page.playing()) return;
    if (Motion.reduced) return page.won(S);
    winShow(S, () => {
      page.cheer();
      page.won(S);
    });
  }, 500);
}

// ---------------- hints ----------------
/** Show the next move of a way to win, or a sensible one when none was found in time. */
export async function hint() {
  if (busy() || thinking) return;
  thinking = true;
  const slow = setTimeout(() => page.say('Thinking…'), 600);
  // where every card is, to see whether anything moved meanwhile
  const cards = () => JSON.stringify([S.tab, S.waste, S.stock, S.found]);
  const asked = cards();
  const path = await ask('hint', {
    tab: S.tab,
    down: S.tab.map((t) => t.filter((c) => !S.up[c]).length),
    stock: S.stock,
    waste: S.waste,
    found: S.found.map((f) => f.length),
    mode: S.draw,
  });
  clearTimeout(slow);
  thinking = false;
  if (busy() || !page.playing() || cards() !== asked) return; // the player went on, or left, meanwhile
  const h = (path?.length && fromSolver(path[0])) || sensible();
  if (!h) {
    buzz('invalid');
    return page.say('No moves left');
  }
  if (h.stock) return flash(S.stock.length ? cardEls[top(S.stock)] : slotEls.stock);
  flash(...h.cards.map((c) => cardEls[c]));
  const { pile, i } = h.dst;
  const goal = (pile === 'found' ? S.found : S.tab)[i];
  setTimeout(
    () => flash(goal.length ? cardEls[top(goal)] : slotEls[(pile === 'found' ? 'f' : 't') + i]),
    250
  );
}
/** One of the solver's moves (undoLog in solver.js) as something to show: { cards, dst }, or { stock: true }. */
function fromSolver(m) {
  if (m[0] === 'tf') return { cards: [m[2]], dst: { pile: 'found', i: R.suitOf(m[2]) } };
  if (m[0] === 'tt') return { cards: S.tab[m[1]].slice(-m[3]), dst: { pile: 'tab', i: m[2] } };
  // a drawn card: its place counted through the drawn cards, then the deck
  const c = S.waste.concat(S.stock.slice().reverse())[m[1] - 1];
  if (top(S.waste) !== c) return { stock: true };
  return { cards: [c], dst: m[0] === 'wf' ? { pile: 'found', i: R.suitOf(c) } : { pile: 'tab', i: m[3] } };
}
/** A move that makes sense, without looking further: to a foundation, else a column, else the deck. */
function sensible() {
  const from = [];
  if (S.waste.length) from.push({ pile: 'waste', i: 0 });
  S.tab.forEach((t, i) => {
    const j = t.findIndex((c) => S.up[c]);
    if (j < 0) return;
    from.push({ pile: 'tab', i, j });
    if (t.length - 1 > j) from.push({ pile: 'tab', i, j: t.length - 1 });
  });
  // the first card that can go to one of these piles
  const goes = (pile) => {
    for (const src of from) {
      const dst = R.autoTarget(S, src);
      // (moving part of a column to another uncovers nothing)
      const idle = pile === 'tab' && src.pile === 'tab' && src.j > 0 && S.up[S.tab[src.i][src.j - 1]];
      if (dst?.pile === pile && !idle) return { cards: R.cardsAt(S, src), dst };
    }
    return null;
  };
  return goes('found') || goes('tab') || (S.stock.length || S.waste.length ? { stock: true } : null);
}

// ---------------- starting up ----------------
/** Start: listen to the board, run the clock, and bring back the game from last time. Called once. */
export function start(thePage) {
  page = thePage;
  listen({
    busy,
    pick,
    stock: drawFromDeck,
    // a tapped card goes where it can by itself, and glows when it can't go anywhere
    tap(src) {
      const dst = R.autoTarget(S, src);
      if (dst) return move(src, dst);
      buzz('invalid');
      flash(...R.cardsAt(S, src).map((c) => cardEls[c]));
    },
    // a dragged one goes to the first place that's allowed, or back
    drop(src, places) {
      const dst = places.find((d) => R.legal(S, src, d));
      if (dst) move(src, dst);
      else render(S);
    },
  });
  setInterval(() => {
    if (!inProgress() || !page.playing() || document.hidden || document.querySelector('dialog[open]')) return;
    S.time++;
    if (S.time % 5 === 0) save();
    page.update();
  }, 1000);
  addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', () => document.hidden && save());
  prepareDeals();

  // a won game was over when the page closed
  const saved = Store.get('game', null);
  if (saved?.tab?.length === 7 && !saved.won) {
    S = saved;
    render(S, { instant: true });
  }
}

/** Have a new game of this kind dealt when the player gets to the table. */
export function dealNext(kind) {
  coming = kind;
  clearBoard();
}
/** The player has come to the table: carry on, or deal a game. */
export function arrive() {
  const kind = coming;
  coming = null;
  if (kind || !waiting()) return newGame(kind ?? 'new');
  if (isClear()) render(S, { instant: true });
  lookAhead();
  page.update();
}
/** ...and has left it for the menu, at any moment: a deal that was on its way is called off. */
export function leave() {
  shuffling = 0;
  coming = null;
  clearTimeout(finishing); // (it goes on when the player comes back)
  finishing = 0;
  save();
  stopShow();
  if (S?.won) clearBoard();
}
export { today };
