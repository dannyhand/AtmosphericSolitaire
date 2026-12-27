// Spider, with two decks: ten columns, and eight runs from king to ace to complete. It's
// played with one, two or four suits. The fewer there are, the easier it is.
import * as K from './kit.js';
import { top, suitOf, rankOf } from './kit.js';

export { moveCards, inOrder as also } from './kit.js';
export const id = 'spider';
export const name = 'Spider';
export const about = 'Build long runs in one suit';
export const intro =
  'Long runs of cards, and two decks to make them with. It takes its time: gentle with one suit, hard with four.';
export const how = [
  [
    'Goal',
    'Build eight runs from king down to ace, each in one suit. A complete run leaves the table by itself.',
  ],
  [
    'Columns',
    'Any card can go on one that’s one higher, whatever the suits. But only cards of the same suit move together.',
  ],
  ['Empty columns', 'Any card or run can go there.'],
  ['Hidden cards', 'They turn up as soon as nothing lies on them.'],
  [
    'The deck',
    'Tap it to give every column one more card. You can do that five times, but not while a column is empty.',
  ],
  [
    'Suits',
    'One suit is a gentle start. Two take some planning, and four are hard. You choose them under Games.',
  ],
  [
    'Points',
    '130 for a complete run, and 5 for each hidden card that turns up. When you win, each move under 300 earns one more.',
  ],
  ['Tip', 'Build in one suit where you can, and use empty columns to sort out the others.'],
];
export const option = {
  setting: 'suits',
  name: 'Suits',
  first: 1,
  values: { 1: '1 suit', 2: '2 suits', 4: '4 suits' },
};

// for the table (table.js) and the game (play.js)
export const par = 300; // a win in fewer moves than this earns a point for each one saved
export const ghosts = 'crown'; // what shows where a complete run goes
export const late = true; // the cards are dealt face down, and the top ones turned over at the end
export const tightest = 6; // how far apart the cards of a very long column still are, in points

const RUNS = 8;
const SUITS = { 1: [2], 2: [1, 2], 4: [0, 1, 2, 3] };
/** The cards it's played with: always 104, whatever the number of suits. */
export const pack = (suits) => K.cardsOf(SUITS[suits], RUNS / suits);

/** A game just dealt from `deck`: 54 cards in ten columns, with the last of each face up. */
export function newState(deck, suits = option.first, daily = null) {
  const S = K.undealt(id, deck, suits, daily);
  K.dealColumns(S, [6, 6, 6, 6, 5, 5, 5, 5, 5, 5], [5, 5, 5, 5, 4, 4, 4, 4, 4, 4]);
  S.found = K.empties(RUNS);
  return S;
}

// ---------------- the rules ----------------
/** Where the run at the end of column i starts: its last cards that go down one by one in one suit. */
export function runStart(S, i) {
  const t = S.tab[i];
  let j = t.length - 1;
  while (j > S.down[i] && suitOf(t[j - 1]) === suitOf(t[j]) && rankOf(t[j - 1]) === rankOf(t[j]) + 1) j--;
  return j;
}
/** The cards that move together from src: the end of a column as far as it's one run, or none. */
export const cardsAt = (S, { pile, i, j }) =>
  pile === 'tab' && S.tab[i].length && j >= runStart(S, i) ? S.tab[i].slice(j) : [];

/** May the cards at src go to dst? */
export function legal(S, src, dst) {
  const cards = cardsAt(S, src);
  if (!cards.length || dst.pile !== 'tab' || dst.i === src.i) return false;
  const t = S.tab[dst.i];
  return !t.length || rankOf(top(t)) === rankOf(cards[0]) + 1;
}

