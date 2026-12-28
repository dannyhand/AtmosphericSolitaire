// Checks the games in js/games/ without a browser: their rules, the solver, the deals, and where the
// cards go at every screen size.
//   node tests/games.mjs                 all of them
//   node tests/games.mjs spider golf     only these
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { GAMES, KINDS, kindOf, optionOf, rulesOf } from '../js/games/index.js';
import * as K from '../js/games/kit.js';
import { after, isEasy, search, solve } from '../js/games/solver.js';
import { doJob, spareDeck } from '../js/games/jobs.js';
import { hintFor } from '../js/games/hints.js';
import { dailyDeal } from '../js/games/deals.js';
import { blindWin, solveDeck } from '../js/solver.js';
import { arrange, fit, hiddenIn, sidePlaces } from '../js/games/arrange.js';
import ENGLISH from '../js/i18n/en-US.js';

const asked = process.argv.slice(2);
const kinds = KINDS.filter(({ R }) => !asked.length || asked.includes(R.id));
assert(kinds.length, `there's no game called ${asked}`);

let seed = 1;
/** Random numbers that are the same in every run, so that a problem comes back when the test is run again. */
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
/** One of a list, by chance. */
const any = (list) => list[Math.floor(random() * list.length)];

/** A game that's like R but for `more`, under an id that isn't among the real ones. */
function fake(id, R, more) {
  const game = { ...R, id, ...more };
  // (only for whoever looks for it by that id)
  Object.defineProperty(GAMES, id, { value: game, enumerable: false, configurable: true });
  return game;
}

// ---------------- the rules ----------------
/** Every place that cards can come from or go to. */
const placesOf = (S) => [
  ...S.tab.flatMap((t, i) => [...t.keys(), ...(t.length ? [] : [0])].map((j) => ({ pile: 'tab', i, j }))),
  ...S.found.map((_, i) => ({ pile: 'found', i })),
  ...S.cell.map((_, i) => ({ pile: 'cell', i })),
  { pile: 'waste', i: 0 },
];
/** Every move that the rules allow, whether it makes sense or not. */
function allMoves(R, S) {
  const from = placesOf(S).filter((src) => K.pileAt(S, src).length);
  // (of a column, any of its cards is the same place to go to)
  const to = placesOf(S).filter(
    (dst) => dst.pile !== 'tab' || dst.j === Math.max(0, S.tab[dst.i].length - 1)
  );
  return from.flatMap((src) => to.filter((dst) => R.legal(S, src, dst)).map((dst) => ({ src, dst })));
}
/** What must be true of any game at any moment. */
function checkGame(R, S, kind) {
  const all = [S.stock, S.waste, ...S.tab, ...S.cell, ...S.found].flat();
  assert.deepEqual(
    all.slice().sort((a, b) => a - b),
    S.deck.slice().sort((a, b) => a - b),
    `${kind}: every card is there once`
  );
  S.tab.forEach((t, i) => {
    const hidden = hiddenIn(R, S, i);
    assert(hidden >= 0 && hidden <= t.length, `${kind}: as many hidden cards as there are`);
    // (Klondike says of each card whether it's hidden)
    assert(
      !S.up || t.every((c, j) => S.up[c] === j >= hidden),
      `${kind}: the hidden cards lie under the others`
    );
    if (R.id !== 'tripeaks')
      assert(!t.length || hidden < t.length, `${kind}: the last card of a column is face up`);
  });
  assert(
    S.cell.every((c) => c.length < 2),
    `${kind}: a cell holds one card`
  );
  assert(Number.isInteger(S.score) && S.score >= 0, `${kind}: a score is a number, and not below zero`);
  if (['klondike', 'freecell', 'yukon'].includes(R.id))
    S.found.forEach((f, i) =>
      f.forEach((c, k) => assert.equal(c, i * 13 + k, `${kind}: foundations run up in suit`))
    );
  if (R.id === 'spider')
    for (const f of S.found) {
      assert([0, 13].includes(f.length), 'spider: only complete runs leave the table');
      f.forEach((c, k) =>
        assert(K.rankOf(c) === k + 1 && K.suitOf(c) === K.suitOf(f[0]), 'spider: a run is of one suit')
      );
    }
}
// What only a glance at the cards can say about a move, in each game: written down again here, from the rules in
// `how`, so that a mistake in the game's own file doesn't go unnoticed. (a: the first card that moves, b: the one it
// goes on, if any.)
/** Is it a red card? */
const red = (c) => c % 52 < 26;
/** A card's suit: 0 to 3. */
const suit = (c) => Math.floor((c % 52) / 13);
/** A card's rank: 1 to 13. */
const rank = (c) => (c % 13) + 1;
/** Is each of these cards one lower than the one before it, and does `alike` say they go together? */
const inOrder = (cards, alike) =>
  cards.every((c, k) => !k || (rank(cards[k - 1]) === rank(c) + 1 && alike(cards[k - 1], c)));
