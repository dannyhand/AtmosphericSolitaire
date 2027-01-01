// The game being played, whichever it is: choosing and dealing one, moves, undo, hints, finishing,
// winning and the statistics. What's allowed in it is up to the rules of the chosen game: R, one of
// those in js/games/index.js.
import { Store, Settings } from '../storage.js';
import { countEnd, countStart } from '../counting.js';
import { winShow, stopShow } from '../win-show.js';
import { sound, buzz } from '../sound.js';
import { Motion } from '../../themes/js/motion.js';
import { GAMES, KINDS, kindOf, optionOf, rulesOf } from './index.js';
import { copyOf, isWhole, make, noteOf, pastOf, samePlace, top } from './kit.js';
import { dailyDeal, prepareDeal, takeDeal, today } from './deals.js';
import { goOnWith, hintFor, lastSure, wayFrom } from './hints.js';
import {
  cardEls,
  slotEls,
  clearBoard,
  dealing,
  elementAt,
  endHint,
  flash,
  glint,
  isClear,
  listen,
  markPair,
  render,
  setGame,
  showHint,
} from './table.js';

export let R = GAMES[Settings.get('game')] ?? GAMES.klondike; // the rules of the game that's chosen
export let S = null; // the game (see js/games/kit.js), or null when there's none
let undos = []; // the positions before each move, to take it back...
let notes = null; // ...and what those moves were, from the deal on, to find them again another time. (null: not known)
let plan = null; // the moves that would finish the game by themselves
let finishing = 0; // the timer of the next of those moves, while they're being made
let shuffling = 0; // counts the deals asked for; the one being waited for, or 0
let deals = 0;
let coming = null; // the game to deal when the player gets to the table: what newGame() takes, as a list
let thinking = false; // about a hint
let doubted = false; // was the player told that there's no sure way to win?
let hopeless = false; // was no way to win found from any position in this game?
let hinted = null; // the last hint: { move, S, moves }, the game it's for and how many moves that had
let picked = null; // in the games with pairs: the first card of one, { src, mates }
let following = null; // what's still to be shown of the last move: { timer, show }
let preparing = 0; // the timer for working out a chosen game's deals
let page = null; // the page around the board: see `page` in js/app.js

// ---------------- statistics ----------------
/** The statistics before the first game. (streak: wins in a row) */
export const blank = () => ({
  played: 0,
  won: 0,
  streak: 0,
  bestStreak: 0,
  bestTime: null,
  bestMoves: null,
  bestScore: 0,
});
/** Statistics for every kind of game, with anything `saved` doesn't have yet at zero. */
const statsFrom = (saved) => ({
  ...Object.fromEntries(KINDS.map(({ kind }) => [kind, { ...blank(), ...saved?.[kind] }])),
  daily: { ...saved?.daily }, // date and kind -> the best score of that Daily Deal
});
export const stats = statsFrom(Store.get('stats', null));
/** The kind of game that a game is, as its statistics are called. */
const kindIs = (game) => kindOf(rulesOf(game), game.option ?? game.draw);
/** The statistics that a game counts for. */
export const statsOf = (game) => stats[kindIs(game)];
/** The same for Global Stats (js/counting.js): the game on the table is over, 'won' or 'left'. Only for one whose start was counted. */
function countGlobally(what) {
  if (S.counted) countEnd(what, kindIs(S), { ...S, ...S.counted });
}
/** Keep the statistics. */
const saveStats = () => Store.set('stats', stats);
/** Start the statistics again from zero. */
export function resetStats() {
  Object.assign(stats, statsFrom(null));
  saveStats();
  // the games in progress count from their win: they can't be won without being played
  for (const id in GAMES) {
    const game = startedGame(id);
    if (!game) continue;
    game.uncounted = true;
    if (id === R.id) save();
    else Store.set(keptAs(id), game);
  }
}

