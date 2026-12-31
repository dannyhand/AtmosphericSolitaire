// After the Rain, in pixel art like its scene: a rainbow over the wet road, and the fox in the yellow raincoat who cycles
// through the puddles. The court is who likes this weather: a swallow on a wire, an otter with a leaf for an umbrella and
// a water buffalo from the rice fields. The ranks are put together from drops, hydrangeas flower in the suits, and there's
// a wreath of them around the aces.
import { back, dots, pixels, round, twoWay } from './kit.js';
import { AGAIN, SUITS, portrait, rowsOf } from './pixel-kit.js';

// ---------------- ranks and suits ----------------
const RANKS = {
  A: '.###. #...# #...# ##### #...# #...# #...#',
  2: '.###. #...# ....# ..##. .#... #.... #####',
  3: '####. ....# ....# .###. ....# ....# ####.',
  4: '...#. ..##. .#.#. #..#. ##### ...#. ...#.',
  5: '##### #.... ####. ....# ....# #...# .###.',
  6: '.###. #.... #.... ####. #...# #...# .###.',
  7: '##### ....# ...#. ...#. ..#.. ..#.. ..#..',
  8: '.###. #...# #...# .###. #...# #...# .###.',
  9: '.###. #...# #...# .#### ....# ....# .###.',
  0: '.###. #...# #...# #...# #...# #...# .###.',
  J: '..### ...#. ...#. ...#. ...#. #..#. .##..',
  Q: '.###. #...# #...# #...# #.#.# #..#. .##.#',
  K: '#...# #..#. #.#.. ##... #.#.. #..#. #...#',
  1: '.# ## .# .# .# .# .#',
};
const [STEP, DROP] = [3.15, 2.15]; // how far it is from one drop to the next, and how big they are
// the ranks, put together from drops
const letters = Object.fromEntries(
  Object.entries(RANKS).map(([rank, text]) => {
    const rows = text.split(' ');
    const drops = rows.flatMap((row, y) =>
      [...row].map((ch, x) => (ch === '#' ? round(DROP + 0.6 + x * STEP, (y - 6) * STEP - DROP, DROP) : ''))
    );
    return [rank, [rows[0].length * STEP + 2.6, drops.join('')]];
  })
);

// a hydrangea's little flower: four petals
const FLOWER = ['.+.', '+#+', '.+.'];
/** A suit in squares: plain, or with little flowers all over it, but not at its edge. */
const suit = (rows, flowers) => {
  /** Is there a suit at this square? */
  const there = (x, y) => rows[y]?.[x] === '#';
  /** Is a petal there, with the suit all around it? */
  const petal = (x, y) => {
    const line = Math.floor(y / 4);
    return (
      FLOWER[y % 4]?.[(x + (line % 2) * 2 + 3) % 4] === '+' &&
      [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].every(([a, b]) => there(x + a, y + b))
    );
  };
  const [full, soft] = [false, true].map((petals) =>
    rows.map((row, y) =>
      [...row].map((ch, x) => (ch === '#' && (flowers && petal(x, y)) === petals ? '#' : '.')).join('')
    )
  );
  const at = [1.72, -14.62, -0.86 * rows.length];
  return `<path class="pip" d="${dots(full, ...at)}"/>${flowers ? `<path class="pip k-soft" d="${dots(soft, ...at)}"/>` : ''}`;
};
const PLAIN = SUITS.map((rows) => suit(rows, false));
const FLOWERY = SUITS.map((rows) => suit(rows, true));

// the wreath: flowers of 5 by 5 squares, and leaves between them
const WREATH = (() => {
  const rows = Array.from({ length: 41 }, () => Array(41).fill('.'));
  /** Put some rows around a place, if nothing's there yet. */
  const put = (x, y, what) =>
    what.forEach((row, j) =>
      [...row].forEach((ch, i) => {
        const [a, b] = [Math.round(x) - 2 + i, Math.round(y) - 2 + j];
        if (ch !== '.' && rows[b]?.[a] === '.') rows[b][a] = ch;
      })
    );
  for (let n = 0; n < 24; n++) {
    const turn = (n / 12) * Math.PI;
    const place = [20 + Math.cos(turn) * 17, 20 + Math.sin(turn) * 17];
    if (n % 2 === 0)
      put(
        ...place,
        n % 4 ? ['.++..', '.++++', '++g++', '++++.', '..++.'] : ['.##..', '.####', '##g##', '####.', '..##.']
      );
  }
  for (let n = 1; n < 24; n += 2) {
    const turn = (n / 12) * Math.PI;
    for (const far of [14.6, 19])
      put(20 + Math.cos(turn) * far, 20 + Math.sin(turn) * far, [
        '.....',
        '..+..',
        '.+++.',
        '..+..',
        '.....',
      ]);
  }
  return ['#', '+', 'g'].map((ch) =>
    dots(
      rows.map((row) => row.map((c) => (c === ch ? '#' : '.')).join('')),
      1.75,
      -35.875,
      -35.875
    )
  );
})();

