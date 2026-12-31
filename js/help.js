// Help: one page for the whole game. It begins with the games there are, then comes what's the same in all of them,
// the rules of each, and what there is to know about the deals. Each is a section, with a button in the row at the
// top that jumps to it. (It works like the Help of Lettersphere.) The texts are in js/i18n/, and which of them there are
// for a game is in its own file, as `how`.
import { Native, PLAY_BUILD } from './native.js';
import { GAMES, GROUPS } from './games/index.js';
import { miniature } from './games/miniature.js';
import { aboutOf, howOf, introOf, nameOf } from './games/texts.js';
import { R } from './games/play.js';
import { language, tr } from './i18n.js';
import { Motion } from '../themes/js/motion.js';

/** The element with this id. */
const $ = (id) => document.getElementById(id);

// ---------------- what it says ----------------
/** The names of the games for which `test` is true, as in "Klondike, Spider and Golf". */
const namesOf = (test) =>
  new Intl.ListFormat(language()).format(Object.values(GAMES).filter(test).map(nameOf));
/** The icon of one of the page's buttons (its id). */
const iconOf = (button) => $(button).querySelector('svg').outerHTML;
/** A list of points: [what it's about, what there is to say]. */
const list = (points) =>
  `<ul>${points.map(([name, text]) => `<li><b>${name}:</b> ${text}</li>`).join('')}</ul>`;
/** The same as a line with the icon of a button (its id) in front of it. */
const line = (button, name, text) =>
  `<div class="help-line"><span class="help-icon">${iconOf(button)}</span><p><b>${name}:</b> ${text}</p></div>`;

/** The first section: the games there are. Each line goes to that game's rules. */
const overview = () =>
  `<p>${tr('help.overview.text')}</p>` +
  GROUPS.map(
    ({ id, games }) =>
      `<h4>${tr(`group.${id}`)}</h4><p>${tr(`group.${id}.about`)}</p>` +
      games
        .map(
          (game) =>
            `<button class="help-game" data-jump="${game.id}">${miniature(game)}<span><b>${nameOf(game)}</b>${introOf(game)}</span></button>`
        )
        .join('')
  ).join('');

/** What's the same in all of them. */
const basics = () =>
  list([
    [tr('help.moving'), tr('help.moving.text')],
    [tr('how.deck'), tr('help.deck.text')],
    [tr('bar.finish'), tr('help.finish.text')],
  ]) +
  line('btn-undo', tr('bar.undo'), tr('help.undo.text')) +
  line('btn-hint', tr('bar.hint'), tr('help.hint.text', { games: namesOf((game) => game.sure) })) +
  line('btn-new', tr('bar.new'), tr('help.new.text')) +
  line('btn-menu', tr('bar.menu'), tr('help.menu.text')) +
  line('btn-rules', tr('common.help'), tr('help.help.text')) +
  `<p class="help-keys"><b>${tr('help.keys')}:</b> ${tr('help.keys.text')}${Native.isDesktop && Native.platform !== 'macos' ? ` ${tr('help.keys.full')}` : ''}</p>`;

/** The rules of a game. */
const rulesOf = (game) =>
  `<header>${miniature(game)}<div><h3 id="help-title-${game.id}">${nameOf(game)}</h3><p>${aboutOf(game)}</p></div></header>` +
  list(howOf(game));

/** What there is to know about the deals. */
const deals = () =>
  list([
    [tr('options.winnable'), tr('help.winnable.text')],
    [tr('help.baby'), tr('help.baby.text')],
    [tr('common.daily'), tr('help.daily.text')],
    [tr('menu.stats'), tr('help.stats.text')],
  ]);

/** Every section, in order: { id, name, html, own }. own: it has a title of its own. */
const sections = () => [
  { id: 'overview', name: tr('help.overview'), html: overview() },
  { id: 'basics', name: tr('help.basics'), html: basics() },
  ...Object.values(GAMES).map((game) => ({
    id: game.id,
    name: nameOf(game),
    html: rulesOf(game),
    own: true,
  })),
  { id: 'deals', name: tr('help.deals'), html: deals() },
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
  // (the same note as at the end of Lettersphere's. The app from Google Play has only the name, on one line, as that site
  // has donation links: js/app.js)
  const site = PLAY_BUILD
    ? 'Danny\u00a0Hand'
    : '<a href="https://dannyhand.us" target="_blank" rel="noopener">dannyhand.us</a>';
  const note = `<p class="help-footer">${tr('help.by', { site })}<br>${tr('help.enjoy')}</p>`;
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
  // (when it hasn't scrolled for a moment, it has come to rest)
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
// the buttons that go to a section: data-jump says which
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