// ---------------- how things are ----------------
/** What a game is kept under. Each has a place of its own, so changing to another one loses nothing. */
export const keptAs = (id) => (id === 'klondike' ? 'game' : `game.${id}`);
/** Keep the game, to go on with it another time. */
const save = () => S && Store.set(keptAs(R.id), { ...S, notes, way: S.won ? null : wayFrom(R, S) });
/** The one that was kept for a game (its id), or null when there's none that can be gone on with. */
const keptGame = (id) => wholeGame(id, Store.get(keptAs(id), null));
/** What was kept for a game (its id), if it can be gone on with, or else null. */
export function wholeGame(id, game) {
  // (one of Klondike from before there were others doesn't say so)
  if (game?.tab && !game.game) Object.assign(game, { game: id, option: game.draw, down: [], cell: [] });
  return isWhole(GAMES[id], game) ? game : null;
}
/** What's chosen for a game: Spider's number of suits, for one. */
export const chosenFor = (rules = R) => optionOf(rules, Settings.get(rules.option?.setting));
/** Is there a move to take back? */
export const canUndo = () => undos.length > 0 && !S.won && !finishing;
/** Would the rest go by itself? */
export const canFinish = () => !!plan && !finishing && !S.won;
/** Is the game finishing by itself just now? */
export const isFinishing = () => !!finishing;
/** A game (by its id) that was started and isn't won yet, or null: the one on the table, or one that was kept. */
export function startedGame(id) {
  const game = id === R.id ? S : keptGame(id);
  return game?.started && !game.won ? game : null;
}
/** Is there one on the table? (Dealing another would lose it.) */
export const inProgress = () => !!startedGame(R.id);
/** Is there a game on the table, started or not? */
export const waiting = () => !!S && !S.won;
/** Is the Daily Deal of this date on the table? */
export const onTable = (date) => waiting() && S.daily === date;
/** Are there no moves left in this game, as far as its rules can say? */
const isOver = (game) => !!R.ends && (R.isOver?.(game) ?? !R.moves(game).length);
/** May the cards not be touched just now? (While they're being dealt, for one, or a complete run is leaving.) */
export const busy = () => !S || S.won || finishing || shuffling || coming || following || dealing();
/** The same for something that the player does now: a complete run that's still leaving keeps nobody waiting. */
function blocked() {
  catchUp();
  return busy();
}

// ---------------- choosing a game ----------------
/** Go to another game (its id). The one on the table is kept, to go on with later. */
export function choose(id) {
  if (id === R.id) return;
  leave();
  Settings.set('game', id);
  R = GAMES[id];
  setGame(R);
  bringBack();
  // (once the tap is over: it may choose something for this game too, that its cards don't suit)
  setTimeout(() => page.gameChosen(!!S));
  // (not for every game that the player only passes by)
  clearTimeout(preparing);
  preparing = setTimeout(prepareDeals, 300);
}
/** Choose something for this game, like Spider's number of suits. A deal of another kind that wasn't started yet is thrown away. */
export function chooseOption(value) {
  Settings.set(R.option.setting, value);
  dealsChanged();
}
/**
 * Bring back the game from last time, if there's one: started, or a deal that still suits the options. (A won game
 * was over when the player left it.)
 */
function bringBack() {
  const kept = keptGame(R.id);
  S = null;
  undos = [];
  notes = null;
  plan = null;
  doubted = hopeless = false;
  if (!kept || kept.won || !(kept.started || suits(kept))) return clearBoard();
  let way; // (the hints' way to win)
  ({ notes, way, ...S } = kept);
  if (way) goOnWith(R, S, way);
  undos = pastOf(R, S, notes).slice(-MOST);
  if (!S.moves) notes = [];
  else if (!undos.length) notes = null; // (it's from a version that didn't keep them)
  render(S, { instant: true });
}

// ---------------- dealing ----------------
/** Deal a deck, as a new game. daily: the date, for a Daily Deal. dealt: how the deck was chosen (see suits). */
function begin(deck, option, daily, dealt) {
  catchUp(true);
  stopShow();
  cardEls.forEach((el) => el.classList.remove('rest'));
  S = { ...R.newState(deck, option, daily), dealt };
  undos = [];
  notes = [];
  plan = null;
  doubted = hopeless = false;
  unpick();
  save();
  render(S, { deal: true });
  page.update();
  if (isOver(S)) page.say('say.noMoves'); // (it happens in Monte Carlo, when any deal will do)
}

/**
 * Deal a new game, once there's a deck for it. kind: 'new', 'again' (the same deal from
 * the start) or 'daily' (date: which day's, or else today's). When there can't be a Daily Deal, the player keeps the game that was there.
 */
