// Castle: made of squares, as in an old adventure game. The castle by the river, and again
// upside down. The court is a knight, a goose that lays golden eggs and the troll from
// under the bridge, and the aces lie on a shield.
import letters from './letters/pixels.js';
import { back, twoWay } from './kit.js';

/**
 * A picture made of squares, from rows of letters: for each letter a path of all its squares, `cell`
 * wide, with the first row's left end at x, y. A dot is empty.
 */
function squares(rows, cell, x, y) {
  const paths = {};
  rows.forEach((row, down) => {
    // (squares of the same letter next to each other are one)
    for (const { 0: run, index } of row.matchAll(/([^.])\1*/g)) {
      const wide = +(run.length * cell).toFixed(2);
      paths[run[0]] =
        `${paths[run[0]] ?? ''}M${+(x + index * cell).toFixed(2)} ${+(y + down * cell).toFixed(2)}h${wide}v${cell}h-${wide}z`;
    }
  });
  return paths;
}

// ---------------- the suits ----------------
const SUITS = [
  [
    '.....#.....',
    '....###....',
    '...#####...',
    '..#######..',
    '.#########.',
    '###########',
    '.#########.',
    '..#######..',
    '...#####...',
    '....###....',
    '.....#.....',
  ],
  [
    '..###.###..',
    '.#########.',
    '###########',
    '###########',
    '###########',
    '.#########.',
    '..#######..',
    '...#####...',
    '....###....',
    '.....#.....',
  ],
  [
    '.....#.....',
    '....###....',
    '...#####...',
    '..#######..',
    '.#########.',
    '###########',
    '###########',
    '####.#.####',
    '.##..#..##.',
    '....###....',
    '...#####...',
  ],
  [
    '....###....',
    '...#####...',
    '...#####...',
    '...#####...',
    '.###.#.###.',
    '###########',
    '###########',
    '###########',
    '.###.#.###.',
    '....###....',
    '...#####...',
  ],
].map((rows) => squares(rows, 2.7, -14.85, (-rows.length * 2.7) / 2)['#']);

// ---------------- the court ----------------
/** Someone of the court, 22 squares wide and 27 high: # is their colour, + a shadow, o a dark spot, G gold and g a feather. */
function person(rows) {
  const of = squares(rows, 3, 11, 38.5);
  // everything that isn't gold, in one piece
  const body = squares(
    rows.map((row) => row.replace(/[+o]/g, '#').replace(/[Gg]/g, '.')),
    3,
    11,
    38.5
  )['#'];
  /** Those of one letter, if there are any. */
  const some = (letter, soft) =>
    of[letter] ? `<path${soft ? ' class="k-soft"' : ''} d="${of[letter]}"/>` : '';
  return `<path d="${body}"/><g class="k-cut">${some('+', true)}${some('o')}</g><g class="k-gold">${some('G')}${some('g', true)}</g>`;
}
const KNIGHT = [
  '.............ggg......',
  '............gggg......',
  '...........gggg.......',
  '.......GGGGGgg........',
  '......GGGGGGGG........',
  '.....GGGGGGGGGGG......',
  '.....GGGGGGGGGGGG.....',
  '......##########......',
  '.....#####++#####.....',
  '....######++######....',
  '....#oooooooooooo#....',
  '....#oo##oooo##oo#....',
  '....#oooooooooooo#....',
  '....######++######....',
  '....#o#o##++##o#o#....',
  '....######++######....',
  '.....#o#o#++#o#o#.....',
  '......####++####......',
  '.####.oooooooooo.####.',
  '######o########o######',
  '######o########o######',
  '#+++##o########o##+++#',
  '.+++++o########o+++++.',
  '.####.o########o.####.',
  '.####.o########o.####.',
  '.#++#.o########o.#++#.',
  '.####.##########.####.',
];
const GOOSE = [
  '......................',
  '.......G..............',
  '.....G.G.G............',
  '.....GGGGG............',
  '.....GGGGG............',
  '.....#####............',
  '....#######...........',
  '....#oo####...........',
  '.GGG##o####...........',
  'GGGGG######...........',
  '....#######...........',
  '......#####...........',
  '......#####........#..',
  '......#####......###..',
  '......#####....#####..',
  '.....#######.#######..',
  '....################..',
  '....#################.',
  '....################..',
  '....################..',
  '..G..+#############...',
  '.GGG.+++##########+...',
  'GGGGG..+++######++....',
  'GGGGG....+++++++......',
  'GGGGG.....GG..GG......',
  'GGGGG.....GG..GG......',
  '.GGG.....GGG.GGG......',
];
const TROLL = [
  '.....G....GG....G.....',
  '.....GG..GGGG..GG.....',
  '.....GGGGGGGGGGGG.....',
  '.....GGGGGGGGGGGG.....',
  '.....############.....',
  '....##############....',
  '....#oooo####oooo#....',
  '#...##o#o####o#o##...#',
  '###.##oo######oo##.###',
  '.##################+#.',
  '..+#######++#######...',
  '....#####+##+#####....',
  '....#####+##+#####....',
  '....##o##++++##o##....',
  '....##oooooooooo##....',
  '....##o#oooooo#o##....',
  '....##+########+##....',
  '.....############.....',
  '..####++++++++++####..',
  '.####################.',
  '######################',
  '######################',
  '####+############+####',
  '####+############+####',
  '####+############+####',
  '####.############.####',
  '####.############.####',
];

