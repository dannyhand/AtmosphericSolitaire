// Night Walk, in pixel art like its scene: the bridge between its guard rails, seen from both ends, each with a street
// lamp and a moon. The court is who's out by the creek at night: a beaver, a night heron (whose kind has a crown of
// yellow feathers of its own) and the old pickup that comes round the bend, with somebody's ears behind the wheel.
// Mist lies around the feet of the suits, and a road goes round the aces.
import { back, dots, pixels, twoWay } from './kit.js';

/** A drawing in rows of characters, as a list of them. */
const rowsOf = (text) => text.trim().split('\n');

// ---------------- ranks and suits ----------------
const RANKS = {
  A: '.#####. ####### ##...## ##...## ##...## ####### ####### ##...## ##...## ##...## ##...##',
  2: '.#####. ####### ##...## .....## ....### ...###. ..###.. .###... ###.... ####### #######',
  3: '######. ####### .....## .....## .#####. .#####. .....## .....## .....## ####### ######.',
  4: '##...## ##...## ##...## ##...## ####### ####### .....## .....## .....## .....## .....##',
  5: '####### ####### ##..... ##..... ######. ####### .....## .....## ##...## ####### .#####.',
  6: '.#####. ####### ##..... ##..... ######. ####### ##...## ##...## ##...## ####### .#####.',
  7: '####### ####### .....## ....### ....##. ...###. ...##.. ..###.. ..##... ..##... ..##...',
  8: '.#####. ####### ##...## ##...## .#####. ####### ##...## ##...## ##...## ####### .#####.',
  9: '.#####. ####### ##...## ##...## ####### .###### .....## .....## ##...## ####### .#####.',
  0: '.#####. ####### ##...## ##...## ##...## ##...## ##...## ##...## ##...## ####### .#####.',
  J: '...#### ...#### ....##. ....##. ....##. ....##. ....##. ##..##. ##..##. ######. .####..',
  Q: '.#####. ####### ##...## ##...## ##...## ##...## ##.#.## ##.#### ##..### ####### .####.#',
  K: '##...## ##..### ##.###. #####.. ####... ####... #####.. ##.###. ##..### ##...## ##...##',
  1: '..## .### #### ..## ..## ..## ..## ..## ..## ..## ..##',
};
// the ranks, put together from squares
const letters = Object.fromEntries(
  Object.entries(RANKS).map(([rank, rows]) => {
    const list = rows.split(' ');
    return [rank, [(list[0].length + 1) * 2.05, dots(list, 2.05, 0, -22.3)]];
  })
);

const SUITS = [
  '........#........ .......###....... ......#####...... .....#######..... ....#########.... ...###########... ..#############.. .###############. .###############. .###############. ..#############.. ...###########... ....#########.... .....#######..... ......#####...... .......###....... ........#........',
  '...###.....###... .#####...#####.. .#######.#######. ################# ################# ################# ################# ################# .###############. .###############. ..#############.. ...###########... ....#########.... .....#######..... ......#####...... .......###....... ........#........',
  '........#........ .......###....... ......#####...... .....#######..... ....#########.... ...###########... ..#############.. .###############. ################# ################# ################# ################# .######.#.######. ..####..#..####.. .......###....... .......###....... ......#####...... .....#######.....',
  '......#####...... .....#######..... .....#######..... .....#######..... .....#######..... ......#####...... ..####.###.####.. .######.#.######. ################# ################# ################# .######.#.######. ..####..#..####.. .......###....... .......###....... ......#####...... .....#######.....',
].map((rows) => rows.split(' '));
// how much of the mist each square of a pattern of 4 by 4 needs before it's hidden in it
const PATTERN = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** A suit in squares: plain, or standing in the mist, which hides every other square of it lower down. */
const suit = (rows, misty) => {
  const [clear, hidden] = ['#', '+'].map((kind) =>
    rows.map((row, y) =>
      [...row]
        .map((ch, x) => {
          const mist = misty ? (y - rows.length * 0.45) / rows.length : 0;
          return ch === '#' && (mist * 22 > PATTERN[(y % 4) * 4 + (x % 4)] ? '+' : '#') === kind ? '#' : '.';
        })
        .join('')
    )
  );
  const at = [1.72, -14.62, -0.86 * rows.length];
  return `<path class="pip" d="${dots(clear, ...at)}"/>${misty ? `<path class="pip k-soft" d="${dots(hidden, ...at)}"/>` : ''}`;
};
const PLAIN = SUITS.map((rows) => suit(rows, false));
const MISTY = SUITS.map((rows) => suit(rows, true));