const TRUTH = {
  /** A run of one suit goes on any card one higher, or to an empty column. */
  spider(S, src, dst, cards, b) {
    assert(
      inOrder(cards, (x, y) => suit(x) === suit(y)),
      'only a run of one suit moves together'
    );
    assert(dst.pile === 'tab' && (b === undefined || rank(b) === rank(cards[0]) + 1));
  },
  /** Cards in order, in turns of red and black, as many as there is room for. */
  freecell(S, src, dst, cards, b) {
    const free = S.cell.filter((c) => !c.length).length;
    const empty = S.tab.filter((t, i) => !t.length && !(dst.pile === 'tab' && dst.i === i)).length;
    assert(cards.length <= (free + 1) * 2 ** empty, 'as many cards as there is room for');
    assert(
      inOrder(cards, (x, y) => red(x) !== red(y)),
      'only cards in order move together'
    );
    if (dst.pile === 'tab')
      assert(b === undefined || (rank(b) === rank(cards[0]) + 1 && red(b) !== red(cards[0])));
    else
      assert(
        cards.length === 1 &&
          (dst.pile === 'cell' ? b === undefined : rank(cards[0]) === (b === undefined ? 1 : rank(b) + 1))
      );
  },
  /** Any cards that lie together, but only a king goes to an empty column. */
  yukon(S, src, dst, cards, b) {
    if (dst.pile === 'found')
      assert(cards.length === 1 && rank(cards[0]) === (b === undefined ? 1 : rank(b) + 1));
    else
      assert(
        b === undefined ? rank(cards[0]) === 13 : rank(b) === rank(cards[0]) + 1 && red(b) !== red(cards[0])
      );
  },
  /** One step up or down, from a card that shows. */
  tripeaks(S, src, dst, [a], b) {
    assert(dst.pile === 'waste' && [1, 12].includes(Math.abs(rank(a) - rank(b))) && !S.down[src.i]);
  },
  /** One step up or down, from the end of a column. */
  golf(S, src, dst, cards, b) {
    assert(
      cards.length === 1 && dst.pile === 'waste' && [1, 12].includes(Math.abs(rank(cards[0]) - rank(b)))
    );
  },
  /** Two that make 13, or a king. */
  pyramid(S, src, dst, [a], b) {
    assert(dst.pile === 'found' ? rank(a) === 13 : rank(a) + rank(b) === 13);
  },
  /** Two of the same rank that touch. */
  'monte-carlo'(S, src, dst, [a], b) {
    const far = [(src.i % 5) - (dst.i % 5), Math.floor(src.i / 5) - Math.floor(dst.i / 5)].map(Math.abs);
    assert(rank(a) === rank(b) && Math.max(...far) === 1);
  },
  /** Away when there is a higher one of its suit, or to an empty column. */
  'aces-up'(S, src, dst, [a]) {
    // the ace is the highest
    const height = (c) => (rank(c) === 1 ? 14 : rank(c));
    const higher = S.tab.some((t) => t.length && suit(t.at(-1)) === suit(a) && height(t.at(-1)) > height(a));
    assert(dst.pile === 'found' ? higher : !S.tab[dst.i].length);
  },
};

// ---------------- positions made by hand ----------------
/** The card of a rank (1 to 13) in a suit: d, h, s or c, as in card('9h'). In another copy, for two decks. */
const card = (name, copy = 0) => copy * 52 + 'dhsc'.indexOf(name.at(-1)) * 13 + parseInt(name) - 1;
/** A pile of cards, bottom to top: pile('13s 12h'). */
const pile = (names) =>
  names
    .split(' ')
    .filter(Boolean)
    .map((n) => card(n));