export async function newGame(kind = 'new', date = today()) {
  if (finishing) return;
  const mine = (shuffling = ++deals);
  const option = kind === 'again' ? S.option : chosenFor();
  // say so when it takes a while, and again every now and then
  let slow = setTimeout(function tell() {
    if (shuffling !== mine) return;
    page.say('say.shuffling');
    slow = setTimeout(tell, 1700);
  }, 450);
  const dealt = kind === 'new' ? kindOfDeals() : kind;
  let deck;
  let daily = null;
  if (kind === 'again') ({ deck, daily } = S);
  else if (kind === 'daily') ({ deck, date: daily } = await dailyDeal(R, option, date));
  else deck = await takeDeal(dealt, R, option);
  if (deck && kind !== 'again') await page.readyToDeal();
  clearTimeout(slow);
  if (shuffling !== mine) return; // another was asked for meanwhile, or the player left
  shuffling = 0;
  if (!deck) {
    // (the solver failed. Any other deal wouldn't be the one that everybody gets that day)
    page.say('say.noDaily');
    return arrive();
  }
  // a game that's left counts as a loss
  if (inProgress()) {
    statsOf(S).streak = 0;
    saveStats();
    countGlobally('left');
  }
  if (kind !== 'again') page.newDeal();
  begin(deck, option, daily, dealt);
}

/** The kind of deals that the player wants: 'easy' (Baby Mode), 'winnable' or 'any'. */
const kindOfDeals = () => (Settings.get('baby') ? 'easy' : Settings.get('winnable') ? 'winnable' : 'any');
/** Have the slow deals worked out ahead: the next one of the kind that's chosen, and today's. */
export function prepareDeals() {
  prepareDeal(kindOfDeals(), R, chosenFor());
  dailyDeal(R, chosenFor());
}
/**
 * Does a deal that wasn't started yet suit what's chosen now? dealt: how its deck was chosen, as one of the kinds of
 * deals or because the player asked for it: 'daily', or 'again'. Those suit any kind.
 */
function suits({ option, dealt }) {
  if (option !== chosenFor()) return false;
  const kind = kindOfDeals();
  return kind === 'any' || [kind, 'easy', 'daily', 'again'].includes(dealt);
}
/** After choosing something else for this game, or another kind of deals: a deal that doesn't suit it any more is thrown away. */
export function dealsChanged() {
  prepareDeals();
  if (!S || S.started || suits(S)) return;
  S = null;
  Store.set(keptAs(R.id), null);
  clearBoard();
}

// ---------------- moves ----------------
const MOST = 300; // how many moves can be taken back
/**
 * Make a move ({ src, dst }, or { draw: true } for the deck), and everything that follows from one: turn up what's
 * uncovered, score it, keep it for undo, show it, and see whether the game is won.
 */