// ---------------- the court ----------------
const SWALLOW = `
........................................
.....................fffff..............
...................fffgff...............
..................fffgff................
.................fffgff.................
..........ggggg..ffgff..................
........ggggggggg.gff...................
.......gggggggggggggg...................
......ggggggggggggggggg.................
......gggggggggggggggggg................
.....oooooooooooooooooooo...............
.....gggggggggggggggggggg...............
........###########.....................
.......#############....................
......###oooo########...................
......###o##o########...................
.....####o##o########...................
...####++oooo########...................
.######+++++++########..................
.....##+++++++######o##.................
.....+++++++++######o####...............
.....+++++++++######o#####..............
......+++++++########o#####.............
........ooo#####oo###o#####.............
........ooooooooooo##o######............
.......oooooooooooo##o###o##............
.......ooooooooooooo#o###o###...........
.......ooooooooooooo#o####o##...........
.......oooooooooooooo#o###o###..........
.......oooooooooooooo##o###o##..........
.......oooooooooooooo##oo##o###.........
........ooooooooooooo###oo#o###.........
........ooooooooooooo####o##o###........
.........oooooooooooo#####o#o###........
.........ooooooooooo#######o#o##........
..........oooooooooo########oo###.......
...........oooooooo########.#o###.......
.............ooooo######.###.oo##.......
................gg##gg...###..####......
................gg..gg....##...####.....
++++++++++++++++gg++gg++++###+++####++++
...+.......+............+..##....###....
...+....................+..###....###...
...........+................##.....###..
...........+.................#......###.
...+.........................##.........
........................................`;
const OTTER = `
........................................
...............................#####....
.............................#####o##...
.............................####o####..
.......................########oo######.
......................#######oo########.
.....................#######oooo#######.
.....................######o#oo#ooo####.
............gg.......####oo#o##o###oo##.
.......g...gggg...g..###o###o##oo####oo.
......ggg..goog..ggg.#oo####o###o######.
.......gggggoogggggg.#######o####o######
.......gggggggggggg...############o#####
.......ggoggooggogg....####o######oo####
........gggggggggg#......##o#######o####
......###############.......########o##.
.....#################.......########o#.
...#.#################.#.....##....####.
..#######################....##.......#.
..#######################....##.........
...####oo#########oo####.....##.........
....###oo##ooooo##oo###......##.........
....#######ooooo#######......##.........
....#####oo#####oo#####......##.........
+++.###oooo#####oooo###.+++..##.........
....##ooooooo#ooooooo##......##.........
....##oo#ooo###ooo#oo##......##.........
+++.##ooooooooooooooo##.+++..##.........
.....##ooooooooooooo##.......##.........
....#####ooooooooo###ooooo...##.........
....#o####oooooo##########o..##.........
....#o###oooooooo############o#.........
....#o##oooooooooo#############.........
....#o##oooooooooo###########o#.........
....#o##oooooooooo####....#####.........
....#o#oooooooooooo###.......##.........
....#oooooooooooooo###.......##.........
....##ooooooooooooo###.......##.........
....###oooooooooooo###..............###.
.....##oooooooooooo##.............#####.
.....###oooooooooo######....##########..
.....###oooooooooo##################....
......###oooooooo##################.....
....########oo#####################.....
....########oo##################........
.++++################+++++++++++++++++..
........................................`;
const BUFFALO = `
........................................
........................................
........................................
..##................................##..
..###..............................###..
..##......g........gg........g......##..
.###......gg......gggg......gg......###.
####......ggg.....gggg.....ggg......####
#####.....gggg...gggggg...gggg.....#####
.####.....ggggg.gggggggg.ggggg.....####.
.####.....gggggggggggggggggggg.....####.
.##o##....gggggggggggggggggggg....##o##.
..####....gggooggggooggggooggg....####..
..#####...gggooggggooggggooggg...#####..
..####o#..gggggggggggggggggggg..#o####..
...##o####..################..####o##...
.....####o####################o####.....
......##o######################o##......
.......##########################.......
.........######################.........
........###o##o##########o##o##.........
....#######o##o##########o##o#######....
...########oooo##########oooo########...
...##oooo######################oooo##...
....################################....
......############################......
...........##################...........
...........##################...........
...........##################...........
............################............
............################............
...........+################+...........
.........+++################+++.........
........++++################++++........
.....#.+++++################+++++.....#.
.#...#++++++##oooooooooooo##++++++#...#.
.#.#.#+++++##oooooooooooooo##+++++#.#.#.
.#.#.#+++++##oo###oooo###oo##+++++#.#.#.
.#.##++++++#ooo###oooo###ooo#+++++#.##..
.#.##++++++#oooooooooooooooo#+++++#.##..
.####++++++#ooo#oooooooo#oo##+++++####..
..###++++++##ooo########ooo##++++++###..
..##++++++++##oooooooooooo##+++++++##...
..##+++++++++##oooooooooo##++++++++##...
..##++++++++++############+++++++++##...
..##+++++++++++++++++++++++++++++++##...
++++++++++++++++++++++++++++++++++++++++`;
const COURT = {
  11: portrait(SWALLOW, 9, 25, true),
  12: portrait(OTTER, 9, 32, true),
  13: portrait(BUFFALO, 16, 24),
};