/** A game with these piles, and nothing else on the table. */
const set = (R, piles, option) => {
  const S = R.newState(R.pack(option), option);
  const empty = {
    tab: S.tab.map(() => []),
    down: S.down.map(() => 0),
    stock: [],
    waste: [],
    cell: S.cell.map(() => []),
    found: S.found.map(() => []),
  };
  const tab = S.tab.map((_, i) => piles.tab?.[i] ?? []);
  return Object.assign(S, empty, { ...piles, tab });
};
const BY_HAND = {
  /** Runs that the deck completes, a deck that can always be used in the end, and what moves together. */
  spider(R) {
    const run = pile('13s 12s 11s 10s 9s 8s 7s 6s 5s 4s 3s 2s');
    const ones = K.places(9, (i) => [card('9h', i + 1)]);
    const S = set(
      R,
      { tab: [run, ...ones], stock: [...K.places(9, (i) => card('5d', i + 1)), card('1s')] },
      1
    );
    R.drawCards(S);
    const { gone } = R.settle(S);
    assert(
      gone.length === 13 && gone[0] === card('1s') && !S.tab[0].length,
      'a run that the deck completes leaves the table too'
    );
    assert.equal(
      R.whyNotDraw(set(R, { tab: [pile('5s')], stock: pile('6s') }, 1)),
      null,
      'with too few cards to fill the columns, the deck can be used'
    );
    const mixed = set(R, { tab: [pile('9s 8s 7h 6h'), pile('8d')] }, 4);
    assert.deepEqual(
      [0, 1, 2, 3].map((j) => R.cardsAt(mixed, { pile: 'tab', i: 0, j }).length),
      [0, 0, 2, 1],
      'only the end in one suit moves'
    );
    const two = set(R, { tab: [pile('5s'), pile('6h'), pile('7s 6s')] }, 4);
    assert.equal(
      R.autoTarget(two, { pile: 'tab', i: 0, j: 0 }).i,
      2,
      'a tapped card goes where it makes the longest run'
    );
  },
  /** How many cards there is room for. */
  freecell(R) {
    const run = pile('9s 8h 7s 6h 5s 4h');
    // so many cells with a card
    const cells = (n) => K.places(4, (i) => (i < n ? [card('13d') + i * 13] : []));
    const full = K.places(6, () => pile('2d'));
    // (two empty cells and an empty column: 3 x 2 cards onto a card, and 3 to the empty column itself)
    const S = set(R, { tab: [run, pile('10h'), ...full.slice(1)], cell: cells(2) });
    assert.equal(R.room(S, false), 6);
    assert.equal(R.room(S, true), 3);
    assert(
      R.legal(S, { pile: 'tab', i: 0, j: 0 }, { pile: 'tab', i: 1 }) &&
        !R.legal(S, { pile: 'tab', i: 0, j: 0 }, { pile: 'tab', i: 7 })
    );
    assert(
      R.legal(S, { pile: 'tab', i: 0, j: 3 }, { pile: 'tab', i: 7 }),
      'half as many go to an empty column'
    );
    const less = set(R, { tab: [run, pile('10h'), ...full], cell: cells(2) });
    assert.deepEqual(R.whyNotPick(less, { pile: 'tab', i: 0, j: 0 }), ['say.canMove', { n: 3 }]);
  },
  /** What comes along, and what turns up. */
  yukon(R) {
    const S = set(R, { tab: [pile('2c 13h 4s 9d'), pile('5d'), []], down: [1, 0, 0, 0, 0, 0, 0] });
    assert(
      R.legal(S, { pile: 'tab', i: 0, j: 1 }, { pile: 'tab', i: 2 }),
      'a king goes to an empty column with all that lies on it'
    );
    assert(
      R.legal(S, { pile: 'tab', i: 0, j: 2 }, { pile: 'tab', i: 1 }),
      'cards in any order move together'
    );
    assert(!R.legal(S, { pile: 'tab', i: 0, j: 0 }, { pile: 'tab', i: 2 }), 'but not a hidden one');
    R.moveCards(S, { pile: 'tab', i: 0, j: 1 }, { pile: 'tab', i: 2 });
    assert.deepEqual(R.settle(S).turned, pile('2c'), 'the hidden card turns up');
  },
  /** What lies face up, and what can go. */
  tripeaks(R) {
    const S = R.newState(R.pack());
    assert.deepEqual(S.down, [...Array(18).fill(1), ...Array(10).fill(0)], 'only the last row lies face up');
    const near = set(R, {
      tab: K.places(28, (i) => (i === 9 || i === 18 ? pile(i === 9 ? '1d' : '5h') : [])),
      waste: pile('13s'),
    });
    assert(!R.legal(near, { pile: 'tab', i: 9, j: 0 }, { pile: 'waste' }), 'a card with another on it stays');
    near.tab[18] = [];
    assert(
      R.legal(near, { pile: 'tab', i: 9, j: 0 }, { pile: 'waste' }),
      'and an ace goes on a king when nothing lies on it'
    );
  },
  /** Pairs that lie on each other, kings, and the deck going round. */
  pyramid(R) {
    // (a 6 at the top with its 7 as the only card on it, a king, and a 5 with an 8 from the deck)
    const S = set(R, {
      tab: K.places(28, (i) => pile({ 0: '6d', 2: '7s', 21: '13h', 22: '5c' }[i] ?? '')),
      waste: pile('2d 8h'),
      stock: pile('3c'),
    });
    assert(
      R.legal(S, { pile: 'tab', i: 2, j: 0 }, { pile: 'tab', i: 0 }),
      'a card goes with the one it lies on'
    );
    assert(!R.legal(S, { pile: 'tab', i: 0, j: 0 }, { pile: 'tab', i: 2 }), 'which it frees first');
    assert(R.legal(S, { pile: 'tab', i: 21, j: 0 }, { pile: 'found', i: 0 }), 'a king goes by itself');
    assert(R.legal(S, { pile: 'waste' }, { pile: 'tab', i: 22 }), "the deck's last card can be used");
    R.drawCards(S);
    R.drawCards(S);
    assert.deepEqual([S.stock, S.waste], [pile('3c 8h 2d'), []], 'the deck goes round in the same order');
  },
  /** What goes on the pile. */
  golf(R) {
    const S = set(R, { tab: [pile('4s 13d'), pile('3h'), pile('1c')], waste: pile('1s') });
    assert(
      R.legal(S, { pile: 'tab', i: 0, j: 1 }, { pile: 'waste' }) &&
        !R.legal(S, { pile: 'tab', i: 1, j: 0 }, { pile: 'waste' }),
      'a king goes on an ace, and a 3 does not'
    );
    assert(!R.legal(S, { pile: 'tab', i: 2, j: 0 }, { pile: 'waste' }), 'nor does another ace');
  },
  /** Which places touch, and how the gaps close. */
  'monte-carlo'(R) {
    const S = set(R, {
      tab: K.places(25, (i) => pile({ 1: '4d', 7: '4h', 12: '9s', 24: '9c' }[i] ?? '')),
      stock: pile('1d 2d 3d'),
    });
    assert(R.legal(S, { pile: 'tab', i: 1 }, { pile: 'tab', i: 7 }), 'corner to corner');
    assert(!R.legal(S, { pile: 'tab', i: 12 }, { pile: 'tab', i: 24 }), 'but not from further away');
    const ends = set(R, { tab: K.places(25, (i) => pile({ 4: '4d', 5: '4h' }[i] ?? '')) });
    assert(
      !R.legal(ends, { pile: 'tab', i: 4 }, { pile: 'tab', i: 5 }),
      'nor from the end of a row to the start of the next'
    );
    R.drawCards(S);
    assert.deepEqual(
      S.tab.flat(),
      pile('4d 4h 9s 9c 3d 2d 1d'),
      'the cards close up in order, and the deck fills the end'
    );
    assert(S.tab.every((t, i) => t.length === (i < 7 ? 1 : 0)) && !S.stock.length);
  },
  /** What can go, with the ace as the highest. */
  'aces-up'(R) {
    const S = set(R, { tab: [pile('13h'), pile('3d 1h'), pile('5s'), []] });
    assert(R.legal(S, { pile: 'tab', i: 0, j: 0 }, { pile: 'found', i: 0 }), 'an ace is higher than a king');
    assert(
      !R.legal(S, { pile: 'tab', i: 1, j: 1 }, { pile: 'found', i: 0 }) &&
        !R.legal(S, { pile: 'tab', i: 2, j: 0 }, { pile: 'found', i: 0 })
    );
    assert(
      R.legal(S, { pile: 'tab', i: 1, j: 1 }, { pile: 'tab', i: 3 }),
      'any card goes to an empty column'
    );
  },
};
for (const R of new Set(kinds.map((k) => k.R))) BY_HAND[R.id]?.(R);
console.log('positions made by hand: as the rules say');