function play(move) {
  unpick();
  endHint();
  const before = copyOf(S);
  const { moved, turned, gone } = make(R, S, move); // (moved: without what follows from it)
  const inTurn = !!move.draw && before.stock.length - S.stock.length > 3; // a whole row goes one after another
  if (!S.started) {
    S.started = true;
    statsOf(S).played++;
    saveStats();
    if (countStart(kindIs(S))) S.counted = { hints: 0, undos: 0 }; // (how many there have been of these)
  }
  notes?.push(noteOf(move));
  undos.push(before);
  if (undos.length > MOST) undos.shift();
  if (R.isWon(S)) countWin();
  else save();
  const drawn = move.draw && before.stock.length;
  sound(drawn ? 'draw' : move.draw ? 'slide' : 'place');
  buzz(drawn ? 'flip' : 'place');
  // what comes after the cards are where they belong
  const then = () => {
    following = null;
    turned.forEach((c) => setTimeout(() => glint(c), 150));
    (R.news?.(S, before) ?? []).forEach((news) => page.say(...news));
    if (S.won) celebrate();
    else {
      lookAhead();
      if (isOver(S) && !isOver(before)) page.say('say.noMoves'); // (only once)
    }
    page.update();
  };
  if (!gone.length) {
    render(S, { inTurn });
    then();
  } else {
    // cards that leave the table do so when the move has landed, one by one
    render(moved, { inTurn });
    follow(inTurn ? 750 : 240, (atOnce) => {
      render(S, atOnce ? { instant: true } : { inTurn: [...gone, ...turned], step: 40 });
      buzz('place');
      follow(gone.length * 40 + 150, then);
    });
  }
  page.update();
}
/** Show the next part of a move after so many ms, with show(false), unless catchUp comes before that. */
function follow(ms, show) {
  following = { show, timer: setTimeout(() => show(false), Motion.reduced ? 0 : ms) };
}
/** Go on with all that was still to come of the last move. atOnce: without showing its cards on their way. */
function catchUp(atOnce = false) {
  while (following) {
    clearTimeout(following.timer);
    following.show(atOnce);
  }
}
/** Move the cards at src to dst (see js/games/kit.js), which must be allowed. */
export const move = (src, dst) => play({ src, dst });
/** Use the deck: draw from it, or deal a row, or whatever it's for in this game. */
export function drawFromDeck() {
  if (blocked() || !R.drawCards) return;
  const no = R.whyNotDraw(S);
  if (!no) return play({ draw: true });
  buzz('invalid');
  page.say(...no);
}
/** Take back the last move, or so many. The clock goes on. */
export function undo(count = 1) {
  // (what was still to come of the last move doesn't come any more: a complete run that's leaving turns round)
  const rest = following;
  following = null;
  if (busy() || !undos.length) return void (following = rest);
  clearTimeout(rest?.timer);
  unpick();
  endHint();
  const { time, uncounted, counted } = S;
  if (counted) counted.undos += count;
  const [back] = undos.splice(-count);
  S = { ...back, time, uncounted, counted, started: true };
  notes = notes && notes.slice(0, S.moves);
  doubted = false;
  sound('slide', { gain: 0.7 });
  save();
  render(S);
  lookAhead(false);
  page.update();
}

/** Where card c lies: { pile, i, j }, or null when it's in the deck. */
function placeOf(c) {
  for (const pile of ['tab', 'cell', 'found'])
    for (let i = 0; i < S[pile].length; i++) {
      const j = S[pile][i].indexOf(c);
      if (j >= 0) return { pile, i, j };
    }
  const j = S.waste.indexOf(c);
  return j < 0 ? null : { pile: 'waste', i: 0, j };
}
/** What comes along when card c is picked up: { src, cards }, or null when it can't be. */
function pick(c) {
  const src = placeOf(c);
  // (under the top card of any pile but a column, nothing can be picked up)
  if (!src || (src.pile !== 'tab' && c !== top(src.pile === 'waste' ? S.waste : S[src.pile][src.i])))
    return null;
  const cards = R.cardsAt(S, src);
  return cards.includes(c) ? { src, cards } : null;
}

// ---------------- tapping ----------------
/** No card is picked any more, as the first of a pair. */
function unpick() {
  if (picked) markPair(null);
  picked = null;
}
/** Take the card that was picked with card c, if they go together. Says whether they do. */
function pairWith(c) {
  const place = placeOf(c);
  const mate = picked?.mates.find((m) => m.pile === place?.pile && (m.i ?? 0) === place.i);
  if (!mate) return false;
  move(picked.src, mate);
  return true;
}
/** A card was tapped that the last hint showed: make that move. (Also by its goal, if that's a card to take too.) Says whether it did. */
function asHinted(place) {
  if (hinted?.S !== S || hinted.moves !== S.moves || hinted.move.draw) return false;
  const { src, dst } = hinted.move;
  const isIt = samePlace(place, src) && (src.pile !== 'tab' || place.j >= src.j);
  if (!isIt && !(R.choices && samePlace(place, dst))) return false;
  move(src, dst);
  return true;
}
/**
 * A card was tapped that can be picked up: it goes where the hint says, if that showed it, or else where it can by itself. It
 * glows when it can't go anywhere. In the games with pairs, it's picked first when it goes with more than one.
 */