/** Where the cards at src go by themselves when they're tapped, or null: where they make the longest run. */
export function autoTarget(S, src) {
  const cards = cardsAt(S, src);
  if (!cards.length) return null;
  const suit = suitOf(cards[0]);
  let best = null;
  for (const i of K.columnsAfter(S, src.i)) {
    if (!S.tab[i].length || !legal(S, src, { pile: 'tab', i })) continue;
    const run = suitOf(top(S.tab[i])) === suit ? S.tab[i].length - runStart(S, i) : 0;
    if (!best || run > best.run) best = { pile: 'tab', i, run };
  }
  if (best) return { pile: 'tab', i: best.i };
  // an empty column, unless they have one to themselves already
  const i = K.emptyColumn(S);
  return i >= 0 && src.j > 0 ? { pile: 'tab', i } : null;
}

/** Why the deck can't be used now, to tell the player, or null when it can. */
export function whyNotDraw(S) {
  if (!S.stock.length) return 'No cards left in the deck';
  // (with fewer cards on the table than columns, they can't all be filled)
  const enough = S.tab.flat().length >= S.tab.length;
  return enough && K.emptyColumn(S) >= 0 ? 'Fill the empty columns first' : null;
}
/** Give every column a card from the deck. */
export function drawCards(S) {
  const cards = S.stock.slice(-S.tab.length).reverse();
  S.stock = S.stock.slice(0, -S.tab.length);
  S.tab = S.tab.map((t, i) => (i < cards.length ? [...t, cards[i]] : t));
}

/**
 * What follows from a move by itself: complete runs leave the table (gone: their cards, ace first),
 * and hidden cards that lie on top now are turned up (turned).
 */
export function settle(S) {
  const gone = [];
  S.tab.forEach((t, i) => {
    if (t.length < 13 || rankOf(top(t)) > 1 || t.length - runStart(S, i) < 13) return;
    const run = t.slice(-13).reverse();
    S.found[S.found.findIndex((f) => !f.length)] = run;
    S.tab[i] = t.slice(0, -13);
    gone.push(...run);
  });
  return { turned: K.turnUp(S), gone };
}
/** Score a move: 5 for a hidden card turned up, and 10 for each card of a run that's done. */
export const scoreMove = (S, src, dst, card, turned, gone = []) => (S.score += turned * 5 + gone.length * 10);
/** Is every run complete? */
export const isWon = (S) => S.found.every((f) => f.length);
/** What to say about a run that has just been completed. before: the game as it was before the move. */
export function news(S, before) {
  // how many runs are still to come
  const left = (game) => game.found.filter((f) => !f.length).length;
  if (!left(S) || left(S) === left(before)) return [];
  return [left(S) === 1 ? 'One run to go' : `${left(S)} runs to go`];
}

/**
 * The moves that finish the game by themselves, or null when it can't yet: with every column down to
 * one run, they only have to be laid on each other.
 */
export function finishPlan(S) {
  if (S.stock.length || S.down.some(Boolean) || isWon(S)) return null;
  if (S.tab.some((t, i) => t.length && runStart(S, i) > 0)) return null;
  const sim = K.copyOf(S);
  const steps = [];
  while (!isWon(sim)) {
    // a run that goes on another one of its suit
    const from = sim.tab.map((t, i) => ({ pile: 'tab', i, j: 0 })).filter(({ i }) => sim.tab[i].length);
    const step = from
      .map((src) => ({ src, dst: autoTarget(sim, src) }))
      .find(({ src, dst }) => dst && suitOf(top(sim.tab[dst.i])) === suitOf(sim.tab[src.i][0]));
    if (!step) return null;
    steps.push(step);
    K.moveCards(sim, step.src, step.dst);
    settle(sim);
  }
  return steps;
}