// the arrow of an empty deck
const AGAIN = dots(
  Array.from({ length: 23 }, (_, j) =>
    Array.from({ length: 23 }, (_, i) => {
      const [x, y] = [i - 11, j - 11];
      const far = Math.hypot(x, y);
      const ring = far > 7.4 && far < 10.6 && !(x > 0 && y < 1 && y > -7);
      return ring || (x > 2 && y <= -4 && y > -11 && x + y > -1 && x < 11) ? '#' : '.';
    }).join('')
  ),
  2,
  21,
  41
);
// a road that goes round the aces: its edges, the line in its middle, and the asphalt
const ROAD = [
  (far) => (far > 18.9 && far <= 20) || (far > 14.2 && far <= 15.2),
  (far, turn) => far > 16.4 && far <= 17.6 && Math.floor((turn / Math.PI) * 8 + 16.5) % 2 === 0,
  (far) => far >= 15.3 && far <= 19,
].map((there) =>
  dots(
    Array.from({ length: 41 }, (_, j) =>
      Array.from({ length: 41 }, (_, i) =>
        there(Math.hypot(i - 20, j - 20), Math.atan2(j - 20, i - 20)) ? '#' : '.'
      ).join('')
    ),
    1.75,
    -35.875,
    -35.875
  )
);