for (const { R } of kinds)
  assert(R.jobs || TRUTH[R.id], `${R.id} is new: write its rules down in TRUTH here, for a second opinion`);

let made = 0;
/** Play a game with moves made by chance, and check it after each. Returns the positions there were. */
function randomGame({ R, option, kind }, most = 220) {
  let S = R.newState(K.shuffled(R.pack(option), 1 + Math.floor(random() * 1e9)), option);
  checkGame(R, S, kind);
  const seen = [S];
  for (let n = 0; n < most && !R.isWon(S); n++) {
    const moves = allMoves(R, S);
    const deck = R.drawCards && !R.whyNotDraw(S);
    if (!moves.length && !deck) break;
    const was = JSON.stringify(S);
    const T = K.copyOf(S);
    if (deck && (!moves.length || random() < 0.2)) R.drawCards(T);
    else {
      // a move that the solver would think of too, more often than any other
      const wise = R.moves(S).filter((m) => m.src);
      const { src, dst } = wise.length && random() < 0.6 ? any(wise) : any(moves);
      assert(R.legal(S, src, dst), `${kind}: ${JSON.stringify({ src, dst })} is allowed`);
      const cards = R.cardsAt(S, src);
      if (!R.jobs) TRUTH[R.id](S, src, dst, cards, K.pileAt(S, dst).at(-1));
      const card = cards[0];
      R.moveCards(T, src, dst);
      const { turned, gone } = R.settle(T);
      R.scoreMove(T, src, dst, card, turned.length, gone);
      for (const c of [...turned, ...gone]) assert(S.deck.includes(c));
    }
    R.settle(T);
    assert.equal(
      JSON.stringify(S),
      was,
      `${kind}: a move leaves the game it was made from as it was, for undo`
    );
    checkGame(R, T, kind);
    S = T;
    seen.push(S);
    made++;
  }
  return seen;
}
const positions = kinds.map((k) => ({ ...k, seen: Array.from({ length: 60 }, () => randomGame(k)).flat() }));
console.log(`rules: ${made} moves made by chance, in ${kinds.length * 60} games of ${kinds.length} kinds`);

// a tap goes where it's allowed, or nowhere; and what can be picked up is what the rules say
for (const { R, kind, seen } of positions)
  for (let n = 0; n < 300; n++) {
    const S = any(seen);
    for (const src of placesOf(S)) {
      if (src.pile === 'tab' && src.j < hiddenIn(R, S, src.i))
        assert(!R.cardsAt(S, src).length, `${kind}: a hidden card can't be picked up`);
      const dst = R.autoTarget(S, src);
      if (dst) assert(R.legal(S, src, dst), `${kind}: a tapped card goes only where it may`);
      for (const mate of R.choices?.(S, src) ?? []) assert(R.legal(S, src, mate), `${kind}: a pair is one`);
    }
    for (const m of R.moves(S)) if (m.src) assert(R.legal(S, m.src, m.dst), `${kind}: a hint is allowed`);
    if (!R.ends) continue;
    // it knows when there are no moves left (one card in an empty column after another doesn't count)
    const useful = allMoves(R, S).filter(
      ({ src, dst }) => dst.pile !== 'tab' || S.tab[dst.i].length || src.j
    );
    const over = !useful.length && !!R.whyNotDraw(S);
    assert.equal(!R.moves(S).length, over, `${kind}: it knows when there are no moves left`);
    if (!R.sure || R.moves(S)[0]?.dst?.pile === 'found') continue; // (a king goes before anything else)
    for (const { src, dst } of useful)
      assert(
        R.moves(S).some(
          (m) =>
            m.src &&
            ((K.samePlace(m.src, src) && K.samePlace(m.dst, dst)) ||
              (K.samePlace(m.src, dst) && K.samePlace(m.dst, src)))
        ),
        `${kind}: the solver knows of every move`
      );
  }