function tap(src) {
  const [c] = R.cardsAt(S, src);
  if (pairWith(c) || asHinted(src)) return;
  const again = picked && picked.src.pile === src.pile && picked.src.i === src.i;
  unpick();
  if (again) return;
  const mates = R.choices?.(S, src);
  if (mates?.length > 1) {
    picked = { src, mates };
    sound('tap');
    return markPair(
      c,
      mates.map((m) => top(m.pile === 'waste' ? S.waste : S[m.pile][m.i]))
    );
  }
  const dst = R.autoTarget(S, src);
  if (dst) return move(src, dst);
  buzz('invalid');
  flash(...R.cardsAt(S, src).map((k) => cardEls[k]));
}
/** A card was tapped that can't be picked up: the second one of a pair, or it glows, and says why if there's a reason. */
function stuck(c) {
  if (pairWith(c)) return;
  const dst = placeOf(c);
  if (!dst || dst.pile === 'waste' || !cardEls[c].up || asHinted(dst)) return;
  // (one that lies under the very card it goes with)
  const src = R.choices && S.tab.map((_, i) => ({ pile: 'tab', i, j: 0 })).find((p) => R.legal(S, p, dst));
  if (src) return move(src, dst);
  const why = R.whyNotPick?.(S, dst);
  if (why) page.say(...why);
  buzz('invalid');
  flash(cardEls[c]);
}

// ---------------- finishing by itself ----------------
/** See whether the rest would go by itself, and with that option on, let it. */
function lookAhead(mayStart = true) {
  plan = S.won ? null : (R.finishPlan?.(S) ?? null);
  if (plan && mayStart && Settings.get('autoFinish')) finish();
}
/** Finish the game by itself, one card after another. */
export function finish() {
  if (blocked() || !plan) return;
  endHint();
  undos.push(copyOf(S));
  const steps = plan;
  plan = null;
  // the next step, or the celebration after the last
  const next = () => {
    const step = steps.shift();
    if (!step) {
      finishing = 0;
      celebrate();
      return page.update();
    }
    const before = copyOf(S);
    const { gone } = make(R, S, step);
    notes?.push(noteOf(step));
    if (R.isWon(S)) countWin();
    const pace = step.draw ? 60 : gone.length ? 600 : step.dst.pile === 'found' ? 85 : 260;
    finishing = setTimeout(next, pace);
    render(S, { inTurn: gone.length ? gone : false, step: 30 });
    page.update();
    (R.news?.(S, before) ?? []).forEach((news) => page.say(...news));
    sound(step.draw ? 'draw' : 'place', { throttle: 0.05, gain: 0.6 });
  };
  finishing = setTimeout(next, 0);
  page.update();
}

// ---------------- winning ----------------
/**
 * The game as the win show wants it: every card in S.found. It plays with 52 cards at most, as that's enough
 * to see: the others of a game with two decks fade away (css/games.css).
 */
function forShow() {
  let n = 0;
  const found = [...S.found, ...S.cell, ...S.tab, S.stock, S.waste].map((p) =>
    (n += p.length) <= 52 ? p : []
  );
  const shown = new Set(found.flat());
  cardEls.forEach((el, c) => el.classList.toggle('rest', !shown.has(c)));
  return { ...S, found, stock: [], waste: [], cell: S.cell.map(() => []), tab: S.tab.map(() => []) };
}
/**
 * The game is won: count that. (Together with the last move, before its cards have even landed: whoever closes the game
 * just then would find it complete the next time, but not won.)
 */
function countWin() {
  S.won = true;
  // (a point for every move under a game's par: see GAMES.md)
  S.score += Math.max(0, (R.par ?? 0) - S.moves);
  const st = statsOf(S);
  if (S.uncounted) st.played++;
  st.won++;
  st.streak++;
  st.bestStreak = Math.max(st.bestStreak, st.streak);
  st.bestTime = Math.min(st.bestTime ?? Infinity, S.time);
  st.bestMoves = Math.min(st.bestMoves ?? Infinity, S.moves);
  st.bestScore = Math.max(st.bestScore, S.score);
  if (S.daily) {
    const key = `${S.daily}-${kindOf(R, S.option)}`;
    stats.daily[key] = Math.max(stats.daily[key] ?? 0, S.score);
  }
  saveStats();
  countGlobally('won');
  save();
}
/** ...and celebrate it: the scene's own win animation, the win show and the pop-up. */
function celebrate() {
  buzz('win');
  page.cheer();
  const game = S;
  // (the last card lands first)
  setTimeout(() => {
    if (S !== game || !page.playing()) return;
    if (Motion.reduced) return page.won(S);
    winShow(forShow(), () => {
      page.cheer();
      page.won(S);
    });
  }, 500);
}

