// The page for choosing a game, over the scene: each game with its table in small, what it is, what there is to
// choose for it (like Spider's suits), and a "?" that opens Help at its rules (js/app.js listens for that).
//
// Games that are much alike share a place: Double Klondike is one more thing to choose for Klondike. Such a place shows
// the one that was chosen there last, so that it says what that is.
import { GAMES, HEADS, familyOf, headOf } from './games/index.js';
import { miniature } from './games/miniature.js';
import { aboutOf, choiceOf, kindName, nameOf } from './games/texts.js';
import { choose, chooseOption, chosenFor, inProgress, startedGame, R, S } from './games/play.js';
import { gameSays, playSays, updateMenu } from './menu.js';
import { Settings } from './storage.js';
import { tr } from './i18n.js';

/** The element with this id. */
const $ = (id) => document.getElementById(id);

/** The game that a place shows: of those that share it, the chosen one, or the one that was chosen there last. head: whose place it is. */
function shownAt(head) {
  if (headOf(R) === head) return R;
  const last = GAMES[Settings.get('relatives')[head.id]];
  return last && headOf(last) === head ? last : head;
}

/** A place in the list. head: the game whose place it is. */
function makeRow(head) {
  const row = document.createElement('div');
  row.className = 'game-row';
  row.dataset.row = head.id;
  row.innerHTML = '<button class="game-pick"></button><button class="game-help"><b>?</b></button>';
  row.firstChild.addEventListener('click', () => pick(shownAt(head)));
  const kinds = familyOf(head);
  if (kinds.length < 2) return row;
  const options = document.createElement('div');
  options.className = 'game-options';
  options.setAttribute('role', 'group');
  options.setAttribute('aria-label', tr('games.kinds', { game: nameOf(head) }));
  for (const { R: rules, option, kind } of kinds) {
    const b = document.createElement('button');
    b.dataset.kind = kind;
    b.textContent = kindName(rules, option);
    b.addEventListener('click', () => pick(rules, option));
    options.append(b);
  }
  row.append(options);
  return row;
}
/** Write in a place which game it shows. */
function label(row, rules) {
  const [button, help] = row.children;
  if (button.dataset.pick === rules.id) return;
  button.dataset.pick = rules.id;
  button.innerHTML = `${miniature(rules)}<span><b>${nameOf(rules)}</b><small></small></span>`;
  help.dataset.help = rules.id;
  help.title = tr('games.help', { game: nameOf(rules) });
  help.setAttribute('aria-label', help.title);
}

/** The player chose this game (its rules), maybe with an option for it. */
function pick(rules, option = null) {
  choose(rules.id);
  Settings.set('relatives', { ...Settings.get('relatives'), [headOf(rules).id]: rules.id });
  if (option !== null && option !== chosenFor()) chooseOption(option);
  show();
  updateMenu();
}

/** Show which game is chosen, what's chosen for each, and which of them are in progress. */
function show() {
  for (const row of $('game-list').children) {
    const head = GAMES[row.dataset.row];
    const rules = shownAt(head);
    const started = startedGame(rules.id);
    label(row, rules);
    row.querySelector('.game-pick').setAttribute('aria-pressed', rules === R);
    row.querySelector('small').textContent = started
      ? tr('games.inProgress', { what: gameSays(rules, started) })
      : aboutOf(rules);
    familyOf(head).forEach((kind, i) =>
      row
        .querySelectorAll('.game-options button')
        [i]?.setAttribute('aria-pressed', kind.R === rules && kind.option === chosenFor(rules))
    );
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
  if (!list.children.length) list.append(...HEADS.map(makeRow));
  show();
  $('dlg-games').showModal();
  list.querySelector('[data-pick][aria-pressed="true"]').scrollIntoView({ block: 'nearest' });
}
