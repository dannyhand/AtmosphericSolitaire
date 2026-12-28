// The page for choosing a game, over the scene: each game with its table in small, what it is, what there is to
// choose for it (like Spider's suits), and a "?" that opens Help at its rules (js/app.js listens for that).
import { GAMES } from './games/index.js';
import { miniature } from './games/miniature.js';
import { aboutOf, choiceOf, nameOf } from './games/texts.js';
import { choose, chooseOption, chosenFor, inProgress, startedGame, R, S } from './games/play.js';
import { gameSays, playSays, updateMenu } from './menu.js';
import { tr } from './i18n.js';

/** The element with this id. */
const $ = (id) => document.getElementById(id);

/** A game's place in the list. */
function makeRow(rules) {
  const { id, option } = rules;
  const name = nameOf(rules);
  const help = tr('games.help', { game: name });
  const row = document.createElement('div');
  row.className = 'game-row';
  row.dataset.row = id;
  row.innerHTML =
    `<button class="game-pick" data-pick="${id}">${miniature(rules)}` +
    `<span><b>${name}</b><small></small></span></button>` +
    `<button class="game-help" data-help="${id}" aria-label="${help}" title="${help}"><b>?</b></button>`;
  row.firstChild.addEventListener('click', () => pick(id));
  if (!option) return row;
  const options = document.createElement('div');
  options.className = 'game-options';
  options.setAttribute('role', 'group');
  options.setAttribute('aria-label', `${name}: ${tr(`${id}.option`)}`);
  for (const value of option.values) {
    const b = document.createElement('button');
    b.dataset.value = value;
    b.textContent = choiceOf(rules, value);
    b.addEventListener('click', () => pick(id, value));
    options.append(b);
  }
  row.append(options);
  return row;
}

/** The player chose this game (its id), or something for it, which chooses the game too. */
function pick(id, value = null) {
  choose(id);
  if (value !== null && value !== chosenFor()) chooseOption(value);
  show();
  updateMenu();
}

/** Show which game is chosen, what's chosen for each, and which of them are in progress. */
function show() {
  for (const row of $('game-list').children) {
    const rules = GAMES[row.dataset.row];
    const started = startedGame(rules.id);
    row.querySelector('.game-pick').setAttribute('aria-pressed', rules === R);
    row.querySelector('small').textContent = started
      ? tr('games.inProgress', { what: gameSays(rules, started) })
      : aboutOf(rules);
    for (const b of row.querySelectorAll('.game-options button'))
      b.setAttribute('aria-pressed', Number(b.dataset.value) === chosenFor(rules));
  }
  const [play, more] = $('games-play').children;
  [play.textContent, more.textContent] = playSays();
  // (a game that was started keeps what was chosen for it then)
  const later = inProgress() && S.option !== chosenFor();
  $('games-note').hidden = !later;
  if (later) $('games-note').textContent = tr('games.later', { what: choiceOf(R, chosenFor()) });
}

/** Open it at the chosen game. */
export function openPicker() {
  const list = $('game-list');
  if (!list.children.length) list.append(...Object.values(GAMES).map(makeRow));
  show();
  $('dlg-games').showModal();
  list.querySelector('[data-pick][aria-pressed="true"]').scrollIntoView({ block: 'nearest' });
}
