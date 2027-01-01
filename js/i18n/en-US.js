// Every word that players see, in English. js/i18n.js says how the code asks for them, and how to add a language.
//
// Keep it short and plain: some players read English as a second language. A text is a whole sentence, never a piece of
// one, as other languages put their words in another order. {name} is filled in by the code, and of { one, other } the
// number n decides which is used.
export default {
  // ---------------- in several places ----------------
  'common.help': 'Help',
  'common.close': 'Close',
  'common.daily': 'Daily Deal',

  // ---------------- the menu ----------------
  'menu.card': 'Turn the card over',
  'menu.play': 'Play',
  'menu.continue': 'Continue',
  'menu.games': 'Games',
  'menu.dailyWon': '{date}, won',
  'menu.calendar': 'Calendar of the Daily Deals',
  'menu.shuffle': 'Theme Shuffle',
  'menu.themes': 'Themes',
  'menu.stats': 'Statistics',
  'menu.options': 'Options',
  // (on the banner that leads to atmos.cards. To Google these words make it a way to more games, and not an ad)
  'menu.moreGames': 'More games in the same worlds',

  // ---------------- the table ----------------
  'bar.menu': 'Menu',
  'bar.new': 'New game',
  'bar.undo': 'Undo',
  'bar.hint': 'Hint',
  'bar.finish': 'Finish',
  'bar.moves': { one: '{n} move', other: '{n} moves' }, // (there's little room for it)
  // for screen readers: the cards and their places, by suit: diamonds, hearts, spades and clubs
  'table.board': 'Solitaire board',
  'table.deck': 'Deck',
  'table.cell': 'Cell',
  'table.done': 'Done',
  'table.foundation.0': 'Diamonds foundation',
  'table.foundation.1': 'Hearts foundation',
  'table.foundation.2': 'Spades foundation',
  'table.foundation.3': 'Clubs foundation',
  'card.0': '{rank} of Diamonds',
  'card.1': '{rank} of Hearts',
  'card.2': '{rank} of Spades',
  'card.3': '{rank} of Clubs',
  'card.hidden': 'Hidden card',

  // ---------------- short messages over the bar ----------------
  'say.shuffling': 'Shuffling…',
  'say.thinking': 'Thinking…',
  'say.noMoves': 'No moves left',
  'say.lost': 'This can’t be won any more',
  'say.notSure': 'No sure win from here',
  'say.noHelp': 'No useful moves left',
  'say.noDaily': 'The Daily Deal can’t be made right now',
  'say.deckEmpty': 'No cards left in the deck',
  'say.fillColumns': 'Fill the empty columns first',
  'say.pairFirst': 'Take a pair first',
  'say.noGaps': 'There are no gaps to close',
  'say.canMove': { one: 'Only one card can move now', other: 'Only {n} cards can move together now' },
  'say.suit.0': 'Diamonds complete',
  'say.suit.1': 'Hearts complete',
  'say.suit.2': 'Spades complete',
  'say.suit.3': 'Clubs complete',
  'say.runs': { one: 'One run to go', other: '{n} runs to go' },
  'say.peaks': { one: 'One peak to go', other: '{n} peaks to go' },
  'say.columns': { one: 'One column to go', other: '{n} columns to go' },
  'say.shuffleOff': 'Theme Shuffle turned off',
  'say.unlocked': 'All themes are unlocked. Thank you!',
  'say.noLanguage': 'That language can’t be loaded now',

  // ---------------- pop-ups ----------------
  'new.title': 'New game',
  'new.loss': 'This game will count as a loss.',
  'new.deal': 'New deal',
  'new.again': 'Start this deal again',
  'new.keep': 'Keep playing',
  // (a hint, when there's no sure way to win any more)
  'back.looking': 'Looking for where you could still win…',
  'back.found': { one: 'You could still win one move ago.', other: 'You could still win {n} moves ago.' },
  'back.none': 'No way to win was found before this either.',
  'back.go': { one: 'Take back one move', other: 'Take back {n} moves' },
  'back.hint': 'Show a hint anyway',
  'won.title': 'You won!',
  'won.daily': 'Daily Deal.',
  'won.dailyOf': 'Daily Deal of {date}.',
  'won.score': {
    one: '{points} points in {time} and {n} move.',
    other: '{points} points in {time} and {n} moves.',
  },
  'won.count': { one: '{game}: {n} won of {played}.', other: '{game}: {n} won of {played}.' },
  'won.watch': 'Watch the cards',
  'daily.title': 'Start the Daily Deal?',
  'daily.loss': 'Your game in progress will count as a loss.',
  'daily.start': 'Start the Daily Deal',
  'daily.keep': 'Keep my game',

  // ---------------- the calendar of the Daily Deals ----------------
  'calendar.back': 'The month before',
  'calendar.on': 'The next month',
  'calendar.row': { one: 'One day in a row', other: '{n} days in a row' },
  'calendar.most': 'Most: {n}',
  'calendar.noRow': 'Win one to start a row of days',
  // (about the chosen day)
  'calendar.open': 'Not won yet',
  'calendar.won': 'Won with {points} points',
  'calendar.other': 'Won in {game}',
  'calendar.here': 'On the table now',
  'calendar.done': 'Won', // (for screen readers)
  'calendar.again': 'Play again',

  // ---------------- choosing a game ----------------
  'games.help': 'How to play {game}',
  'games.kinds': 'Kinds of {game}', // (for screen readers: of the buttons that choose one)
  'games.inProgress': 'In progress: {what}',
  'games.later': 'From the next deal on: {what}',

  // ---------------- themes, statistics and options ----------------
  'themes.any': 'Pick one for me',
  'themes.favorites': 'Favorites',
  'themes.favorite': 'Favorite', // (the heart on a theme, for screen readers. The theme's name comes after it)
  'themes.onlyFavorites': 'Shuffle only these',
  'themes.noFavorites': 'Tap the heart on a theme you love, and you’ll find it here.',
  'themes.locked': 'Locked',
  'themes.lockedFavorites': 'The locked ones here aren’t shuffled until you unlock them.',
  // All Themes, for sale in the app from Google Play
  'unlock.title': 'All Themes',
  'unlock.about': 'Choose any of the {n} locked ones, and every new one',
  'unlock.theme': '{theme} is one of the {n} locked themes.',
  'unlock.themes': 'There are {n} locked themes, and each has a deck of its own.',
  'unlock.text':
    'One purchase unlocks them all, and every new one. Then you can choose any of them, and stay in it for as long as you like.',
  'unlock.shuffle': 'Theme Shuffle goes through all of the themes in any case.',
  'unlock.buy': 'Unlock All Themes',
  'unlock.buyFor': 'Unlock All Themes for {price}',
  'unlock.restore': 'Restore purchase',
  'unlock.loading': 'Loading the price…',
  'unlock.waiting': 'Waiting for Google Play…',
  'unlock.unreachable': 'Google Play can’t be reached right now. Try again later.',
  'unlock.failed': 'The purchase didn’t go through. Try again later.',
  'unlock.pending': 'Google Play is still waiting for the payment. The themes will unlock when it’s there.',
  'unlock.none': 'There’s nothing to restore on this Google account.',
  'stats.played': 'Games played',
  'stats.won': 'Games won',
  'stats.rate': 'Win rate',
  'stats.streak': 'Wins in a row',
  'stats.bestStreak': 'Most in a row',
  'stats.bestTime': 'Fastest win',
  'stats.bestMoves': 'Fewest moves',
  'stats.bestScore': 'Best score',
  'stats.daily': 'Daily Deals won',
  'stats.reset': 'Reset statistics',
  'global.title': 'Global Stats',
  'global.period': 'Period',
  'global.day': 'Today',
  'global.week': 'This week',
  'global.month': 'This month',
  'global.all': 'All time',
  'global.loading': 'Loading…',
  'global.failed': 'Global Stats can’t be reached right now.',
  'global.retry': 'Try again',
  'global.players': 'Players',
  'global.started': 'Deals started',
  'global.won': 'Deals won',
  'global.left': 'Deals abandoned',
  'global.clean': 'Won without hints or undo',
  'global.winTime': 'Average time to win',
  'global.time': 'Time played',
  'global.moves': 'Moves made',
  'global.hints': 'Hints used',
  'global.undos': 'Moves taken back',
  'global.topGame': 'Most played game',
  'global.hardest': 'Hardest game',
  'global.easiest': 'Easiest game',
  'global.topTheme': 'Most popular theme',
  'global.games': 'Deals by game',
  'global.ends': 'Won: {won} · Abandoned: {left}',
  'global.none': 'Nothing yet',
  'global.themes': 'Themes',
  'global.themesNote': 'The themes that players chose. Theme Shuffle is counted apart.',
  'global.takePart': 'Count my games here',
  'global.note': 'Only numbers are sent, and nothing that says who you are.',
  'global.utc': 'Each day begins at midnight UTC.',
  'reset.title': 'Reset statistics?',
  'reset.text': 'Every game goes back to zero, Daily Deals too. This can’t be undone.',
  'reset.yes': 'Reset',
  'reset.no': 'Cancel',
  'options.language': 'Language',
  'options.winnable': 'Winnable deals only',
  'options.baby': 'Baby Mode (Easy Deals)',
  'options.lightCards': 'Light cards on dark themes',
  'options.autoFinish': 'Finish by itself when it can',
  'options.leftHanded': 'Deck on the left',
  'options.sound': 'Sound',
  'options.vibration': 'Vibration',
  'options.reduceMotion': 'Less motion',
  'options.motionNote': 'Your device asks for less motion.',
  'options.howToPlay': 'How to play',
  'options.privacy': 'Privacy',
  'options.versionBy': 'Atmospheric Solitaire {version} by\u00a0Danny\u00a0Hand', // (only in the app from Google Play. The \u00a0 keep the name on one line)
  'options.backup': 'Backup', // (with two buttons beside it, Save and Load. The longer texts are for a mouse that waits on them)
  'options.save': 'Save',
  'options.saveTo': 'Save to a file',
  'options.load': 'Load',
  'options.loadFrom': 'Load a file',
  'backup.title': 'Load this backup?',
  'backup.text': 'It’s from {date}. It takes the place of the games, statistics and options on this device.',
  'backup.won': 'Games won: {there} in the backup, {here} on this device.',
  'backup.yes': 'Load the backup',
  'backup.no': 'Cancel',
  'say.backup.saved': 'Backup saved',
  'say.backup.downloads': 'The backup is in your downloads',
  'say.backup.loaded': 'Your backup is loaded',
  'say.backup.wrong': 'That file isn’t a backup of this game',
  'say.backup.failed': 'The backup can’t be saved right now',
  'say.backup.noRoom': 'There’s no room for this backup',
  // (these are only in the apps)
  'options.updateCheck': 'Look for updates at the start',
  'options.updateNow': 'Look for updates now',
  'say.newest': 'You have the newest version',
  'say.noAnswer': 'Can’t look for updates right now',
  'update.title': 'There’s a new version',
  'update.text': 'Version {tag} is out. You have {here}.',
  'update.open': 'Open its page',
  'update.later': 'Not now',
  'exit.title': 'Leave the game?',
  'exit.text': 'Your cards stay as they are.',
  'exit.yes': 'Leave',
  'exit.no': 'Stay',

  // ---------------- Help: what's the same in every game ----------------
  'help.sections': 'Sections',
  'help.overview': 'The games',
  'help.overview.text':
    'All of these are for one player, and they come in two kinds. Tap a game to go to its rules.',
  'group.sort': 'Sort the cards',
  'group.sort.about':
    'Bring them all into order, from king to ace. There’s a lot to plan, and a game takes its time.',
  'group.clear': 'Clear the table',
  'group.clear.about':
    'Take cards away until the table is clear, or nearly. These are quicker, and easy to pick up.',
  'help.basics': 'Basics',
  'help.moving': 'Moving a card',
  'help.moving.text': 'Tap it, and it goes where it fits. Or drag it there yourself.',
  'help.deck.text': 'Tap it for more cards. How it works is different from game to game.',
  'help.finish.text':
    'In the games where you sort the cards, this button comes up when only easy moves are left. Tap it, and the cards make them by themselves.',
  'help.undo.text': 'Takes back your last move, then the one before it, and so on.',
  'help.hint.text':
    'Shows you the next move of a way to win. Tap the card that glows to make that move. If it can’t find a way to win, it says so, and you can go back to where you could still win, or see a move that still helps. In {games} it also tells you when a game can’t be won any more.',
  'help.new.text':
    'Deals other cards, or the same ones again. The game you were playing then counts as a loss.',
  'help.menu.text': 'Here you can go to another game. Each of them waits for you just as you left it.',
  'help.help.text': 'Opens this page at the rules of the game you’re playing. The clock waits meanwhile.',
  'help.keys': 'On a keyboard',
  'help.keys.text':
    'Z takes back a move, H gives a hint, D uses the deck, N is for a new game, and ? opens this page.',
  'help.keys.full': 'F11 fills the whole screen, or goes back to a window.', // (only in the apps for Windows and Linux)
  'help.deals': 'Deals',
  'help.winnable.text':
    'As long as this is on in the Options, every deal can be won. Without it, you take your chances.',
  'help.baby': 'Baby Mode',
  'help.baby.text': 'This is in the Options too. It gives you only easy deals.',
  'help.daily.text':
    'Each game has a new one every day, the same for everybody. It can always be won. The calendar beside it has those of earlier days, and shows how many days in a row you’ve won one.',
  'help.stats.text':
    'Each game has its own. Draw 1 and Draw 3 are counted apart, and so are one, two and four suits.',
  'help.by': 'Atmospheric Solitaire is a game by {site}',
  'help.enjoy': 'Danny sincerely hopes you enjoy it.',

  // ---------------- Help: the games ----------------
  // A game says in its own file (`how` in js/games/) which of these there is something to say about, and in which order.
  // What there is to say follows below, under the game's name. The numbers must be those of the rules:
  // tests/games.mjs checks them.
  'how.goal': 'Goal',
  'how.moving': 'Moving',
  'how.columns': 'Columns',
  'how.cells': 'Cells',
  'how.together': 'Moving together',
  'how.away': 'Throwing away',
  'how.pairs': 'Pairs',
  'how.which': 'Which cards',
  'how.empty': 'Empty columns',
  'how.hidden': 'Hidden cards',
  'how.pile': 'The pile of 13',
  'how.deck': 'The deck',
  'how.noDeck': 'No deck',
  'how.draw': 'Draw 1 or Draw 3',
  'how.suits': 'Suits',
  'how.choosing': 'Choosing',
  'how.back': 'Taking back',
  'how.points': 'Points',
  'how.tip': 'Tip',

  'klondike.name': 'Klondike',
  'klondike.about': 'The classic', // (32 letters at most, for the picker)
  'klondike.intro': 'The classic that most people just call Solitaire. A bit of luck, and a bit of planning.',
  'klondike.goal':
    'Build the four foundations up from ace to king, each in its own suit. They’re the places with a faint ace.',
  'klondike.columns':
    'Cards go down one by one, red on black and black on red. Cards that lie in order can move together.',
  'klondike.empty': 'Only a king can go there, alone or with the cards on it.',
  'klondike.hidden': 'They turn up as soon as nothing lies on them.',
  'klondike.deck':
    'Tap it to turn over the next cards. You can use the top one. When the deck is empty, tap its place to go through it again, as often as you like.',
  'klondike.draw':
    'That’s how many cards the deck turns over at a time. Draw 1 is easier. You choose it under Games.',
  'klondike.back': 'The top card of a foundation can go back to a column, if it helps you there.',
  'klondike.points':
    '10 for each card on a foundation, 5 for each hidden card that turns up, and 5 for a card of the deck that you place in a column. Taking a card back from a foundation costs 15.',
  'klondike.tip': 'Turn up hidden cards first. And don’t empty a column until you have a king for it.',
  'klondike.option.1': 'Draw 1',
  'klondike.option.3': 'Draw 3',

  'double-klondike.name': 'Double Klondike',
  'double-klondike.choice': 'Double',
  'double-klondike.about': 'Two decks, nine columns',
  'double-klondike.intro':
    'Klondike with two decks. It takes longer, but it’s gentler: nearly every deal can be won.',
  'double-klondike.goal':
    'Build the eight foundations up from ace to king, two in each suit. They’re the places with a faint ace.',
  'double-klondike.columns':
    'Cards go down one by one, red on black and black on red. Cards that lie in order can move together.',
  'double-klondike.empty': 'Only a king can go there, alone or with the cards on it.',
  'double-klondike.hidden': 'They turn up as soon as nothing lies on them.',
  'double-klondike.deck':
    'Tap it to turn over the next card. You can use the top one. When the deck is empty, tap its place to go through it again, as often as you like.',
  'double-klondike.back': 'The top card of a foundation can go back to a column, if it helps you there.',
  'double-klondike.points':
    '10 for each card on a foundation, 5 for each hidden card that turns up, and 5 for a card of the deck that you place in a column. Taking a card back from a foundation costs 15.',
  'double-klondike.tip': 'The columns on the right have the most hidden cards, so start there.',

  'spider.name': 'Spider',
  'spider.about': 'Build long runs in one suit',
  'spider.intro':
    'Long runs of cards, and two decks to make them with. It takes its time: gentle with one suit, hard with four.',
  'spider.goal':
    'Build eight runs from king down to ace, each in one suit. A complete run leaves the table by itself.',
  'spider.columns':
    'Any card can go on one that’s one higher, whatever the suits. But only cards of the same suit move together.',
  'spider.empty': 'Any card or run can go there.',
  'spider.hidden': 'They turn up as soon as nothing lies on them.',
  'spider.deck':
    'Tap it to give every column one more card. You can do that five times, but not while a column is empty.',
  'spider.suits':
    'One suit is a gentle start. Two take some planning, and four are hard. You choose them under Games.',
  'spider.points':
    '130 for a complete run, and 5 for each hidden card that turns up. When you win, each move under 300 earns one more.',
  'spider.tip': 'Build in one suit where you can, and use empty columns to sort out the others.',
  'spider.option.1': '1 suit',
  'spider.option.2': '2 suits',
  'spider.option.4': '4 suits',

  'freecell.name': 'FreeCell',
  'freecell.about': 'Nothing is hidden: plan ahead',
  'freecell.intro': 'Every card lies face up from the start. So it’s all planning, with hardly any luck.',
  'freecell.goal':
    'Build the four foundations up from ace to king, each in its own suit. They’re the places with a faint ace.',
  'freecell.columns': 'Cards go down one by one, red on black and black on red.',
  'freecell.cells': 'The four places without an ace. Each holds one card, for as long as you like.',
  'freecell.together':
    'Cards that lie in order can move together if there’s room: five while all the cells are empty, fewer with each one that’s taken, and twice as many with an empty column.',
  'freecell.empty': 'Any card can go there.',
  'freecell.noDeck': 'All the cards are on the table from the start.',
  'freecell.back': 'The top card of a foundation can go back to a column, if it helps you there.',
  'freecell.points':
    '10 for each card on a foundation. Taking one back costs 15. When you win, each move under 200 earns one more.',
  'freecell.tip': 'Look for the aces and twos first, and keep the cells free for as long as you can.',

  'eight-off.name': 'Eight Off',
  'eight-off.choice': 'Eight Off',
  'eight-off.about': 'Eight cells, runs in one suit',
  'eight-off.intro':
    'FreeCell’s ancestor. It has twice as many cells, but cards only go on others of their own suit.',
  'eight-off.goal':
    'Build the four foundations up from ace to king, each in its own suit. They’re the places with a faint ace.',
  'eight-off.columns': 'Cards go down one by one in the same suit, like a 5 of hearts on the 6 of hearts.',
  'eight-off.cells':
    'Each of the eight holds one card, for as long as you like. Four are taken at the start.',
  'eight-off.together':
    'Cards that lie in order can move together if there’s room: one more than there are empty cells.',
  'eight-off.empty': 'Only a king can go there, alone or with the cards on it.',
  'eight-off.noDeck': 'All the cards are on the table from the start.',
  'eight-off.back': 'The top card of a foundation can go back to a column, if it helps you there.',
  'eight-off.points':
    '10 for each card on a foundation. Taking one back costs 15. When you win, each move under 200 earns one more.',
  'eight-off.tip': 'With so many cells it’s easy to fill them up. Keep two or three of them empty.',

  'yukon.name': 'Yukon',
  'yukon.about': 'Klondike without a deck',
  'yukon.intro':
    'Klondike without a deck. Whole stacks of cards can move, even when they’re in no order at all.',
  'yukon.goal':
    'Build the four foundations up from ace to king, each in its own suit. They’re the places with a faint ace.',
  'yukon.moving': 'Any card that’s face up can move, and everything on it comes along, in order or not.',
  'yukon.columns':
    'It goes on a card that’s one higher and of the other color: red on black, or black on red.',
  'yukon.empty': 'Only a king can go there, alone or with the cards on it.',
  'yukon.hidden': 'They turn up as soon as nothing lies on them.',
  'yukon.noDeck': 'All the cards are on the table from the start.',
  'yukon.back': 'The top card of a foundation can go back to a column, if it helps you there.',
  'yukon.points':
    '10 for each card on a foundation, and 5 for each hidden card that turns up. Taking a card back from a foundation costs 15. When you win, each move under 200 earns one more.',
  'yukon.tip': 'Turn up the hidden cards as soon as you can. The aces and twos may be among them.',

  'russian.name': 'Russian Solitaire',
  'russian.choice': 'Russian',
  'russian.about': 'A harder Yukon, all in one suit',
  'russian.intro': 'Yukon’s hard cousin. Each card has only one that it can go on: the next one of its suit.',
  'russian.goal':
    'Build the four foundations up from ace to king, each in its own suit. They’re the places with a faint ace.',
  'russian.moving': 'Any card that’s face up can move, and everything on it comes along, in order or not.',
  'russian.columns':
    'It goes on the next higher card of the same suit, like a 5 of hearts on the 6 of hearts.',
  'russian.empty': 'Only a king can go there, alone or with the cards on it.',
  'russian.hidden': 'They turn up as soon as nothing lies on them.',
  'russian.noDeck': 'All the cards are on the table from the start.',
  'russian.back': 'The top card of a foundation can go back to a column, if it helps you there.',
  'russian.points':
    '10 for each card on a foundation, and 5 for each hidden card that turns up. Taking a card back from a foundation costs 15. When you win, each move under 200 earns one more.',
  'russian.tip':
    'There aren’t many moves to choose from, so look at them all. One that turns up a hidden card is often the best.',

  'scorpion.name': 'Scorpion',
  'scorpion.about': 'Move any card, build four runs',
  'scorpion.intro':
    'It has the runs of Spider, and any card can move, as in Yukon. Look well first: a wrong move can sting.',
  'scorpion.goal':
    'Build four runs from king down to ace, each in one suit. A complete run leaves the table by itself.',
  'scorpion.moving': 'Any card that’s face up can move, and everything on it comes along, in order or not.',
  'scorpion.columns':
    'It only goes on the next higher card of the same suit, like a 5 of hearts on the 6 of hearts, when nothing lies on that one.',
  'scorpion.empty': 'Any card can go there, with all that lies on it.',
  'scorpion.hidden': 'They turn up as soon as nothing lies on them.',
  'scorpion.deck':
    'It has only three cards. Tap it whenever you like, and they go to the first three columns.',
  'scorpion.points': '130 for a complete run, and 5 for each hidden card that turns up.',
  'scorpion.tip': 'Keep the deck until you’re stuck, as its cards cover the ends of three columns.',

  'forty-thieves.name': 'Forty Thieves',
  'forty-thieves.about': 'Two decks, and a lot of patience',
  'forty-thieves.intro':
    'Slow and thoughtful, with two decks of cards. You go through them only once, so every move counts.',
  'forty-thieves.goal':
    'Build the eight foundations up from ace to king, two in each suit. They’re the places with a faint ace.',
  'forty-thieves.columns':
    'Cards go down one by one in the same suit, like a 5 of hearts on the 6 of hearts. Cards that lie in order can move together.',
  'forty-thieves.empty': 'Any card can go there.',
  'forty-thieves.deck':
    'Tap it to turn over the next card. You can use the top one. The deck goes through only once.',
  'forty-thieves.back': 'The top card of a foundation can go back to a column, if it helps you there.',
  'forty-thieves.points':
    '10 for each card on a foundation. Taking one back costs 15. When you win, each move under 300 earns one more.',
  'forty-thieves.tip':
    'An empty column is worth a lot, so clear one early. And don’t use the deck while there’s still something to do on the table.',

  'canfield.name': 'Canfield',
  'canfield.about': 'Use up a pile of 13 cards',
  'canfield.intro': 'Small and quick, with four short columns. The trick is to use up a pile of 13 cards.',
  'canfield.goal':
    'Build the four foundations up, each in its own suit. One has its first card from the start, and the others begin with the same rank. After a king comes the ace.',
  'canfield.columns':
    'Cards go down one by one, red on black and black on red, and a king goes on an ace. Cards that lie in order can move together.',
  'canfield.pile': 'You can use its top card. Then the next one turns up.',
  'canfield.empty':
    'The top card of the pile goes there by itself. When the pile is used up, any card can go there.',
  'canfield.deck':
    'Tap it to turn over the next three cards. You can use the top one. When the deck is empty, tap its place to go through it again, as often as you like.',
  'canfield.back': 'The top card of a foundation can go back to a column, if it helps you there.',
  'canfield.points':
    '10 for each card on a foundation, and 5 for each hidden card that turns up. Taking a card back from a foundation costs 15.',
  'canfield.tip': 'Use the cards of the pile before those of the deck, which come around again.',

  'tripeaks.name': 'TriPeaks',
  'tripeaks.about': 'Clear three peaks, step by step',
  'tripeaks.intro':
    'Quick and easygoing. Three peaks to clear in long chains, one step up or down at a time.',
  'tripeaks.goal': 'Clear the three peaks: all of their cards go to the pile beside the deck.',
  'tripeaks.moving':
    'Tap a card that nothing lies on. It goes to the pile if it’s one higher or one lower than the top card there. Suits don’t matter, and aces and kings go on each other.',
  'tripeaks.hidden': 'They turn up as soon as nothing lies on them.',
  'tripeaks.deck': 'Nothing fits? Tap the deck for a new card on the pile. It goes through only once.',
  'tripeaks.points':
    '10 for a card, 15 for the next, then 20, and so on, until you use the deck. So long chains count the most. A hidden card that turns up earns 5, and the top of a peak 50.',
  'tripeaks.tip': 'When two cards fit, take the one that turns up another.',

  'pyramid.name': 'Pyramid',
  'pyramid.about': 'Find pairs that make 13',
  'pyramid.intro': 'A pyramid to take apart, with pairs of cards that make 13.',
  'pyramid.goal': 'Clear the pyramid. Take two cards at a time that make 13 together.',
  'pyramid.pairs':
    'Ace and queen, 2 and jack, 3 and 10, 4 and 9, 5 and 8, or 6 and 7. A king is 13 by itself.',
  'pyramid.which':
    'Those that nothing lies on. A card can also go with the one it lies on, if nothing else lies there.',
  'pyramid.deck':
    'Tap it to turn up a card that you can use too. It goes through as often as you like. What’s left of it at the end doesn’t matter.',
  'pyramid.choosing':
    'Tap a card, and it goes with the one that fits. If there’s more than one, tap the one you want next.',
  'pyramid.points': '10 for a pair or a king, 15 for the next, then 20, and so on, until you use the deck.',
  'pyramid.tip': 'Take pairs inside the pyramid first. The cards of the deck come around again.',

  'golf.name': 'Golf',
  'golf.about': 'Seven short columns, one pile',
  'golf.intro': 'Easy to learn: like TriPeaks, but with seven short columns, and every card in view.',
  'golf.goal': 'Clear the seven columns: all of their cards go to the pile beside the deck.',
  'golf.moving':
    'Tap the last card of a column. It goes to the pile if it’s one higher or one lower than the top card there. Suits don’t matter, and aces and kings go on each other.',
  'golf.deck': 'Nothing fits? Tap the deck for a new card on the pile. It goes through only once.',
  'golf.points':
    '10 for a card, 15 for the next, then 20, and so on, until you use the deck. So long chains count the most.',
  'golf.tip': 'You can see all the cards, so look ahead. A chain can go up, down and up again.',

  'black-hole.name': 'Black Hole',
  'black-hole.about': 'Everything goes into one hole',
  'black-hole.intro':
    'Every card is in view, and all of them have to go into the hole in the middle, one step up or down at a time.',
  'black-hole.goal': 'Get every card into the hole.',
  'black-hole.moving':
    'Tap a card that nothing lies on. It goes into the hole if it’s one higher or one lower than the card there. Suits don’t matter, and aces and kings go on each other.',
  'black-hole.noDeck': 'All the cards are on the table from the start, so look ahead before you begin.',
  'black-hole.points': '10 for each card that goes into the hole.',
  'black-hole.tip': 'A 9 can only go after an 8 or a 10, so don’t use those up too soon.',

  'monte-carlo.name': 'Monte Carlo',
  'monte-carlo.about': 'Find pairs that touch',
  'monte-carlo.intro': 'A calm one for sharp eyes. Find two cards of the same rank that touch.',
  'monte-carlo.goal': 'Take away all the cards, two at a time.',
  'monte-carlo.pairs':
    'Two cards of the same rank go together when they touch: side by side, one above the other, or corner to corner.',
  'monte-carlo.deck':
    'Tap it to close the gaps. The cards move up in order, row by row, and new ones fill the end. When the deck is empty, tap its place.',
  'monte-carlo.choosing':
    'Tap a card, and it goes with the one that fits. If there’s more than one, tap the one you want next.',
  'monte-carlo.points': '10 for a pair, 15 for the next, then 20, and so on, until you use the deck.',
  'monte-carlo.tip': 'Before you close the gaps, look at which cards will touch when they move up.',

  'aces-up.name': 'Aces Up',
  'aces-up.about': 'Throw away all but the aces',
  'aces-up.intro':
    'Throw cards away until only the four aces are left. Quick to learn, and trickier than it looks.',
  'aces-up.goal': 'Get rid of every card but the four aces, which are the highest cards here.',
  'aces-up.away':
    'Tap the last card of a column. It goes if another column ends in a higher card of the same suit.',
  'aces-up.empty':
    'The last card of any column can move there. A tap does that when it can’t be thrown away.',
  'aces-up.deck': 'Tap it to give every column one more card. You can do that twelve times.',
  'aces-up.points': '10 for a card, 15 for the next, then 20, and so on, until you use the deck.',
  'aces-up.tip': 'An empty column lets you get at the card below. It’s also the best place for an ace.',
};