const PEOPLE = { 11: person(KNIGHT), 12: person(GOOSE), 13: person(TROLL) };
// where each has the suit's symbol
const PLACES = { 11: [44, 107.5], 12: [48.5, 97], 13: [44, 110.5] };

// ---------------- the aces ----------------
const SHIELD = squares(
  [
    '########################',
    '#......................#',
    '#......................#',
    '#......................#',
    '#......................#',
    '#......................#',
    '#......................#',
    '#......................#',
    '#......................#',
    '#......................#',
    '#......................#',
    '#......................#',
    '#......................#',
    '##....................##',
    '.#....................#.',
    '.##..................##.',
    '..##................##..',
    '...##..............##...',
    '....##............##....',
    '.....###........###.....',
    '.......###....###.......',
    '.........##..##.........',
    '..........####..........',
    '...........##...........',
  ],
  3,
  -36,
  -35
)['#'];

// ---------------- the back ----------------
// the upper half of the castle and, last, the row in the middle
const CASTLE = [
  'iiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiii',
  'kkKkkkkkKkkkkkKkkkkkKkkkkkKkkkkkKkkkkkK',
  'kkkKKKkkkKKKkkkKKKkkkKKKkkkKKKkkkKKKkkk',
  'kkkSSSkkkSSSkkkSSSkkkSSSkkkSSSkkkSSSkkk',
  'KKKSSSKKKSSSKKKSSSKKKSSSKKKSSSKKKSSSKKK',
  'SSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS',
  'SSSSSSSSSSSSSSSSSSSyrrSSSSSSSSSSSSSSSSS',
  'SSSSSSSSSSSSSSSSSSSyrSSSSSSSSSSccccccSS',
  'SSSSSSSSSSSSSSSSSSSbSSSSSSSSScccccccccS',
  'SSScccccccyrrSSSSSbbBSSSSSSSyrrSSSSSSSS',
  'ScccccccccyrSSSSSbbbBBSSSSSSyrSSSSSSSSS',
  'SSSSSSSSSSbSSSSSSbbbBBSSSSSSbSSSSSSSSSS',
  'sssssssssbbBssssbbbbBBBssssbbBsssssssss',
  'sssssssssbbBsssbbbbbBBBBsssbbBsssssssss',
  'ssssssssbbbBBssslgggggGsssbbbBBsscccccc',
  'ssssssssbbbBBssslggdggGsssbbbBBssssssss',
  'sssssssbbbbBBBsglggdggGgsbbbbBBBsssssss',
  'sssssssslgggGggglgggggGggglgggGssssssss',
  'ssstsssslgdgGGGGGGGGGGGGGGlgdgGsssstsss',
  'ssstsssslgdgGgrrlgdddgGrrglgdgGsssstsss',
  'ssttTssslgggGgyyldddddGyyglgggGsssttTss',
  'ssttTstslgggGgrrldededGrrglgggGststtTss',
  'sttttTtmlgggGgrrleeeeeGrrglgggGmtttttTs',
  'mttttttTlgggGgrgldededGrgglgggGttTtttTm',
  'tttttttTlgggGgggldededGggglgggGttTttttT',
  'MmmpttttlgggGggggdededgggglgggGtttTpmmm',
  'mmmmmMpmmmmmmmmmqpppppqmmmmmmmmmpmmMmmm',
  'wwwwwWWwwwwwwWwwqPPPPPqwWwwwwwwWWwwwwww',
  'wwWWwwwwwWWwwwwwqpppppqwwwwWWwwwwwWwwww',
  'wwwwwwwwwwwwwwwwqPPPPPqwwwwwwwwwwwwwwww',
];
const PAINT = {
  i: '#c3c9d4',
  k: '#98a0ae',
  K: '#6d7585',
  S: '#4f9be0',
  s: '#83c4f2',
  c: '#f4f9ff',
  g: '#a9afbb',
  G: '#7e8594',
  l: '#ced3dc',
  b: '#3b78d0',
  B: '#2a559f',
  r: '#d23a44',
  y: '#ffd04a',
  d: '#3b3434',
  e: '#7a5a3a',
  t: '#357a3c',
  T: '#285f30',
  m: '#72b548',
  M: '#5b993b',
  p: '#c9a877',
  P: '#b4925f',
  q: '#8b7350',
  w: '#3f8fd6',
  W: '#a5d9ff',
};
/** Some rows of it, from y down. */
const paint = (rows, y) =>
  Object.entries(squares(rows, 2, 5, y))
    .map(([letter, d]) => `<path d="${d}" fill="${PAINT[letter]}"/>`)
    .join('');
const HALF = paint(CASTLE.slice(0, -1), 5);
const MIDDLE = paint(CASTLE.slice(-1), 63);

export default {
  colours: {
    face: '#2e3a4b',
    red: '#ff8d86',
    back: '#4f9be0',
    line: '#ffc93c',
    emblem: '#ffe23f',
    gold: '#ffd04a',
    edge: '#8794a8',
  },
  art: {
    letters,
    // made of squares
    pip: (suit) => `<path class="pip" d="${SUITS[suit]}"/>`,
    // a shield
    ace: () => `<path opacity=".5" d="${SHIELD}"/>`,
    // a knight, a goose and a troll
    court: (rank, put) => `${PEOPLE[rank]}<g class="k-cut">${put(...PLACES[rank], 16.5)}</g>`,
    // the castle by the river
    back: (c) => back(c, `<g shape-rendering="crispEdges">${twoWay(HALF)}${MIDDLE}</g>`),
  },
};