// ---------------- the court ----------------
// #: the suit's colour, +: half of it, o: the card's own, g: gold, f: half of that
const BEAVER = `
......................fffff.............
....................fffgff..............
...................fffgff...............
..................fffgff................
...........ggggg..ffgff.................
.........ggggggggg.gff..................
........gggggggggggggg..................
.......ggggggggggggggggg................
.......gggggggggggggggggg...............
......oooooooooooooooooooo..............
.....#gggggggggggggggggggggg#...........
...####ggggggggggggggggggggg###.........
...##+##.################.##+##.........
..##+++####################+++##........
...#+++####################+++#.........
...######o#o##########o#o######.........
.....####ooo##########ooo####...........
.....####ooo##########ooo####...........
.....####ooo###oooo###ooo####...........
.....#########o#oooo#########...........
.....######+++oooooo+++######...........
.....####+++++oooooo+++++####...........
.....###+++++++oooo+++++++###...........
......##+o++++++o+++++++o+##......#++#..
......##++o+++++o++++++++o##.....##++##.
.......#++oo++oooooo++oo++#.....#++##++.
.......##+++oo##o##ooo+++##....##++##++#
........###++o##o##o+++###.....++##++##+
.........o###o##o##o####o.....#++##++##+
........###ooo##o##o#oo###....+##++##++#
.......######o##o##o#######..++##++##++#
......#######ooooooo########.##++##++##+
.....###o####++++++++####o#####++##++##+
.....####oo#++++++++++#oo####++##++##++#
.....######oo++++++++oo######++##++##++#
.....#o######o++++++o######o###++##++##.
.....##oo####o++++++o####oo####++##++##.
.....####o##oo++++++oo##o####++##++##++.
.....####++oo++++++++oo++####++##++##+..
.....###++++++++++++++++++#####++##++#..
.....###++++++++++++++++++#####++##++...
.....####++++++++++++++++####++##++##...
.....####++++++++++++++++####++##++#....
......###++++++++++++++++###.##++##.....
......####++++++++++++++####..#++#......
.......###++++++++++++++###.............
........####++++++++++####..............`;
const HERON = `
........................................
.............gg.........................
............gggg........................
.......g....gggg....g...................
......ggg..ggoogg..ggg..................
.......ggg.ggoogg.ggg...................
.......gggggggggggggg...................
.......ggoggoggoggogg...................
........gggggggggggg....................
...........######.......................
.........###+++++##.....................
........##+++++++++ooooooo..............
.......##++ooo++o+++######oo............
.......#++o##ooo+++oooooo###o...........
......##++o#ooo++++o+##oooo##oo.........
.....###++ooooooo++ooo####oo##oo........
...#####+++ooo+++###+#oooo#ooo##o.......
.ooooooo++++++######+##..oo#ooo##o......
##################++####..oo#ooo#oo.....
........########+++######..oo#o.o#o.....
.........###+++++##########.ooo.o##o....
..........##################.....o#o....
.........####################.....oo....
........######################..........
.......#########################........
.......##########################.......
.......###########################......
.......###########################......
........####################ooo####.....
..........#################oo#oo####....
.............#############o#####o####...
.............#################o+#oo###..
...............##############++#++++###.
................############+#######....
..................#########+##..........
...................#########............
...................##.....##............
...................##......##...........
...................##.....##............
...................##...###.............
...................##..##...............
...................##...................
...................##...................
+++++....+++++....+##++....+++++....++++
.....+..+.....+..+.##..+..+.....+..+....
.....+++++....+++++##..+++++....+++++...
....+.....+..+........+.....+..+........`;
const PICKUP = `
........................................
..........g........gg........g..........
..........gg......gggg......gg..........
..........ggg.....gggg.....ggg..........
..........gggg...gggggg...gggg..........
..........ggggg.gggggggg.ggggg..........
..........gggggggggggggggggggg..........
..........gggggggggggggggggggg..........
..........gggooggggooggggooggg..........
..........gggooggggooggggooggg..........
..........gggggggggggggggggggg..........
...........#################............
...........##################...........
...........##################...........
...........##oooooooooooooo##...........
...........##oooooooo++o++o##...........
...........##oooooooo++o++o##...........
....###....##oooooooo+++++o##...###.....
....###...###oooooooo+++++o###..###.....
....###...###oooooooo+++++o###..###.....
....###...##oooooooo+++++++o##..###.....
....########ooooooooo+++++oo#######.....
..........##ooooooooo+++++oo##..........
......############################......
....########oo############oo########....
...#########o##############o#########...
..##########o##############o##########..
.####ooooo##o##############o##ooooo####.
.###oogggoo#o##############o#oogggoo###.
.##oo#ggggooo##############ooo#ggggoo##.
.##ogggggggoo##############oogggggggo##.
###ogggggggo################ogggggggo###
###ogggggggo################ogggggggo###
.##oogggggoo################oogggggoo##.
.###oogggoo##o#o#o#o#o#o#o###oogggoo###.
.####ooooo###o#o#o#o#o#o#o####ooooo####.
.############o#o#o#o#o#o#o#############.
.############o#o#o#o#o#o#o#############.
.############oooooooooooooo############.
.######################################.
oooooooooooooooooooooooooooooooooooooooo
.###############o++++++o###############.
.###############o++++++o###############.
.###############o++++++o###############.
...o+++++o....................o+++++o...
...o+++++o....................o+++++o...
...o+++++o....................o+++++o...`;
// the suits in squares as big as those
const SMALL = [
  '....#.... ...###... ..#####.. .#######. ######### .#######. ..#####.. ...###... ....#....',
  '.##...##. ####.#### ######### ######### ######### .#######. ..#####.. ...###... ....#....',
  '....#.... ...###... ..#####.. .#######. ######### ######### .##.#.##. ....#.... ...###...',
  '...###... ...###... ...###... .##.#.##. ######### ######### .##.#.##. ....#.... ...###...',
].map((rows) => rows.split(' '));
const PAINTS = {
  '+': 'class="k-soft"',
  '#': '',
  o: 'class="k-cut" fill="currentColor"',
  g: 'class="k-gold" fill="currentColor"',
  f: 'class="k-gold k-soft" fill="currentColor"',
};
/** One of them in the panel, as a function that puts a suit at this place on it. */
function portrait(text, x, y) {
  const start = `<g transform="translate(10 39.9) scale(1.7)">${pixels(rowsOf(text), PAINTS)}`;
  return (which) => `${start}<path class="k-cut" d="${dots(SMALL[which], 1, x, y)}"/></g>`;
}
const COURT = { 11: portrait(BEAVER, 13, 37), 12: portrait(HERON, 18, 23), 13: portrait(PICKUP, 15, 24) };