// ---------------- for hints, easy deals and the solver ----------------
/** The moves worth trying, the most promising first: { src, dst }, or { draw: true } for the deck. */
export function moves(S) {
  const best = []; // makes a run longer
  const good = []; // turns up a hidden card, or empties a column
  const rest = [];
  const empty = K.emptyColumn(S);
  const starts = S.tab.map((t, i) => (t.length ? runStart(S, i) : 0));
  S.tab.forEach((t, i) => {
    for (let j = starts[i]; j < t.length; j++) {
      const whole = j === starts[i];
      const src = { pile: 'tab', i, j };
      const frees = whole && j === S.down[i];
      S.tab.forEach((u, k) => {
        if (k === i || !u.length || rankOf(top(u)) !== rankOf(t[j]) + 1) return;
        const same = suitOf(top(u)) === suitOf(t[j]);
        // (part of a run only moves to become part of a longer one)
        if (!whole && (!same || u.length - starts[k] <= j - starts[i])) return;
        (same ? best : frees ? good : rest).push({ src, dst: { pile: 'tab', i: k } });
      });
      if (whole && empty >= 0 && j > 0) rest.push({ src, dst: { pile: 'tab', i: empty } });
    }
  });
  const all = [...best, ...good, ...rest];
  if (!whyNotDraw(S)) all.push({ draw: true });
  return all;
}
/**
 * How far a position is from being won, to try the nearest ones first: the lower the better. (The numbers were found
 * by trying many on a few hundred deals. A card on one of another suit counts for more than one that's out of order:
 * it looks tidy, but it's in the way.)
 */
export function rate(S) {
  let far = 0;
  S.tab.forEach((t, i) => {
    if (!t.length) return (far -= 6);
    if (S.down[i]) far += S.down[i] * 7.5 + 2;
    for (let j = S.down[i] + 1; j < t.length; j++) {
      const step = rankOf(t[j - 1]) - rankOf(t[j]);
      if (step !== 1) far += step > 0 ? 1.5 : 2.5;
      else far += suitOf(t[j - 1]) === suitOf(t[j]) ? -0.5 : 9;
    }
    // (a king at the start of a column is where it belongs)
    if (!S.down[i] && rankOf(t[0]) === 13) far -= 2.5;
  });
  return far - 50 * S.found.filter((f) => f.length).length;
}
/** Which part of the game this is: how often the deck can still be used. The solver works on all of them in turn. */
export const stage = (S) => S.stock.length / 10;
/**
 * How many positions the solver may try for a job (js/games/jobs.js). With four suits it takes longer to find a way,
 * and an easy deal is one where it hardly has to look: no simple player wins those.
 */
export const budget = (job, suits) =>
  suits === 4 ? { winnable: 15000, daily: 30000, hint: 30000, easy: 3000 }[job] : undefined;
// The deals that stand in when the solver isn't ready in time (js/games/deals.js), as with four suits it takes too long
// to find one on the spot. They're seeds for the shuffle, from tools/Claude/spare-deals.mjs.
export const spares = {
  4: [
    19, 26, 75, 87, 135, 148, 158, 179, 183, 186, 198, 219, 236, 241, 261, 279, 299, 324, 336, 353, 365, 404,
    409, 410, 496, 519, 526, 527, 532, 561, 595, 615, 620, 650, 674, 678, 686, 693, 749, 751,
  ],
};

// ---------------- where the piles lie ----------------
/** How big the board is at least: [wide, high], in points. */
export const size = { tall: [455, 480], wide: [567, 360] };
/** Where everything goes (see kit.js): the complete runs and the deck above the columns, or beside them. */
export function layout(space) {
  const y = K.firstRow(space);
  const [width] = size[space.wide ? 'wide' : 'tall'];
  const far = width - 3 - K.CW; // where a card at the right edge is
  const bottom = space.high - space.below;
  if (space.wide)
    return {
      width,
      bottom,
      tab: K.places(10, (i) => ({ x: 59 + i * 45, y })),
      found: K.places(RUNS, (i) => ({ x: space.left ? far : 3, y: y + i * 24, z: i * 13 })),
      stock: { x: space.left ? 3 : far, y, dy: 9, each: 10 },
    };
  return {
    width,
    bottom,
    tab: K.places(10, (i) => ({ x: K.col(i), y: y + K.CH + 12 })),
    fan: { up: 25, down: 10 },
    found: K.places(RUNS, (i) => ({ x: (space.left ? far - 7 * 24 : 3) + i * 24, y, z: i * 13 })),
    stock: { x: space.left ? 3 : far - 36, y, dx: 9, each: 10 },
  };
}
