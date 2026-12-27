// Help: one page for the whole game. It begins with the games there are, then comes what's the same in all of them,
// the rules of each, and what there is to know about the deals. Each is a section, with a button in the row at the
// top that jumps to it. (It works like the Help of Lettersphere.) A game's own rules are in its file, as `how`.
import { GAMES, GROUPS } from './games/index.js';
import { miniature } from './games/miniature.js';
import { R } from './games/play.js';
import { Motion } from '../themes/js/motion.js';

/** The element with this id. */
const $ = (id) => document.getElementById(id);

// ---------------- what it says ----------------
/** The names of the games for which `test` is true, as in "Klondike, Spider and Golf". */
const namesOf = (test) =>
  new Intl.ListFormat('en-US').format(
    Object.values(GAMES)
      .filter(test)
      .map((game) => game.name)
  );
/** The icon of one of the page's buttons (its id). */
const iconOf = (button) => $(button).querySelector('svg').outerHTML;
/** A list of points: [what it's about, what there is to say]. */
const list = (points) =>
  `<ul>${points.map(([name, text]) => `<li><b>${name}:</b> ${text}</li>`).join('')}</ul>`;
/** The same as a line with a picture in front of it. */
const line = (picture, name, text) =>
  `<div class="help-line"><span class="help-icon">${picture}</span><p><b>${name}:</b> ${text}</p></div>`;

/** The first section: the games there are. Each line goes to that game's rules. */
const overview = () =>
  '<p>All of these are for one player, and they come in two kinds. Tap a game to go to its rules.</p>' +
  GROUPS.map(
    ({ name, about, games }) =>
      `<h4>${name}</h4><p>${about}</p>` +
      games
        .map(
          (game) =>
            `<button class="help-game" data-jump="${game.id}">${miniature(game)}<span><b>${game.name}</b>${game.intro}</span></button>`
        )
        .join('')
  ).join('');

/** What's the same in all of them. */
const basics = () =>
  list([
    ['Moving a card', 'Tap it, and it goes where it fits. Or drag it there yourself.'],
    ['The deck', 'Tap it for more cards. How it works is different from game to game.'],
    [
      'Finish',
      `This button comes up in ${namesOf((game) => game.finishPlan)} when only easy moves are left. Tap it, and the cards make them by themselves.`,
    ],
  ]) +
  line(iconOf('btn-undo'), 'Undo', 'Takes back your last move, then the one before it, and so on.') +
  line(
    iconOf('btn-hint'),
    'Hint',
    `Shows you a good move. In ${namesOf((game) => game.sure)} it also tells you when a game can’t be won any more.`
  ) +
  line(
    iconOf('btn-new'),
    'New game',
    'Deals other cards, or the same ones again. The game you were playing then counts as a loss.'
  ) +
  line(
    iconOf('btn-menu'),
    'Menu',
    'Here you can go to another game. Each of them waits for you just as you left it.'
  ) +
  line(
    iconOf('btn-rules'),
    'Help',
    'Opens this page at the rules of the game you’re playing. The clock waits meanwhile.'
  ) +
  '<p class="help-keys"><b>On a keyboard:</b> Z takes back a move, H gives a hint, D uses the deck, N is for a new game, and ? opens this page.</p>';

/** The rules of a game. */
const rulesOf = (game) =>
  `<header>${miniature(game)}<div><h3 id="help-title-${game.id}">${game.name}</h3><p>${game.about}</p></div></header>` +
  list(game.how);

/** What there is to know about the deals. */
const deals = () =>
  list([
    [
      'Winnable deals only',
      'As long as this is on in the Options, every deal can be won. Without it, you take your chances.',
    ],
    ['Baby Mode', 'This is in the Options too. It gives you only easy deals.'],
    ['Daily Deal', 'Each game has a new one every day, the same for everybody. It can always be won.'],
    [
      'Statistics',
      'Each game has its own. Draw 1 and Draw 3 are counted apart, and so are one, two and four suits.',
    ],
  ]);

/** Every section, in order: { id, name, html, own }. own: it has a title of its own. */
const sections = () => [
  { id: 'overview', name: 'The games', html: overview() },
  { id: 'basics', name: 'Basics', html: basics() },
  ...Object.values(GAMES).map((game) => ({ id: game.id, name: game.name, html: rulesOf(game), own: true })),
  { id: 'deals', name: 'Deals', html: deals() },
];

/** Write it all, with the buttons that jump to the sections. */
function fill() {
  const all = sections();
  $('help-jump').innerHTML = all.map(({ id, name }) => `<button data-jump="${id}">${name}</button>`).join('');
  const cards = all.map(
    ({ id, name, html, own }) =>
      `<section id="help-${id}" aria-labelledby="help-title-${id}">` +
      `${own ? '' : `<h3 id="help-title-${id}">${name}</h3>`}${html}</section>`
  );
  // (the same note as at the end of Lettersphere's)
  const note =
    '<p class="help-footer">Atmospheric Solitaire is a game by ' +
    '<a href="https://dannyhand.us" target="_blank" rel="noopener">dannyhand.us</a><br>' +
    'Danny sincerely hopes you enjoy it.</p>';
  $('help-body').innerHTML = cards.join('') + note;
}

// ---------------- using it ----------------
/** Light up the button of the section (its id) that's being read. */
function mark(id) {
  for (const b of $('help-jump').children) {
    const now = b.dataset.jump === id;
    if (now === (b.getAttribute('aria-current') === 'true')) continue;
    b.setAttribute('aria-current', now);
    if (now) b.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
}
/** The section that's being read (its id): the last one that has reached the top, or at the very end the last of all. */
function reading() {
  const body = $('help-body');
  const all = [...body.querySelectorAll('section')];
  const atEnd = body.scrollTop + body.clientHeight >= body.scrollHeight - 2;
  const now = atEnd ? all.at(-1) : (all.findLast((s) => s.offsetTop <= body.scrollTop + 80) ?? all[0]);
  return now.id.replace('help-', '');
}
let going = false; // is the page scrolling to a section by itself?
let resting = 0; // the timer that tells when it has come to rest
/** The page has scrolled: light up the button of what's there now. (On the way to a section, only that one's is lit.) */
function follow() {
  if (!going) mark(reading());
  clearTimeout(resting);
  resting = setTimeout(() => {
    going = false;
    mark(reading());
  }, 200);
}
$('help-body').addEventListener('scroll', follow, { passive: true });
/** Scroll to a section (its id). */
function jumpTo(id, smooth = true) {
  going = true;
  $('help-body').scrollTo({
    top: $(`help-${id}`).offsetTop,
    behavior: smooth && !Motion.reduced ? 'smooth' : 'instant',
  });
  mark(id);
  follow();
}
$('dlg-help').addEventListener('click', (e) => {
  const to = e.target.closest('[data-jump]')?.dataset.jump;
  if (to) jumpTo(to);
});

/** Open Help at a game (its id), or at the one that's chosen. */
export function openHelp(id = R.id) {
  if ($('dlg-help').open) return;
  if (!$('help-body').children.length) fill();
  $('dlg-help').showModal();
  jumpTo(id, false);
}