// none of the moves worth trying goes back to an earlier stage of the game: hints rely on that
for (const { R, kind, seen } of positions) {
  if (R.jobs) continue;
  const ways = new Set();
  for (let n = 0; n < 200; n++) {
    const S = any(seen);
    for (const move of R.moves(S)) ways.add(Math.sign(R.stage(after(R, S, move)) - R.stage(S)));
  }
  assert(!(ways.has(1) && ways.has(-1)), `${kind}: its stages only go one way`);
}
console.log('taps, pairs and hints: only what the rules allow');

// ---------------- the solver ----------------
for (const { R, option, kind } of kinds) {
  if (R.jobs) continue; // (Klondike's own is tested in tests/rules.mjs)
  let won = 0;
  for (let n = 0; n < 12; n++) {
    let S = R.newState(K.shuffled(R.pack(option), 9000 + n), option);
    const path = solve(R, S, 6000);
    if (!path) continue;
    won++;
    for (const m of path) {
      if (m.draw)
        assert.equal(R.whyNotDraw(S), null, `${kind}: the solver uses the deck when that's allowed`);
      else {
        assert(R.legal(S, m.src, m.dst), `${kind}: the solver plays by the rules`);
        TRUTH[R.id](S, m.src, m.dst, R.cardsAt(S, m.src), K.pileAt(S, m.dst).at(-1));
      }
      S = after(R, S, m);
      checkGame(R, S, kind);
    }
    for (const m of R.finishPlan?.(S) ?? []) {
      assert(R.legal(S, m.src, m.dst), `${kind}: finishing by itself is by the rules`);
      S = after(R, S, m);
    }
    assert(R.isWon(S), `${kind}: and it wins`);
  }
  assert(won, `${kind}: the solver finds a way to win one deal in 12`);
  // whatever a simple player wins with the same moves, the solver can win too. (If it says that there's no way, it
  // takes two different positions for the same one: see keyOf in js/games/kit.js.)
  for (let n = 0, easy = 0; n < 1000 && easy < 60; n++) {
    const S = R.newState(K.shuffled(R.pack(option), 20000 + n), option);
    if (!isEasy(R, S)) continue;
    easy++;
    assert.notEqual(
      solve(R, S, 60000),
      false,
      `${kind}: the solver finds that easy deal ${20000 + n} can be won`
    );
  }
}
console.log('solver: what it plays is allowed, and wins, and it wins whatever a simple player does');

// ---------------- deals ----------------
for (const { R, option, kind } of kinds) {
  const pack = R.pack(option).sort((a, b) => a - b);
  for (const job of ['winnable', 'easy']) {
    const deck = doJob(job, R.id, option);
    assert.deepEqual(
      deck.slice().sort((a, b) => a - b),
      pack,
      `${kind}: a whole deck`
    );
    if (R.jobs) continue;
    const S = R.newState(deck, option);
    assert(solve(R, S, 40000) || isEasy(R, S), `${kind}: a ${job} deal can be won`);
  }
  const daily = doJob('daily', R.id, option, '2027-01-01');
  assert.deepEqual(
    daily,
    doJob('daily', R.id, option, '2027-01-01'),
    `${kind}: the Daily Deal is the same every time`
  );
  assert.notDeepEqual(
    daily,
    doJob('daily', R.id, option, '2027-01-02'),
    `${kind}: and another one the next day`
  );
  // its own deals, for when the solver has none to give
  const spares = R.option ? R.spares[option] : R.spares;
  assert(new Set(spares).size === spares.length && spares.length > 9, `${kind}: it has spare deals enough`);
  for (const [n, seed] of spares.entries()) {
    const deck = spareDeck(R, option, n);
    const S = R.newState(deck, option);
    // (where no simple player wins, an easy deal is one that the solver doesn't have to look for)
    const most = R.budget?.('easy', option);
    const easy = R.jobs ? blindWin(deck, option) : most ? solve(R, S, most) : isEasy(R, S);
    assert(
      easy && doJob('hint', R.id, S).wins,
      `${kind}: the spare deal ${seed} isn't easy. Find them again: tools/Claude/spare-deals.mjs`
    );
  }
  // a saved game goes on as it was
  const S = R.newState(daily, option);
  assert.deepEqual(JSON.parse(JSON.stringify(S)), S, `${kind}: a game can be saved`);
  assert.equal(rulesOf(S), R);
}
{
  // a solver that finds no deck: it's one of the game's own, and for a Daily Deal everyone gets the same one
  const nothing = Object.fromEntries(['winnable', 'easy', 'daily'].map((job) => [job, () => null]));
  const R = fake('unlucky', GAMES.golf, { jobs: nothing });
  const own = R.spares.map((_, n) => String(spareDeck(R, null, n)));
  assert(
    own.includes(String(doJob('winnable', 'unlucky', null))) &&
      own.includes(String(doJob('easy', 'unlucky', null)))
  );
  const days = Array.from({ length: 28 }, (_, d) =>
    String(doJob('daily', 'unlucky', null, `2027-02-${d + 1}`))
  );
  assert(days.every((deck) => own.includes(deck)) && new Set(days).size > 5, 'another one from day to day');
  assert.equal(days[4], String(doJob('daily', 'unlucky', null, '2027-02-5')), 'but the same one all day');
  // and one that fails: then there's no Daily Deal, instead of one that nobody else has
  const fail = () => {
    throw new Error('the solver broke');
  };
  const broken = fake('broken', R, { jobs: { daily: fail, hint: fail } });
  assert.equal((await dailyDeal(broken, null)).deck, null);
  // without its help, a hint is the most promising move
  const S = R.newState(K.shuffled(R.pack(), 2));
  assert.deepEqual(await hintFor(broken, S), { move: R.moves(S)[0], wins: false, lost: false });
}
assert.equal(
  new Set(KINDS.map(({ kind }) => kind)).size,
  KINDS.length,
  'every kind of game has a name of its own'
);
for (const R of Object.values(GAMES))
  assert.equal(
    kindOf(R, optionOf(R, 'nonsense')),
    kindOf(R, R.option?.first),
    `${R.id}: a choice that isn't there is the first one`
  );