// ---------------- the back ----------------
// Half of it, 78 squares wide: a letter for each, which stands for one of these colours. (It was painted by the scene's own
// code, js/night-walk.js in Lettersphere, as if the window were as small as this.)
const COLOURS =
  '#0f1a29 #142837 #162440 #182d3f #173346 #1a3052 #1e3a4d #1d4354 #1f4064 #224c5d #2d425e #265b6b #245277 #38526f #2c6675 #425e7c #2e6f87 #3c8592 #547693 #459faa #6e95ad #59bac1 #8fbcca #b1e2df #e3fffd #f0dc8c'.split(
    ' '
  );
const BRIDGE = `
ccccvccccccccccccccccccccccccccfcfcfcfcfcffffffffffifififiiifififififiimivimii
fffffffccccccjfccccccccccctcfcfcfcffffffffffffififiiiiiiiiiiiiiiifiiiimmmimimi
fffffffffffffjcfcccccccccccccfcfcfcfcfcffffffffififiiiiiiiiiiiiiiifiimmmmmimim
ffffffffffvfijibiffcfcccfcfcfcfcffffffffffffififiiiiiiiiiiyiiiiimmmmmmmtmmmimi
fffffffffffffjfdfjffffcfcccfcffffifffffffffffffifiiiiiiyyyyyyyimmmmmmmmmmmimim
ffffffffffifjbjgijifififffffffiiiiiiiiififififiiiiiiiyyyyyyyyyyymmqmqmqmmmmmmi
ffffffftfffqjjjhfjfifvfififiijiiiiiiimimimmmmmmmmqmqyyyyyyyyyyyyxqqqmqmmmmmmim
ifffifififiljjhgdlifiiijitiiijiimimimimmmmmmqmqmqqqmyyyxxyyyyyyyyqqqqqqmqmmmmm
ffffgbbdffjhbbgabhoigiflfiiiijiiiiimiiiifrimimimiiiyyyxxxxyyyyyyyxqqmqmtmmmdba
vjjbdbdbffljjbhgdoifjiijiiiiogoiiioqrroiiqiiiiiiiimyyyxxxxyyyyyyyxrqqqqtqmmlmm
foljbdadccgjjjldaoofjfojofffojffffloooolrroiiiiiimiyyyyxxyyyyyyyyxqqmqmqmqbdad
ggdbdbdbdbfjjeoahelhohqjqfffohrfffoollllrrriiiiimiyyyyyyyyxxxxyyyxxqqqqmqmmhmi
gbbdbbaagdjjjbadaejhghrqofffoooflfollloqqrqlmqqqqqqyyyyyyyxxxxyyyxqqmmmmiirdbd
ggaaaghbggbbbbhbahjeoetjqfffoorfrfvllllltloqqqqqqqryyyxxyyyxxyyyxxqmmimiiirgif
abojjdagbbbbaggabdgljoolqjffororqoqlqlqlwqrrqqtqqrqyyyxxyyyyyyyyxxmmimidbdbdoo
gaaahgaabaaaabaaddqlheqlqqlorhjqrrrjtltatbbbqtrqrmqmyyyyyyxxyyyxxmmmmmmimjogoh
gaadbdbgbaaaaagdaadogooqhqloolotqoqqrqtbbrqrtrqllmmmyyyyyyxxyyxxxmmmimimioghhj
bgdbdaaaabbbaabbbhllhhtlqflorolrlrwrbbbbaaaaaqqlmmmmmxyyyyyyxxxxmmmmmimrdbdddj
agbdbdagbagbbbbaadglhhllllelorhroouqrqtayyyyyqimmmmmmmmxxxxxxxmmmmmmmmiqqaahho
gbhaaddbbbabaaaaggdlojojjlllrjlrqrrlqrtavvyvtrrmmmmmqmqmqmxmqmqmqmmmmmmmoojhod
babdbdlaaaaaaabbaaholhrlhrllojjrorrqrttatvvvqrormmmmmmmqmmmqmmmmmmmmmmqoroohjo
aagaaggbbbadbbaaaablohlllrqhrlllrrttqttavvwvvqrrrqrqqotmqqqmqmqlqoqooorrdddddo
gbgglllaaaahhbbaaabqejhlhlehqlllqttttttavvvvvtwvtrrqrqqrlqqqoqollrorbqoqroohoq
aabllggbbbddaaabgbbooroqtrlltttrvtvttvtavvvvvvwtvttttrtqtqtrrqgllrrrlqrqrqoqhd
ggbggbbbaagllgbaahatorororelhttttvtvtvtavvvvvvvvttvvttrtrrrtttblgrroggrrrrorhh
gggbaaaaaggbbbbbaaorooqrrrhelqttttvvvvtavvvvvvvvvtvtvtttvttrttlbgrtllgrrtrqrho
abggbbaaaabaaaadhhhdhhehrrlhhqqrrtrrtvtawvvvvvvtvvvvvvvtttttrtglbrlhghrrrtqrho
aadgaaaaabbbbaaaedhdllhlrroelqorrrtrowtavtvtvvwvvvvvvvvtvttvtllglrrglrrrrtrqjg
bdaabdbbbaabbaheaajbhllojoejhllrrrrtrwtawvvvvvvvvvvvvvttttttrlgbgrrhghtrorrqho
adahaabaaaaaabbjedljhrrroojogttvvtvtvvtawvvrvvvvvtvvtvtttttttrrblbrhhdooooqljg
aaaadaaaaabbaaaeeehjbtrojooojjrttvvtvwtavvtttvtttttvtttrtrttrrlgagooaaooolllgb
hhhjhjbbbaabbbbjebhjeqoroooogtttttvqwvtavrtrttvtttrrvtwrtrrrvrrglgrodhhlqqoljl
aahhdjbbbaaaabbebbbbeooojjehoorrrlhlhrtaorutqwtrllwjjqyoqjhlylllggohdhllqllogo
hhedhjbllaaejgglgeljlhhlloleherrlhlhwotawqroryroohyhhywjppsplgrgdgrjebjdrllhho
hjabhllllggebbbgbbejjlaahlhldhhhwddeyrtayljljwjoejwyuussssgghllhdhdeebgglghoho
gjbbggllgbbbabbbgggbbbagppphwhldyddpwuyuwwxxyyuuusspppsgsglglhrhlahbgggggbbooo
gbbbbbbbbaabbaaabgbabgggkpkhydhpwpyxnsnsnyyspsnsnyypkphlbbblohhahdhblgbbgbbohh
aaabbbbbaaaaeedabaaaaxxspkphwkknwnpnnnpnzzpppppnynppuuwxxbghrardjhjaggbbbbbjjj
eeeeaabbaehhhheeexwppkkpkppkwnwnnnknnnnzzpnnnnnnwnkppuuuuuwxwrobaaahhaaabaejjj
eeheeehheeeehxxsskppppppppppnwnnnnnnnnzzppnnnnnnynkkpupkpuwuuwxxyhhhheeeeeejjj
eeeheeehexwxsspkkpepkpkpkkknwnknknknknzznpppnnnnnwnpuuppkuphuwuuwxxxxeeeeeheeh
hehehxxxsspkppphspekkkkksspdddddddddddddddddddddddduwwwkkupewphuuuwwwwxxxehhhe
eyxyssspppkpppphppepkkppkkukgnkkknnnnnzznnnpnnknnnkwpuwxsukewseuuwuwwuuxwxxxxe
xssppppkpphssppepkxpksskkugknnkknknnnkzzppsppnnnnnnnynuwxsuwupeuwppewuuuwuwxxx
ppppkpkpkeeppppespkxspguugknkkknknnnnnzznnnnknnnknnnnwwsuwwsusewuppeeupwuuuwuw
ppppepsppeesspsppsuskkuggknnnnnnnnnnnnzzpnnknknknknnnnnwuuxxxuwuwsseewspsewwwu
ppeeespspeepppksxskkguggknknkkknknknnnzznnknknkkknknknknwnsuxxxwwsseewpsseeeww
seeeepsppexxkssskkpuuggknnnkkknnnnnknzzzznpnnknknkkknnnnnwwuwwxxxsxxewssseebew
peeeespspxppxxskkgugggknknknknknnnnnkzzzznnpnnkkkkkkknknknkwkuuxxxuwxwsssebbbw
peeeesssppsxskkgdugggknkkknknnnnnpnnnznnznppppnkkknkknkknknkwkuuuxyxwusssbebbw
pebexxkpsswspgggudggknknknknkknpknnnkzknzppppnkkknkkknknknknkwksswxxxxuuxxbbbw
pexxppusuukkkguggggknkkkkknknnnknpnnnzpnznpnpnnnknnnknnkkknnnnnwnuwsxxxxuuxxew
pxpppsxuspgkgugggkkkkkkkkkkkknknknknkzknznknknnnknkknkknknkpnnknwnssuxxxxwwwxw
pppsxxsppkggugggnknknknknknnnnpnnnpnnzkkzknkkknnnknknkknnknknknknwnkuwwyyxywww
puxxsupkkguugggnnnknkkknknkknnnnnnknkznnznknknknknnnknkkknkknnkkkkwwkuuwxxxxxw
usxsppkkkuggkgnnnnnknknkknnnpknnnnnnnznnznnnnnnnnnnnnkknkknknknknkkkwnwuwuxxxx
ssppkkgguggggnknknknnkknkkknknnnknknkznnznnnknkknnkkkkkkkkkkkkkkkkkkkwnkuuuwxx
ukpkkguuggggnknknknknknknnnnnnnnnknnnznnzknnkknnnnnknknknknknknkkkkkkkwwkuuuuw
kkkgkugggkgnknknknknknknknknknnkknknkzknznnnknknknnkknknknknknknkkkkkkkkwknusu`;
// the colours are a, b, c... in the picture, from dark to light, and the road's yellow line comes last
const HALF = pixels(
  rowsOf(BRIDGE),
  Object.fromEntries(COLOURS.map((colour, i) => [String.fromCharCode(97 + i), `fill="${colour}"`])),
  true
);

export default {
  colours: {
    face: '#0e1e31',
    red: '#ff7a86',
    back: '#0a1a35',
    line: '#4ccfce',
    emblem: '#b8ebe4',
    gold: '#f5d488',
    edge: '#4d7088',
  },
  art: {
    letters,
    // the suits in squares, in the mist where they're big
    pip: (which, place) => (place === 'middle' ? MISTY : PLAIN)[which],
    // a road that goes round
    ace: () =>
      `<path d="${ROAD[2]}" opacity=".16"/><path class="k-soft" d="${ROAD[0]}"/><path class="k-gold" fill="currentColor" d="${ROAD[1]}"/>`,
    // a beaver, a night heron and a pickup
    court: (rank, put, which) => COURT[rank](which),
    // the arrow in squares
    recycle: () => `<path d="${AGAIN}"/>`,
    // the bridge from both ends
    back: (c) => back(c, twoWay(`<g transform="translate(5 5)">${HALF}</g>`)),
  },
};