// ---------------- hints ----------------
/**
 * Show the next move of a way to win, or of one that helps when none is known (see js/games/hints.js). It stays lit until
 * the player picks up a card, uses the deck, or takes a move back.
 */
export async function hint() {
  if (blocked() || thinking) return;
  thinking = true;
  const asked = S;
  const { moves } = S;
  // does the player still wait for it? Not after going on, leaving, or opening a pop-up
  // (messages go in there, and a hint would be no use behind it)
  const wanted = () =>
    S === asked && S.moves === moves && !busy() && page.playing() && !document.querySelector('dialog[open]');
  const slow = setTimeout(() => wanted() && page.say('say.thinking'), 600);
  const { move, wins, lost } = await hintFor(R, S).finally(() => {
    clearTimeout(slow);
    thinking = false;
  });
  if (!wanted()) return;
  const why = move ? 'say.notSure' : !R.moves(S).length ? 'say.noMoves' : lost ? 'say.lost' : 'say.noHelp';
  if (!move) buzz('invalid');
  // without a sure way, the player may go back to where there was one (asked until they want a hint all the same, and again
  // when there was a sure way in between, or a move was taken back)
  if (!wins && undos.length && !hopeless && !(move && doubted)) {
    const count = undos.length;
    const back = lastSure(R, undos.slice()).then((n) => {
      if (S === asked) hopeless = n < 0;
      return n < 0 ? null : count - n;
    });
    const wish = await page.askBack(why, !!move, back);
    if (S !== asked || !page.playing()) return;
    if (wish === 'back') {
      undo(await back);
      // (and on from there, when the cards are back)
      return setTimeout(() => page.playing() && hint(), Motion.reduced ? 0 : 500);
    }
    if (wish !== 'hint') return;
  } else if (!move) {
    // point at what helps: taking a move back, or else another deal
    flash(document.getElementById(undos.length ? 'btn-undo' : 'btn-new'));
    return page.say(why);
  } else if (!wins && !doubted) page.say(why);
  doubted = !wins;
  hinted = { move, S, moves };
  if (S.counted) S.counted.hints++;
  if (move.draw) return showHint([S.stock.length ? cardEls[top(S.stock)] : slotEls.stock]);
  showHint(
    R.cardsAt(S, move.src).map((c) => cardEls[c]),
    elementAt(S, move.dst)
  );
}

// ---------------- starting up ----------------
/** Start: listen to the board, run the clock, and bring back the game from last time. Called once. */
export function start(thePage) {
  page = thePage;
  listen({
    busy: blocked,
    pick,
    tap,
    stuck,
    stock: drawFromDeck,
    // a dragged card goes to the first place that's allowed, or back
    drop(src, places) {
      const dst = places.find((d) => R.legal(S, src, d));
      if (dst) move(src, dst);
      else render(S);
    },
  });
  // the clock, which only runs while the game is being played
  setInterval(() => {
    if (!inProgress() || !page.playing() || document.hidden || document.querySelector('dialog[open]')) return;
    S.time++;
    if (S.time % 5 === 0) save();
    page.update();
  }, 1000);
  addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', () => document.hidden && save());
  setGame(R);
  prepareDeals();
  bringBack();
}

/** Have a new game of this kind dealt when the player gets to the table. */
export function dealNext(...what) {
  coming = what;
  clearBoard();
}
/** The player has come to the table: carry on, or deal a game. */
export function arrive() {
  const what = coming;
  coming = null;
  if (what || !waiting()) return newGame(...(what ?? []));
  if (isClear()) render(S, { instant: true });
  lookAhead();
  page.update();
}
/** ...and has left it for the menu, at any moment: a deal that was on its way is called off. */
export function leave() {
  shuffling = 0;
  coming = null;
  catchUp(true);
  clearTimeout(finishing); // (it goes on when the player comes back)
  finishing = 0;
  unpick();
  endHint();
  save();
  stopShow();
  if (S?.won) clearBoard();
}
export { today };