console.log('deals: whole, winnable or easy as asked, and the same Daily Deal every time');

// ---------------- hints ----------------
/** A board as text, to know it again. */
const textOf = (S) => JSON.stringify([S.tab, S.up ?? S.down, S.stock, S.waste, S.cell, S.found]);
/**
 * Follow the hints from S for as long as there are any. Returns { won, unsure, moves }: how many of the moves weren't from a
 * way to win.
 */
async function follow(R, S, kind) {
  const boards = new Set([textOf(S)]);
  let unsure = 0;
  for (let moves = 0; ; moves++) {
    if (R.isWon(S)) return { won: true, unsure, moves };
    assert(moves < 1500, `${kind}: hints go on forever`);
    const { move, wins } = await hintFor(R, S);
    if (!move) return { won: false, unsure, moves };
    assert(
      move.draw ? !R.whyNotDraw(S) : R.legal(S, move.src, move.dst),
      `${kind}: a hint can be followed: ${JSON.stringify(move)}`
    );
    if (!wins) unsure++;
    S = after(R, S, move);
    assert(unsure || !boards.has(textOf(S)), `${kind}: on a way to win, no board comes back`);
    boards.add(textOf(S));
  }
}
const HARD = 26; // the seed of an easy deal of Klondike, Draw 1, in which its solver finds no way to win
let followed = 0;
for (const { R, option, kind } of kinds) {
  // from the first move of a deal that was made to be won, they win
  const decks = [1, 2, 3].flatMap((n) => [
    doJob('winnable', R.id, option),
    doJob('easy', R.id, option),
    doJob('daily', R.id, option, `2027-03-1${n}`),
  ]);
  if (kind === '1') {
    decks.push(K.shuffled(R.pack(option), HARD));
    assert(
      blindWin(decks.at(-1), 1) && !solveDeck(decks.at(-1), 1, 100000),
      `deal ${HARD} isn't like that any more`
    );
  }
  for (const deck of decks) {
    const { won, unsure, moves } = await follow(R, R.newState(deck, option), kind);
    assert(won && !unsure, `${kind}: hints win a deal that can be won`);
    followed += moves;
  }
  // the player may go on alone for a while: the hints still know the way, without looking for it again
  let looked = 0;
  // the game's moves, and count how often the solver asks for them
  const moves = (S) => (looked++, R.moves(S));
  const Q = fake('counted', R, { moves });
  if (!R.jobs) {
    const S = R.newState(spareDeck(R, option, 0), option);
    const way = solve(R, S, 15000);
    await hintFor(Q, S);
    looked = 0;
    for (const n of [0, 1, 2, 5, 6].filter((n) => n < way.length)) {
      let T = S;
      for (const move of way.slice(0, n)) T = after(R, T, move);
      assert.deepEqual((await hintFor(Q, T)).move, way[n], `${kind}: the next move of the same way`);
    }
    assert.equal(looked, 0, `${kind}: it doesn't have to look for it again`);
  }
}
// where no win is known (as the solver may hardly look, there are many of those), they still get the player further, and
// come to an end
let tried = 0;
let won = 0;
for (const { R, option, kind } of kinds) {
  if (R.jobs) continue; // (its solver always looks as long as it wants)
  const Q = fake('hasty', R, { budget: () => 100 });
  let helped = 0;
  for (let n = 0; n < 10; n++) {
    const end = await follow(Q, R.newState(K.shuffled(R.pack(option), 70 + n), option), kind);
    tried++;
    won += end.won;
    helped += end.unsure > 0;
  }
  assert(helped, `${kind}: there are hints when no win is known`);
}
assert(!tried || won > tried / 4, `many deals can be won like that too, but only ${won} of ${tried} were`);
// (deals of Klondike in which its solver finds no way to win at first: draw, seed, and whether hints win them after all)
const UNKNOWN = [
  [1, 41, true],
  [1, 28, false],
  [3, 20, true],
  [3, 6, false],
];
for (const { R, option, kind } of kinds)
  for (const [draw, seed, can] of UNKNOWN) {
    if (!R.jobs || draw !== option) continue;
    const { won, unsure } = await follow(R, R.newState(K.shuffled(R.pack(), seed), option), kind);
    assert(
      unsure && won === can,
      `${kind}: deal ${seed} ended in another way, after ${unsure} hints that weren't sure`
    );
  }
{
  // a card that's done is a step forward, even when that makes the rest look worse (the 2 is under five others)
  const { yukon, golf } = GAMES;
  const S = set(yukon, { tab: [pile('13c'), pile('2c 9d 4h 11s 8d 6s 1c')] });
  const { move } = await hintFor(yukon, S);
  assert.deepEqual(move?.dst, { pile: 'found', i: 3 }, 'an ace goes to its foundation');
  // and what can be done without the deck comes first (the 3 goes on the 4, and only then a 9 from the deck helps)
  const T = set(golf, {
    tab: ['3h', '10d', '8d', '13h'].map(pile),
    waste: pile('4s'),
    stock: pile('13s 9c'),
  });
  assert.deepEqual(search(golf, T, 1000).best, [{ src: K.endOf(T, 0), dst: { pile: 'waste' } }]);
  // the player may go on while the solver is still looking: the answer is for the board as it was
  const [draw, seed] = UNKNOWN[1];
  const { klondike } = GAMES;
  const U = klondike.newState(K.shuffled(klondike.pack(), seed), draw);
  const was = K.copyOf(U);
  const answer = hintFor(klondike, U);
  Object.assign(U, { stock: [], waste: [], tab: K.empties(7) });
  const late = await answer;
  assert(klondike.legal(was, late.move.src, late.move.dst), 'a late answer is for the board as it was');
  assert.deepEqual(await hintFor(klondike, was), late, 'and it still holds there');
  const then = await hintFor(klondike, after(klondike, was, late.move));
  assert(then.move, 'and so does the one after it');
}
console.log(
  `hints: they win every deal that was made to be won (${followed} moves), and never go round in circles`
);