// ---------------- the back ----------------
// Half of it, 78 squares wide: a letter for each, which stands for one of these colours. (It was painted by the scene's own
// code, by tools/Claude/small-scene.py, from the middle of its win.)
const COLOURS =
  '#384742 #63a163 #677c99 #cf7b40 #85b96d #92c763 #99c573 #8d9fa9 #99a39a #50a7e4 #f5c138 #91c7a1 #aed07e #aaabaa #a786d3 #9eaeb5 #66b7e9 #82b4da #b2baa7 #9bb7c7 #db9dab #c3dc87 #80c2ea #debd97 #95c1dc #a8ddaf #a6b1e8 #b0c4cc #94cceb #c9d4b2 #a1cce4 #8ecbfb #d5e59f #c8aee7 #b9b4f3 #c1e1c7 #a8d5ed #a0d8f3 #c7d7d9 #efb7d2 #e4edad #b7def0 #e5dfcd #d1def4 #f0dcef #fbf9f2'.split(
    ' '
  );
const ROAD = `
PRPRPPPPPPPPCPCPCCCCCCCCCCwCwCwwwwwwwwwwqwqwqqqqqqqqjqjqjjjjjjjjjjjjjjjjjjjjjj
RPRPRPRPPPPPPPPPPCPCKCKCKCKCKwKwKwCwCwCwCqCqCqCqwqwqwjwjwjwjqjqjqjqjqjqjqjqjqj
PRPPPPPPPPPPPPCPCPCKCKCKCKwKwKwCwCwCwCqCqCqwqwqwqwqwjwjwjqjqjqjqjqjqjqjqjqjqjq
PPPPPPPPPPPPPPPCPKKCKKKCKKKwKCKwKCCwCCCwCwCqCwwqwwwqwwwjwqqjqqqjqqqjqqqjqqqjqq
CPPPCPCPCPCPCKCKCKCKCKCKwKwKwCwCwCwCqCquuuuuuuuuqwjwjwjwjqjqjqjqjqjqjqjqjqjqjq
PKPPPKPKPKPKPKPKKKKKKKKKKCKCKCCCCCuuuuuuuuuuuuuuuuuuwqwqqqqqqqqqqqqqqqqqqqqqqq
KPKKKPKKKKKKKKKKKKCKCKCKCKCCCCCCuuuuuxxxxxxxxxxxxxuuuuuqqqqqqqqqqqqqqqqqqqqqqq
RKKKRKKKPKKKPKKKPKKCPCKCPCCCKCuuuxxxxxxxOGGGOGGxxxxxxuuuuqqqwqqqwqqqwqqqwqqqwq
KKKKKKKKCKCKCKCKCKCKCCCCCCCCuuuxxxxOGGGGGGGGGGGGGGGxxxxxuuuqqqqqqqqqqqqqqqmGqq
PKPKPCPKPCPCPCPCPCPCKCKCKCuuuxxxxGOGOGzzzzzzzzzzzGOGGGxxxxuuuqwqwqwqwqwqwmmmeG
CPCPCPCKCPCKCKCKCKCKCKCKCuuuxxxOGOGzzzzzzzzzzzzzzzzzGGGGxxxuuuqwqwqwqwqGmGGmem
PKPKPKKKPKKKKKKKKKKKKKKKuuxxxOOOzzzzzFFFFFFFFFFFFFzzzzzGGGxxxuuwwwwwwGmmmmGmee
KKKKKKKKKKKKCKKKCKCKCKCuuxxxOOzzzzFFFFFIIIIIIIIIFFFFFzzzGGGxxxuuwwOOGGGmeeeebe
KKPKKKPKKKPKKCPCKCPCKCuuxxOOOzzzFFFFIIIIIIIIIIIIIIIFFFFzzzOGGxxuxOGeemmeOOOGme
CPCPCPCPCPCPCPCPCPCPCuuxxOOOzzFFFIIIIIwLwLwLwLwLwIIIIFFFFzzOvgGGxgGmGeGGGmbOGb
PPPPPPPPPPPPPPPPPPPPuuxxOOzzzFFFIIILPLLLLLLLLLLLLLLLIIIFFFGgmGGOvgxeOGOOmeGmme
CPPPCPPPCPPPCPPPwPPuuxxOGzzzFFIIILLLwLLLwLLLwLLLwLLLwLIIIFlmGvgGgggmGGGGmmemGm
PPPPPPPPPPPPPPPPPLuuxxOOzzzFFIIILLLLLLLLLLLLLLLLLLLLLLLIIIzzGGGvvgxmGmGGmmmeem
LPLPLPLPLPLPLPLPLPuuxxOOzzFFIILLLLLLLLLLLLLLLLLLLzLLLLLLLsiJJGmvvvGmmmmmOOmGGG
RLRLRLBtBtBtBLRLRuuxxOOzzFLIILPLPLPLPLBtBtDzPLPLDzzlDzzzOODszlgmvvvvxGGGOOGGmG
LPLttttttttBtttPLuxxOOzzFLIILPLPLPLPtttDzzzzzzzzzzlllDzOmmGDiJJmGGmOmOGGGGGmem
PtBtBtBtBtBtBtBtuuxxOOzLLIIPPPPPPPBtBtDzlzzzDlzOGzlGGmOOGeGsszlgOOOGOGGmemGmem
tBtBtBtBtBtBtBttnsxOOzzLLIIPPPPPPtDDzzlGGOOGOOGOGGeOGGGGmmmmDszGGmmGmGOOGOOOGm
BtMBMBMBMBMBMBMBusDBOBKLHIRBMBMzzzzzDOOGGmGmmGmeGmemGmGeebebmsDmGmGGmeOGmmGmee
mGBMBMBMBMBMGmBDBGGGzzzEBDzzlzlzzzzzGOOGmmGmemGGGebeeeebbmmGGGeOeemmebGGemGmee
mmOmMGMMGmxdddxdddxdddJsszzmzzzlOlGmOGGmemmememmmmGGebbbbemGmebDJmebbGGGGmmmme
vOggvvvvvddddddddddddvgvGGvvvvvvvvOvvvvvQnQvvOvOvOvvebabbeembbavvGmmGeeebbbbbb
vggvvvgOOdxdxdxdxdxdxvOmeemnnQvgvvggvvvgvvvgvvvvOvvgbbmmGbbbaavRRmmmGbebeebbbb
gvvggggOGeQQQQQQQQQQDQGGeOeevvvvgvvvgvgOgvgvbRvvvggvgRRRARAaggRArRmRRRObRbbRma
vvvggbmmmbhQQhThhQhQQmGGOGmnnQvgvvavvgavggSgRARRGmSSRARRGAARSGSHGARGmmORRRRAAA
vvbgggbebehQQhQhhQhQQmeeeeeeggbgggxggbdShnSSHHSeeGeSNSSNeSSSNSHHmGmSGGGAOmeRSS
vgggvggvvvTQTQTQTQTQQvvvggvvvvvgvkQxddQdASAHSHSRROSeSSNSSSNGGSoSOOSNGRRmSmeSSN
gggggvgggggvgggGgGggbOvvgOOGmvgvvxQxddQdmNuSSGSSSeNRmGSNmNmmeHommSNumArRNmbNNS
vgggggggvgggggOOGeGmemeeemmebbgggTaxdaTdSHmGSNSNNuRAGGRRAemmmSmOmeeuGmmSNmeeSN
mmeeeeeeggeeeGmGmebbvvggDssiissisTTTTTTdHomeNmeNuGeRSHRSmGSHSSGSSSoemmeNuSmmNu
eggeemveevemevebbbggbDDsssssgmmmekTaTTdguebbemeeRRGASomSSSSSHHGeSSSOmGSHSNmeSN
mevfbgfveMDvvDhvvgggbsssisiiiiiimkkkTdkvTgggbbbbARAmHRAHHHHHeeeOmHHGSSeoeGmSNS
meeevmggvbhDffgbbvvgvgpgeegglinskkbbbjkkTbgggggaAAArHAAbeeHoSHSHmHoSmemSGGONOH
ggttttteGveDvDegbgvvvgsMiiALEThiaMbbRjMaddDDbbgggggeHebbbbebSHomeHHSmmSSemGGSS
gfggggvgggfxfxdvggvggggTLtpLtttTtkTdddkBddsnnQibggTggoebAreSSeeeSHmmGSSHSSGmSH
eeeeeveveebddggggggvbisQpTTThppyEkdTddkzddDHRmiDpbbgbbgggbbHobmmHoeSmmeSSNeeHH
CCvCECCBfBgxdbgggvvvgbsQpTppppBpkddKddkBddDgMiinpQpbbbgTggvvbeeeebeHGmeSNSeemm
EEEEEEEEEEEgvvggggbgnnTDllTJPIPLTkKTkkkhdpinpssnnsQQpibvgggvggggbebobeSNNeSSHm
EEEyvEEyEggggvvgggBnnxxDTDLDDzJJTTccccppppppphsssiipQppggvggvgvbbbbbbbSNuSSHHm
KKEKEKEKgggggggbbhhhiuxDQJTEwIIRPLLcddpppphppppphpppppppbbbggggebbbbbSNNmmHHoe
yKyKyKyggbgbbbbppppQpnnnxDDDDiBppcBcddBpppppppppppBpnpspBTTbggggggvvmNNuebHoSS
EKEEEKggbbbgbbhphMppppnnniissppppdMapppphpAAAAAAAhhhhhMQpbbbbgbgbgggeeuebbbSHH
EEEEvggbgggbgbppMpppppBnsnnnDsBpBdpaBpppppAAAAAAwwwwwllQQibbbgvvvgvvvbeevebHHH
EgggggggggbbbhphphhphpppnnnnnssDpdiaippphphwwwwwwwlllllDDQigbggvgggvvgeegbbeoH
gvvvgggbbpppphppppppppBppnnnnnnsnsnppipppppphihillllsiiinQnngbgvvgvvvvvgbaabbb
gvgvbbbpppppQhhphphphphpppnnnninnnsnsDppppppipipiiiiiiininQiiggggvgggvggvvgbbb
vggbgppppppQppppppppphphphphuuuxsxiinininnnnnnninnniinnnnnnMphgbggvvvgggggvgvb
bbbphppppQpphhphhhyrEryrErrryruuudxaxsxsDiiiiiiiinnniinniphpMppgbbgvgggggggggv
bbppppppQppphhhhhyryryryryrrrrrruduauxsininininnnnnnnnnpphpppppinbgbggvgvgggvv
pphphpQQpphphhhhyyyyyyyyyryryrrrrgBauuuinnninnnnnnnnpphppphphphphnngbbTggggvgv
pppppQphphppphphyyyyyyyyryryrrrrrcrhegpnninnnnnnppppppppppphphpMppppnbTbbgvggg
hphpQphpppppphphhyyyyyyyyyyryryrycchiipphppppppppppphppppppppphMMhhphnnTgTbggg
ppQQphBpppppppphhhyyyyphhhphhpppphhhphppipBpphppppppppphpppphpppMMppphnigbTbgg
pQQphphphppphppppphhhphhpphpppppsnspnnnpippppppppppppphphphphphhhMMpnnininbbbb`;
// the colours are a, b, c... in the picture, from dark to light, then A, B, C...
const HALF = pixels(
  rowsOf(ROAD),
  Object.fromEntries(
    COLOURS.map((colour, i) => [String.fromCharCode(i < 26 ? 97 + i : 39 + i), `fill="${colour}"`])
  ),
  true
);

export default {
  colours: {
    face: '#fdfdf9',
    ink: '#33415f',
    red: '#c2407f',
    back: '#8fc4ea',
    line: '#7f8fe0',
    emblem: '#c2407f',
    gold: '#dc8f1c',
    edge: '#a9b8dc',
  },
  art: {
    letters,
    // the suits in squares, in flower where they're big
    pip: (which, place) => (place === 'middle' ? FLOWERY : PLAIN)[which],
    // a wreath of hydrangeas
    ace: () =>
      `<path class="k-soft" d="${WREATH[1]}"/><path opacity=".75" d="${WREATH[0]}"/><path class="k-gold" fill="currentColor" d="${WREATH[2]}"/>`,
    // a swallow, an otter and a water buffalo
    court: (rank, put, which) => COURT[rank](which),
    // the arrow in squares
    recycle: () => `<path d="${AGAIN}"/>`,
    // the road from both ends
    back: (c) => back(c, twoWay(`<g transform="translate(5 5)">${HALF}</g>`)),
  },
};
