// Checks the rules, the solver and the decks' colours without a browser:
//   node tests/rules.mjs
import assert from 'node:assert/strict';
import * as R from '../js/rules.js';
import { solveJob } from '../js/solver-jobs.js';
import { THEMES } from '../themes/js/themes.js';
import { deckColours, contrast } from '../js/deck-maker.js';
import { DECKS } from '../js/decks.js';

/** What must be true of every game at every moment. */
export function checkGame(S) {
  const all = [S.stock, S.waste, ...S.found, ...S.tab].flat().sort((a, b) => a - b);
  assert.deepEqual(
    all,
    Array.from({ length: 52 }, (_, i) => i),
    'every card is there once'
  );
  S.found.forEach((f, i) => f.forEach((c, k) => assert.equal(c, i * 13 + k, 'foundations run up in suit')));
  for (const t of S.tab)
    t.forEach((c, k) => {
      if (k === t.length - 1) assert(S.up[c], 'the last card of a column is face up');
      if (!k || !S.up[t[k - 1]]) return;
      assert(S.up[c], 'no hidden card lies on a face-up one');
      assert(R.isRed(c) !== R.isRed(t[k - 1]) && R.rankOf(c) === R.rankOf(t[k - 1]) - 1, 'columns run down');
    });
  assert(S.stock.every((c) => !S.up[c]) && S.waste.every((c) => S.up[c]));
}

let moves = 0;
for (let n = 0; n < 400; n++) {
  const S = R.newState(R.newDeck(), n % 2 ? 1 : 3);
  checkGame(S);
  for (let k = 0; k < 250; k++) {
    const from = [];
    if (S.waste.length) from.push({ pile: 'waste', i: 0 });
    S.found.forEach((f, i) => f.length && from.push({ pile: 'found', i }));
    S.tab.forEach((t, i) => t.forEach((c, j) => S.up[c] && from.push({ pile: 'tab', i, j })));
    const all = [];
    for (const src of from)
      for (const pile of ['found', 'tab'])
        for (let i = 0; i < (pile === 'tab' ? 7 : 4); i++)
          if (R.legal(S, src, { pile, i })) all.push([src, { pile, i }]);
    if (all.length && Math.random() < 0.7) R.moveCards(S, ...all[Math.floor(Math.random() * all.length)]);
    else if (S.stock.length || S.waste.length) R.drawCards(S);
    R.turnUp(S);
    checkGame(S);
    moves++;
  }
}
// with no hidden cards left and Draw 1, any order of the deck can be finished
for (let n = 0; n < 200; n++) {
  const S = R.newState(R.newDeck(), 1);
  Object.assign(S, {
    stock: R.newDeck(),
    waste: [],
    tab: [[], [], [], [], [], [], []],
    up: Array(52).fill(false),
  });
  for (const s of R.finishPlan(S)) {
    if (s.draw) R.drawCards(S);
    else (assert(R.legal(S, s.src, s.dst)), R.moveCards(S, s.src, s.dst));
  }
  assert(R.isWon(S));
}
console.log(`rules: ${moves} random moves in 400 games, and 200 finished by themselves`);

for (const draw of [1, 3]) {
  const deck = solveJob('winnable', [draw]);
  assert.equal(new Set(deck).size, 52);
  const a = solveJob('daily', ['2027-01-01', draw]);
  assert.deepEqual(a, solveJob('daily', ['2027-01-01', draw]), 'the Daily Deal is the same every time');
  assert.equal(new Set(solveJob('easy', [draw])).size, 52);
}
console.log('solver: winnable, daily and easy deals');

const HEX = /^#[0-9a-f]{6}$/i;
for (const theme of THEMES)
  for (const light of [false, true]) {
    const c = deckColours(theme, light);
    for (const k of Object.keys(c)) assert.match(c[k], HEX, `${theme.id}: ${k}`);
    assert(contrast(c.ink, c.face) >= 4.5, `${theme.id}: black suits can't be read`);
    assert(
      contrast(c.red, c.face) >= 4.5,
      `${theme.id}: red suits can't be read (${contrast(c.red, c.face).toFixed(2)})`
    );
    if (!DECKS[theme.id]?.hollow) assert.notEqual(c.red, c.ink);
  }
console.log(`decks: ${THEMES.length} themes can be read, with dark and light cards`);