// ---------------- the instructions ----------------
// What they say in numbers must be what the rules do, so that neither changes without the other. (This goes by the
// English. tests/texts.mjs sees to it that the other languages have the same numbers.)
/**
 * The points for a move. from and to: kinds of piles; i: which of those it comes from; turned: how many hidden cards
 * it turns up; gone: the cards that leave the table.
 */
function points(R, from, to, { i = 9, turned = 0, gone = [], option = R.option?.first } = {}) {
  const S = Object.assign(R.newState(R.pack(option), option), { score: 100 });
  R.scoreMove(S, { pile: from, i, j: 0 }, { pile: to, i: 0 }, 5, turned, gone);
  return S.score - 100;
}
/** The points for three moves in a row, and for one more after the deck was used. */
function chain(R) {
  const S = R.newState(R.pack());
  const scores = [0];
  // take a card away
  const take = () => {
    R.scoreMove(S, { pile: 'tab', i: 9, j: 0 }, { pile: 'found', i: 0 }, 5, 0);
    scores.push(S.score);
  };
  take();
  take();
  take();
  if (R.id === 'monte-carlo') S.tab[3] = []; // (its deck needs a gap)
  R.drawCards(S);
  take();
  return scores.slice(1).map((score, k) => score - scores[k]);
}
/** How often the deck can be used before it's empty. */
const uses = (R) => {
  const S = R.newState(R.pack(R.option?.first), R.option?.first);
  let n = 0;
  for (; S.stock.length; n++) R.drawCards(S);
  return n;
};
const { klondike, spider, freecell, yukon, tripeaks, golf, pyramid } = GAMES;
const CHAIN = [10, 15, 20, 10];
// what's written, whether it's true
const FACTS = {
  klondike: [
    ['10 for each card on a foundation', points(klondike, 'tab', 'found') === 10],
    ['5 for each hidden card that turns up', points(klondike, 'tab', 'tab', { turned: 1 }) === 5],
    ['5 for a card of the deck that you place in a column', points(klondike, 'waste', 'tab') === 5],
    ['from a foundation costs 15', points(klondike, 'found', 'tab') === -15],
    ['as often as you like', klondike.again],
    ['Draw 1 or Draw 3', klondike.option.values.join() === '1,3'],
  ],
  spider: [
    ['eight runs', spider.newState(spider.pack(1), 1).found.length === 8],
    ['130 for a complete run', points(spider, 'tab', 'tab', { gone: Array(13).fill(0) }) === 130],
    ['5 for each hidden card that turns up', points(spider, 'tab', 'tab', { turned: 1 }) === 5],
    ['each move under 300', spider.par === 300],
    ['five times', uses(spider) === 5],
  ],
  freecell: [
    ['10 for each card on a foundation', points(freecell, 'tab', 'found') === 10],
    ['Taking one back costs 15', points(freecell, 'found', 'tab') === -15],
    ['each move under 200', freecell.par === 200],
    ['The four places without an ace', freecell.newState(freecell.pack()).cell.length === 4],
    ['five while all the cells are empty', freecell.room(set(freecell, { tab: Array(8).fill([1]) })) === 5],
    [
      'fewer with each one that’s taken',
      freecell.room(set(freecell, { tab: Array(8).fill([1]), cell: [[2], [], [], []] })) === 4,
    ],
    ['twice as many with an empty column', freecell.room(set(freecell, { tab: Array(7).fill([1]) })) === 10],
  ],
  yukon: [
    ['10 for each card on a foundation', points(yukon, 'tab', 'found') === 10],
    ['5 for each hidden card that turns up', points(yukon, 'tab', 'tab', { turned: 1 }) === 5],
    ['from a foundation costs 15', points(yukon, 'found', 'tab') === -15],
    ['each move under 200', yukon.par === 200],
  ],
  tripeaks: [
    ['A hidden card that turns up earns 5', points(tripeaks, 'tab', 'waste', { turned: 1 }) === 15],
    ['the top of a peak 50', points(tripeaks, 'tab', 'waste', { i: 0 }) === 10 + 50],
    ['only once', !tripeaks.again],
  ],
  golf: [
    ['only once', !golf.again],
    ['the seven columns', golf.newState(golf.pack()).tab.length === 7],
  ],
  pyramid: [['as often as you like', pyramid.again]],
  'aces-up': [['twelve times', uses(GAMES['aces-up']) === 12]],
};
for (const R of Object.values(GAMES)) {
  assert(
    R.how[0] === 'goal' && R.how.at(-1) === 'tip' && R.how.includes('points'),
    `${R.id}: its instructions go from the goal to a tip, with the points among them`
  );
  assert.equal(new Set(R.how).size, R.how.length, `${R.id}: no two of them are about the same`);
  for (const text of ['intro', ...R.how].map((point) => ENGLISH[`${R.id}.${point}`]))
    assert(/^[A-Z\d].*[.?]$/.test(text), `${R.id}: whole sentences: ${text}`);
  const told = R.how.map((point) => `${ENGLISH[`how.${point}`]}: ${ENGLISH[`${R.id}.${point}`]}`).join(' ');
  for (const [words, fact] of FACTS[R.id] ?? []) {
    assert(told.includes(words), `${R.id}: its instructions don't say "${words}" any more`);
    assert(fact, `${R.id}: "${words}" isn't true any more`);
  }
  if (!told.includes('15 for the next')) continue;
  assert.deepEqual(chain(R), CHAIN, `${R.id}: 10 points, 15 for the next, then 20, until the deck is used`);
}
console.log('instructions: every game has them, and their numbers are those of the rules');

// ---------------- where the cards go ----------------
// (CSS pixels, the same sizes as in tests/play.py)
const SIZES = [
  [256, 560],
  [280, 653],
  [390, 844],
  [412, 883],
  [740, 360],
  [768, 1024],
  [820, 1180],
  [1024, 768],
  [1280, 800],
  [1920, 1080],
];
/** Do these two lie over each other? Both are { x, y, w, h }. */
const overlap = (a, b) =>
  a.x < b.x + b.w - 0.01 && b.x < a.x + a.w - 0.01 && a.y < b.y + b.h - 0.01 && b.y < a.y + a.h - 0.01;
for (const [width, height] of SIZES)
  for (const { R, kind, seen } of positions)
    for (const left of [false, true]) {
      const where = `${kind} at ${width}x${height}${left ? ', deck on the left' : ''}`;
      const space = fit(R, { width, height, barMax: width >= 700 && height >= 760 ? 72 : 60 });
      const g = R.layout({ ...space, left });
      assert.equal(g.width, space.width, `${where}: its size and its layout agree`);
      for (let n = 0; n < 60; n++) {
        const S = any(seen);
        const cards = arrange(R, S, g);
        assert.equal(cards.length, S.deck.length, `${where}: every card has a place`);
        const beside = sidePlaces(g, S.stock.length);
        for (const { c, x, y } of cards) {
          assert(x >= 0 && x + K.CW <= g.width + 0.01, `${where}: card ${c} is off the side`);
          assert(
            y >= 0 && y + K.CH <= g.bottom + 0.6,
            `${where}: card ${c} is off the end: ${y + K.CH} of ${g.bottom}`
          );
        }
        // no column runs into the deck or another pile
        const column = cards.filter(({ z, c }) => z >= 100 && S.tab.some((t) => t.includes(c)));
        for (const { c, x, y } of column)
          for (const p of beside)
            assert(
              !overlap({ x, y, w: K.CW, h: K.CH }, p),
              `${where}: card ${c} of a column lies over another pile`
            );
      }
    }
console.log(
  `places: every card on the screen, and clear of the bar and the other piles, at ${SIZES.length} sizes`
);
