// Ang mga salita ng laro sa Filipino, na may parehong mga susi gaya ng sa en-US.js. Maikli at simple, at “ikaw” ang tawag sa
// naglalaro. Nasa js/i18n.js kung paano ito gumagana.
//
// Kapag may binago: huwag galawin ang mga susi at bawat {pangalan}, at patakbuhin ang `node tests/texts.mjs`. Dapat pareho ang
// mga numero sa Ingles.
//
// Mga salita sa laro: card = baraha, deck = deck, pile = tumpok, foundation = foundation, cell = cell, column = column,
// suit = suit, run = hilera, hidden card = nakataob na baraha, turn up = bumukas, a deal o a game = laro, move = galaw,
// Daily Deal = Laro ng Araw, Theme Shuffle = Halo-halong Tema. Ingles ang tawag sa mga baraha (king, hearts), gaya ng nakasanayan.
//
// Dalawa ang anyo ng may bilang: `one` ang sa mga numerong hindi sinusundan ng “na” (5 galaw), at `other` ang sa mga nagtatapos sa
// 4, 6 o 9 (4 na galaw). Kaya hindi lang para sa isa ang `one`, at dapat nasa parehong anyo ang {n}.
export default {
  // ---------------- sa iba’t ibang lugar ----------------
  'common.help': 'Tulong',
  'common.close': 'Isara',
  'common.daily': 'Laro ng Araw',

  // ---------------- ang menu ----------------
  'menu.card': 'Baligtarin ang baraha',
  'menu.play': 'Maglaro',
  'menu.continue': 'Ituloy',
  'menu.games': 'Mga Laro',
  'menu.dailyWon': '{date}, panalo',
  'menu.calendar': 'Kalendaryo ng mga Laro ng Araw',
  'menu.shuffle': 'Halo-halong Tema',
  'menu.themes': 'Mga Tema',
  'menu.stats': 'Istatistika',
  'menu.options': 'Mga Opsyon',
  'menu.moreGames': 'Iba pang laro sa mundong ito',

  // ---------------- ang mesa ----------------
  'bar.menu': 'Menu',
  'bar.new': 'Bagong laro',
  'bar.undo': 'I-undo',
  'bar.hint': 'Hint',
  'bar.finish': 'Tapusin',
  'bar.moves': { one: '{n} galaw', other: '{n} na galaw' }, // (kaunti lang ang espasyo)
  // para sa mga screen reader: ang mga baraha at ang mga puwesto nila, ayon sa suit: diamonds, hearts, spades at clubs
  'table.board': 'Mesa ng solitaire',
  'table.deck': 'Deck',
  'table.cell': 'Cell',
  'table.done': 'Tapos na',
  'table.foundation.0': 'Foundation ng diamonds',
  'table.foundation.1': 'Foundation ng hearts',
  'table.foundation.2': 'Foundation ng spades',
  'table.foundation.3': 'Foundation ng clubs',
  'card.0': '{rank} ng diamonds',
  'card.1': '{rank} ng hearts',
  'card.2': '{rank} ng spades',
  'card.3': '{rank} ng clubs',
  'card.hidden': 'Nakataob na baraha',

  // ---------------- maiikling mensahe sa itaas ng bar ----------------
  'say.shuffling': 'Binabalasa…',
  'say.thinking': 'Nag-iisip…',
  'say.noMoves': 'Wala nang galaw',
  'say.lost': 'Hindi na ito maipapanalo',
  'say.notSure': 'Hindi tiyak kung maipapanalo pa',
  'say.noHelp': 'Wala nang galaw na makakatulong',
  'say.noDaily': 'Hindi magawa ang Laro ng Araw ngayon',
  'say.deckEmpty': 'Wala nang baraha sa deck',
  'say.fillColumns': 'Lagyan muna ang mga bakanteng column',
  'say.pairFirst': 'Kumuha muna ng isang pares',
  'say.noGaps': 'Walang puwang na isasara',
  'say.canMove': {
    one: '{n} baraha lang ang maililipat ngayon',
    other: '{n} na baraha lang ang maililipat ngayon',
  },
  'say.suit.0': 'Kumpleto na ang diamonds',
  'say.suit.1': 'Kumpleto na ang hearts',
  'say.suit.2': 'Kumpleto na ang spades',
  'say.suit.3': 'Kumpleto na ang clubs',
  'say.runs': { one: '{n} hilera na lang', other: '{n} na hilera na lang' },
  'say.peaks': { one: '{n} tuktok na lang', other: '{n} na tuktok na lang' },
  'say.columns': { one: '{n} column na lang', other: '{n} na column na lang' },
  'say.shuffleOff': 'Naka-off na ang Halo-halong Tema',
  'say.unlocked': 'Naka-unlock na ang lahat ng tema. Salamat!',
  'say.noLanguage': 'Hindi ma-load ang wikang iyon ngayon',

  // ---------------- mga pop-up ----------------
  'new.title': 'Bagong laro',
  'new.loss': 'Bibilangin na talo ang larong ito.',
  'new.deal': 'Bagong mga baraha',
  'new.again': 'Ulitin ang larong ito',
  'new.keep': 'Ituloy ang laro',
  // (hint, kapag hindi na tiyak ang panalo)
  'back.looking': 'Hinahanap kung saan ka pa puwedeng manalo…',
  'back.found': {
    one: '{n} galaw ang nakaraan, puwede ka pang manalo.',
    other: '{n} na galaw ang nakaraan, puwede ka pang manalo.',
  },
  'back.none': 'Wala ring nahanap na daan sa panalo bago nito.',
  'back.go': { one: 'Bawiin ang {n} galaw', other: 'Bawiin ang {n} na galaw' },
  'back.hint': 'Magpakita pa rin ng hint',
  'won.title': 'Panalo ka!',
  'won.daily': 'Laro ng Araw.',
  'won.dailyOf': 'Laro ng Araw, {date}.',
  'won.score': {
    one: '{points} puntos sa {time} at {n} galaw.',
    other: '{points} puntos sa {time} at {n} na galaw.',
  },
  'won.count': { one: '{game}: {n} panalo sa {played}.', other: '{game}: {n} na panalo sa {played}.' },
  'won.watch': 'Panoorin ang mga baraha',
  'daily.title': 'Simulan ang Laro ng Araw?',
  'daily.loss': 'Bibilangin na talo ang larong hindi mo pa tapos.',
  'daily.start': 'Simulan ang Laro ng Araw',
  'daily.keep': 'Ituloy ang laro ko',

  // ---------------- ang kalendaryo ng mga Laro ng Araw ----------------
  'calendar.back': 'Nakaraang buwan',
  'calendar.on': 'Susunod na buwan',
  'calendar.row': { one: '{n} araw na sunod-sunod', other: '{n} na araw na sunod-sunod' },
  'calendar.most': 'Pinakamahaba: {n}',
  'calendar.noRow': 'Manalo ng isa para magsimula',
  // (tungkol sa napiling araw)
  'calendar.open': 'Hindi pa naipapanalo',
  'calendar.won': 'Panalo na may {points} puntos',
  'calendar.other': 'Panalo sa {game}',
  'calendar.here': 'Nasa mesa ngayon',
  'calendar.done': 'Panalo', // (para sa mga screen reader)
  'calendar.again': 'Laruin ulit',

  // ---------------- pagpili ng laro ----------------
  'games.help': 'Paano laruin ang {game}',
  'games.kinds': 'Mga uri ng {game}',
  'games.inProgress': 'Hindi pa tapos: {what}',
  'games.later': 'Mula sa susunod na laro: {what}',

  // ---------------- mga tema, istatistika at opsyon ----------------
  'themes.any': 'Pumili para sa akin',
  'themes.favorites': 'Mga Paborito',
  'themes.favorite': 'Paborito',
  'themes.onlyFavorites': 'Ito lang ang pagpalit-palitin',
  'themes.noFavorites': 'I-tap ang puso sa temang gusto mo, at makikita mo ito rito.',
  'themes.locked': 'Naka-lock',
  'themes.lockedFavorites': 'Hindi kasama sa halo ang mga naka-lock dito hangga’t hindi mo ina-unlock.',
  'unlock.title': 'Lahat ng Tema',
  'unlock.about': 'Pumili sa lahat ng naka-lock ({n}), at sa bawat bago',
  'unlock.theme': 'Naka-lock na tema ang {theme}. {n} ang naka-lock sa lahat.',
  'unlock.themes': 'May mga naka-lock na tema ({n}), at may sariling deck ang bawat isa.',
  'unlock.text':
    'Isang bili lang, naka-unlock na ang lahat, pati ang bawat bago. Puwede ka nang pumili ng kahit alin, at manatili roon hangga’t gusto mo.',
  'unlock.shuffle': 'Dumadaan pa rin ang Halo-halong Tema sa lahat ng tema kahit wala ito.',
  'unlock.buy': 'I-unlock ang Lahat ng Tema',
  'unlock.buyFor': 'I-unlock ang lahat sa {price}',
  'unlock.restore': 'I-restore ang binili',
  'unlock.loading': 'Nilo-load ang presyo…',
  'unlock.waiting': 'Hinihintay ang Google Play…',
  'unlock.unreachable': 'Hindi maabot ang Google Play ngayon. Subukan ulit mamaya.',
  'unlock.failed': 'Hindi natuloy ang pagbili. Subukan ulit mamaya.',
  'unlock.pending': 'Hinihintay pa ng Google Play ang bayad. Maa-unlock ang mga tema kapag dumating na ito.',
  'unlock.none': 'Walang maire-restore sa Google account na ito.',
  'stats.played': 'Mga nalaro',
  'stats.won': 'Mga panalo',
  'stats.rate': 'Porsiyento ng panalo',
  'stats.streak': 'Sunod-sunod na panalo',
  'stats.bestStreak': 'Pinakamahaba',
  'stats.bestTime': 'Pinakamabilis na panalo',
  'stats.bestMoves': 'Pinakatipid sa galaw',
  'stats.bestScore': 'Pinakamataas na puntos',
  'stats.daily': 'Mga Laro ng Araw na panalo',
  'stats.reset': 'Burahin ang istatistika',
  'global.title': 'Global Stats',
  'global.period': 'Panahon',
  'global.day': 'Ngayon',
  'global.week': 'Linggong ito',
  'global.month': 'Buwang ito',
  'global.all': 'Kabuuan',
  'global.loading': 'Nilo-load…',
  'global.failed': 'Hindi ma-load ang Global Stats ngayon.',
  'global.retry': 'Subukan ulit',
  'global.players': 'Mga manlalaro',
  'global.started': 'Mga sinimulang laro',
  'global.won': 'Mga naipanalong laro',
  'global.left': 'Mga iniwang laro',
  'global.clean': 'Panalo nang walang hint o undo',
  'global.winTime': 'Karaniwang oras bago manalo',
  'global.time': 'Oras ng paglalaro',
  'global.moves': 'Mga nagawang galaw',
  'global.hints': 'Mga nagamit na hint',
  'global.undos': 'Mga binawing galaw',
  'global.topGame': 'Pinakamadalas laruin',
  'global.hardest': 'Pinakamahirap na laro',
  'global.easiest': 'Pinakamadaling laro',
  'global.topTheme': 'Pinakasikat na tema',
  'global.games': 'Bilang sa bawat laro',
  'global.ends': 'Panalo: {won} · Iniwan: {left}',
  'global.none': 'Wala pa',
  'global.themes': 'Mga Tema',
  'global.themesNote': 'Ang mga temang pinili ng mga manlalaro. Hiwalay ang bilang ng Halo-halong Tema.',
  'global.takePart': 'Bilangin dito ang mga laro ko',
  'global.note': 'Mga numero lang ang ipinapadala, at walang nagsasabi kung sino ka.',
  'global.utc': 'Nagsisimula ang bawat araw sa hatinggabi UTC.',
  'reset.title': 'Burahin ang istatistika?',
  'reset.text': 'Babalik sa zero ang lahat ng laro, pati ang mga Laro ng Araw. Hindi na ito mababawi.',
  'reset.yes': 'Burahin',
  'reset.no': 'Kanselahin',
  'options.language': 'Wika (Language)', // (pati sa Ingles, para sa napadpad dito na hindi marunong mag-Filipino)
  'options.winnable': 'Mga larong maipapanalo lang',
  'options.baby': 'Baby Mode (madadaling laro)',
  'options.lightCards': 'Puting baraha sa madilim na tema',
  'options.autoFinish': 'Kusang tapusin kapag puwede na',
  'options.leftHanded': 'Deck sa kaliwa',
  'options.sound': 'Tunog',
  'options.vibration': 'Pag-vibrate',
  'options.reduceMotion': 'Bawasan ang paggalaw',
  'options.motionNote': 'Hinihiling ng device mo na bawasan ang paggalaw.',
  'options.howToPlay': 'Paano maglaro',
  'options.privacy': 'Privacy',
  'options.versionBy': 'Atmospheric Solitaire {version} ni\u00a0Danny\u00a0Hand',
  'options.backup': 'Backup',
  'options.save': 'I-save',
  'options.saveTo': 'I-save sa isang file',
  'options.load': 'I-load',
  'options.loadFrom': 'Mag-load ng file',
  'backup.title': 'I-load ang backup na ito?',
  'backup.text':
    'Mula ito noong {date}. Papalitan nito ang mga laro, istatistika at opsyon sa device na ito.',
  'backup.won': 'Mga panalo: {there} sa backup, {here} sa device na ito.',
  'backup.yes': 'I-load ang backup',
  'backup.no': 'Kanselahin',
  'say.backup.saved': 'Na-save na ang backup',
  'say.backup.downloads': 'Nasa mga download mo ang backup',
  'say.backup.loaded': 'Na-load na ang backup mo',
  'say.backup.wrong': 'Hindi backup ng larong ito ang file na iyon',
  'say.backup.failed': 'Hindi ma-save ang backup ngayon',
  'say.backup.noRoom': 'Walang espasyo para sa backup na ito',
  // (nasa mga app lang ang mga ito)
  'options.updateCheck': 'Maghanap ng update sa pagbukas',
  'options.updateNow': 'Maghanap ng update ngayon',
  'say.newest': 'Nasa iyo ang pinakabagong bersiyon',
  'say.noAnswer': 'Hindi makapaghanap ng update ngayon',
  'update.title': 'May bagong bersiyon',
  'update.text': 'Lumabas na ang bersiyon {tag}. {here} ang nasa iyo.',
  'update.open': 'Buksan ang page nito',
  'update.later': 'Hindi muna',
  'exit.title': 'Lumabas sa laro?',
  'exit.text': 'Mananatili ang mga baraha mo kung nasaan ang mga ito.',
  'exit.yes': 'Lumabas',
  'exit.no': 'Manatili',

  // ---------------- Tulong: ang pareho sa lahat ng laro ----------------
  'help.sections': 'Mga bahagi',
  'help.overview': 'Ang mga laro',
  'help.overview.text':
    'Pang-isang manlalaro ang lahat ng ito, at may dalawang uri. Mag-tap ng laro para makita ang mga patakaran nito.',
  'group.sort': 'Pagsunod-sunurin ang mga baraha',
  'group.sort.about':
    'Ayusin ang lahat ng baraha, mula king hanggang alas. Maraming dapat planuhin, at may katagalan ang bawat laro.',
  'group.clear': 'Ubusin ang nasa mesa',
  'group.clear.about':
    'Magtanggal ng mga baraha hanggang maubos ang nasa mesa, o halos maubos. Mas mabilis ang mga ito, at madaling matutunan.',
  'help.basics': 'Mga batayan',
  'help.moving': 'Paglipat ng baraha',
  'help.moving.text': 'I-tap ito, at pupunta ito kung saan bagay. O ikaw mismo ang mag-drag nito roon.',
  'help.deck.text': 'I-tap ito para sa dagdag na baraha. Iba-iba ang gamit nito sa bawat laro.',
  'help.finish.text':
    'Sa mga larong pinagsusunod-sunod ang mga baraha, lumalabas ang button na ito kapag madadaling galaw na lang ang natitira. I-tap ito, at kusang gagalaw ang mga baraha.',
  'help.undo.text': 'Binabawi ang huli mong galaw, tapos ang nauna roon, at tuloy-tuloy pa.',
  'help.hint.text':
    'Ipinapakita ang susunod na galaw patungo sa panalo. I-tap ang barahang umiilaw para gawin iyon. Kung wala itong mahanap na daan sa panalo, sasabihin nito, at puwede kang bumalik kung saan ka pa puwedeng manalo, o magpakita ng galaw na makakatulong pa rin. Sa {games}, sinasabi rin nito kapag hindi na maipapanalo ang laro.',
  'help.new.text':
    'Namimigay ng ibang mga baraha, o ng pareho ulit. Bibilangin na talo ang larong nilalaro mo.',
  'help.menu.text':
    'Dito ka puwedeng lumipat sa ibang laro. Hihintayin ka ng bawat isa kung saan ka tumigil.',
  'help.help.text':
    'Binubuksan ang page na ito sa mga patakaran ng nilalaro mo. Nakahinto muna ang orasan habang nagbabasa ka.',
  'help.keys': 'Sa keyboard',
  'help.keys.text':
    'Binabawi ng Z ang isang galaw, nagbibigay ng hint ang H, ginagamit ng D ang deck, para sa bagong laro ang N, at binubuksan ng ? ang page na ito.',
  'help.keys.full': 'Pinupuno ng F11 ang buong screen, o ibinabalik ito sa window.', // (nasa mga app lang para sa Windows at Linux)
  'help.deals': 'Pamimigay ng baraha',
  'help.winnable.text':
    'Hangga’t naka-on ito sa Mga Opsyon, maipapanalo ang bawat laro. Kapag wala ito, bahala na ang suwerte.',
  'help.baby': 'Baby Mode',
  'help.baby.text': 'Nasa Mga Opsyon din ito. Madadaling laro lang ang ibinibigay nito.',
  'help.daily.text':
    'May bago ang bawat laro araw-araw, na pareho para sa lahat. Palagi itong maipapanalo. Nasa kalendaryo sa tabi nito ang sa mga nakaraang araw, at ipinapakita rin nito kung ilang araw kang sunod-sunod na nanalo.',
  'help.stats.text':
    'May sarili nito ang bawat laro. Magkahiwalay ang bilang ng Draw 1 at Draw 3, at ganoon din ang isa, dalawa at apat na suit.',
  'help.by': 'Laro ni {site} ang Atmospheric Solitaire',
  'help.enjoy': 'Taos-pusong umaasa si Danny na magugustuhan mo ito.',

  // ---------------- Tulong: ang bawat laro ----------------
  'how.goal': 'Layunin',
  'how.moving': 'Paglipat',
  'how.columns': 'Mga column',
  'how.cells': 'Mga cell',
  'how.together': 'Sabay na paglipat',
  'how.away': 'Pagtatapon',
  'how.pairs': 'Mga pares',
  'how.which': 'Aling baraha',
  'how.empty': 'Mga bakanteng column',
  'how.hidden': 'Mga nakataob na baraha',
  'how.pile': 'Ang tumpok na 13',
  'how.deck': 'Ang deck',
  'how.noDeck': 'Walang deck',
  'how.draw': 'Draw 1 o Draw 3',
  'how.suits': 'Mga suit',
  'how.choosing': 'Pagpili',
  'how.back': 'Pagbawi',
  'how.points': 'Puntos',
  'how.tip': 'Tip',

  'klondike.name': 'Klondike',
  'klondike.about': 'Ang klasiko', // (32 letra ang pinakamahaba, para sa pilian ng laro)
  'klondike.intro':
    'Ang klasikong laro na Solitaire lang ang tawag ng karamihan. Kaunting suwerte, at kaunting pagpaplano.',
  'klondike.goal':
    'Buuin ang apat na foundation mula alas hanggang king, isang suit sa bawat isa. Iyon ang mga puwestong may mapusyaw na alas.',
  'klondike.columns':
    'Pababa nang isa-isa ang mga baraha, pula sa itim at itim sa pula. Puwedeng ilipat nang sabay ang mga barahang magkakasunod.',
  'klondike.empty': 'King lang ang puwede roon, mag-isa man o kasama ang mga nakapatong dito.',
  'klondike.hidden': 'Bumubukas ang mga ito kapag wala nang nakapatong.',
  'klondike.deck':
    'I-tap ito para buksan ang mga susunod na baraha. Puwede mong gamitin ang nasa ibabaw. Kapag ubos na ang deck, i-tap ang puwesto nito para ulitin, kahit ilang beses.',
  'klondike.draw':
    'Iyon ang bilang ng barahang binubuksan ng deck sa bawat tap. Mas madali ang Draw 1. Pinipili mo ito sa Mga Laro.',
  'klondike.back':
    'Puwedeng ibalik sa column ang barahang nasa ibabaw ng foundation, kung makakatulong ito roon.',
  'klondike.points':
    '10 sa bawat baraha sa foundation, 5 sa bawat nakataob na barahang bumukas, at 5 sa barahang galing sa deck na inilagay mo sa column. 15 ang bawas sa pagbawi ng baraha mula sa foundation.',
  'klondike.tip':
    'Unahing buksan ang mga nakataob na baraha. At huwag ubusin ang isang column hangga’t wala kang king para dito.',
  'klondike.option.1': 'Draw 1',
  'klondike.option.3': 'Draw 3',

  'double-klondike.name': 'Double Klondike',
  'double-klondike.choice': 'Double',
  'double-klondike.about': 'Dalawang deck, siyam na column',
  'double-klondike.intro':
    'Klondike na may dalawang deck. Mas matagal, pero mas banayad: maipapanalo ang halos lahat ng laro.',
  'double-klondike.goal':
    'Buuin ang walong foundation mula alas hanggang king, dalawa sa bawat suit. Iyon ang mga puwestong may mapusyaw na alas.',
  'double-klondike.columns':
    'Pababa nang isa-isa ang mga baraha, pula sa itim at itim sa pula. Puwedeng ilipat nang sabay ang mga barahang magkakasunod.',
  'double-klondike.empty': 'King lang ang puwede roon, mag-isa man o kasama ang mga nakapatong dito.',
  'double-klondike.hidden': 'Bumubukas ang mga ito kapag wala nang nakapatong.',
  'double-klondike.deck':
    'I-tap ito para buksan ang susunod na baraha. Puwede mong gamitin ang nasa ibabaw. Kapag ubos na ang deck, i-tap ang puwesto nito para ulitin, kahit ilang beses.',
  'double-klondike.back':
    'Puwedeng ibalik sa column ang barahang nasa ibabaw ng foundation, kung makakatulong ito roon.',
  'double-klondike.points':
    '10 sa bawat baraha sa foundation, 5 sa bawat nakataob na barahang bumukas, at 5 sa barahang galing sa deck na inilagay mo sa column. 15 ang bawas sa pagbawi ng baraha mula sa foundation.',
  'double-klondike.tip':
    'Nasa mga column sa kanan ang pinakamaraming nakataob na baraha, kaya doon magsimula.',

  'spider.name': 'Spider',
  'spider.about': 'Bumuo ng mahahabang hilera',
  'spider.intro':
    'Mahahabang hilera ng baraha, na gawa sa dalawang deck. May katagalan ito: banayad sa isang suit, mahirap sa apat.',
  'spider.goal':
    'Bumuo ng walong hilera mula king hanggang alas, isang suit sa bawat isa. Kusang umaalis sa mesa ang kumpletong hilera.',
  'spider.columns':
    'Puwedeng ipatong ang kahit anong baraha sa mas mataas dito nang isa, anuman ang suit. Pero ang magkakaparehong suit lang ang sabay na naililipat.',
  'spider.empty': 'Puwede roon ang kahit anong baraha o hilera.',
  'spider.hidden': 'Bumubukas ang mga ito kapag wala nang nakapatong.',
  'spider.deck':
    'I-tap ito para madagdagan ng isang baraha ang bawat column. Limang beses mo itong magagawa, pero hindi habang may bakanteng column.',
  'spider.suits':
    'Banayad na simula ang isang suit. Kailangan ng kaunting plano sa dalawa, at mahirap ang apat. Pinipili mo ito sa Mga Laro.',
  'spider.points':
    '130 sa kumpletong hilera, at 5 sa bawat nakataob na barahang bumukas. Kapag nanalo ka, may dagdag na isa sa bawat galaw na kulang sa 300.',
  'spider.tip': 'Bumuo sa iisang suit kung kaya, at gamitin ang mga bakanteng column para ayusin ang iba.',
  'spider.option.1': '1 suit',
  'spider.option.2': '2 suit',
  'spider.option.4': '4 na suit',

  'freecell.name': 'FreeCell',
  'freecell.about': 'Walang nakatago: magplano',
  'freecell.intro':
    'Nakabukas ang lahat ng baraha mula sa simula. Kaya puro pagpaplano ito, at halos walang suwerte.',
  'freecell.goal':
    'Buuin ang apat na foundation mula alas hanggang king, isang suit sa bawat isa. Iyon ang mga puwestong may mapusyaw na alas.',
  'freecell.columns': 'Pababa nang isa-isa ang mga baraha, pula sa itim at itim sa pula.',
  'freecell.cells':
    'Ang apat na puwestong walang alas. Isang baraha ang kasya sa bawat isa, kahit gaano katagal.',
  'freecell.together':
    'Puwedeng ilipat nang sabay ang mga barahang magkakasunod kung may lugar: lima kapag bakante ang lahat ng cell, mas kaunti sa bawat cell na may laman, at doble kapag may bakanteng column.',
  'freecell.empty': 'Puwede roon ang kahit anong baraha.',
  'freecell.noDeck': 'Nasa mesa ang lahat ng baraha mula sa simula.',
  'freecell.back':
    'Puwedeng ibalik sa column ang barahang nasa ibabaw ng foundation, kung makakatulong ito roon.',
  'freecell.points':
    '10 sa bawat baraha sa foundation. 15 ang bawas sa pagbawi ng isa. Kapag nanalo ka, may dagdag na isa sa bawat galaw na kulang sa 200.',
  'freecell.tip': 'Hanapin muna ang mga alas at mga 2, at panatilihing bakante ang mga cell hangga’t kaya.',

  'eight-off.name': 'Eight Off',
  'eight-off.choice': 'Eight Off',
  'eight-off.about': 'Walong cell, iisang suit',
  'eight-off.intro':
    'Ang ninuno ng FreeCell. Doble ang dami ng cell nito, pero sa kapareho lang na suit naipapatong ang mga baraha.',
  'eight-off.goal':
    'Buuin ang apat na foundation mula alas hanggang king, isang suit sa bawat isa. Iyon ang mga puwestong may mapusyaw na alas.',
  'eight-off.columns':
    'Pababa nang isa-isa ang mga baraha sa iisang suit, gaya ng 5 ng hearts sa 6 ng hearts.',
  'eight-off.cells':
    'Isang baraha ang kasya sa bawat isa sa walo, kahit gaano katagal. May laman na ang apat sa simula.',
  'eight-off.together':
    'Puwedeng ilipat nang sabay ang mga barahang magkakasunod kung may lugar: mas marami nang isa kaysa sa mga bakanteng cell.',
  'eight-off.empty': 'King lang ang puwede roon, mag-isa man o kasama ang mga nakapatong dito.',
  'eight-off.noDeck': 'Nasa mesa ang lahat ng baraha mula sa simula.',
  'eight-off.back':
    'Puwedeng ibalik sa column ang barahang nasa ibabaw ng foundation, kung makakatulong ito roon.',
  'eight-off.points':
    '10 sa bawat baraha sa foundation. 15 ang bawas sa pagbawi ng isa. Kapag nanalo ka, may dagdag na isa sa bawat galaw na kulang sa 200.',
  'eight-off.tip': 'Sa dami ng cell, madaling mapuno ang mga ito. Panatilihing bakante ang dalawa o tatlo.',

  'yukon.name': 'Yukon',
  'yukon.about': 'Klondike na walang deck',
  'yukon.intro':
    'Klondike na walang deck. Naililipat ang buong patong ng mga baraha, kahit wala sa ayos ang mga ito.',
  'yukon.goal':
    'Buuin ang apat na foundation mula alas hanggang king, isang suit sa bawat isa. Iyon ang mga puwestong may mapusyaw na alas.',
  'yukon.moving':
    'Naililipat ang kahit anong nakabukas na baraha, at kasama nito ang lahat ng nakapatong, nasa ayos man o wala.',
  'yukon.columns':
    'Ipinapatong ito sa barahang mas mataas nang isa at iba ang kulay: pula sa itim, o itim sa pula.',
  'yukon.empty': 'King lang ang puwede roon, mag-isa man o kasama ang mga nakapatong dito.',
  'yukon.hidden': 'Bumubukas ang mga ito kapag wala nang nakapatong.',
  'yukon.noDeck': 'Nasa mesa ang lahat ng baraha mula sa simula.',
  'yukon.back':
    'Puwedeng ibalik sa column ang barahang nasa ibabaw ng foundation, kung makakatulong ito roon.',
  'yukon.points':
    '10 sa bawat baraha sa foundation, at 5 sa bawat nakataob na barahang bumukas. 15 ang bawas sa pagbawi ng baraha mula sa foundation. Kapag nanalo ka, may dagdag na isa sa bawat galaw na kulang sa 200.',
  'yukon.tip':
    'Buksan agad ang mga nakataob na baraha hangga’t kaya. Baka kasama roon ang mga alas at mga 2.',

  'russian.name': 'Russian Solitaire',
  'russian.choice': 'Russian',
  'russian.about': 'Mas mahirap na Yukon, isang suit',
  'russian.intro':
    'Ang mahirap na pinsan ng Yukon. Iisa lang ang mapapatungan ng bawat baraha: ang kasunod nito sa suit.',
  'russian.goal':
    'Buuin ang apat na foundation mula alas hanggang king, isang suit sa bawat isa. Iyon ang mga puwestong may mapusyaw na alas.',
  'russian.moving':
    'Naililipat ang kahit anong nakabukas na baraha, at kasama nito ang lahat ng nakapatong, nasa ayos man o wala.',
  'russian.columns':
    'Ipinapatong ito sa kasunod na mas mataas na baraha ng parehong suit, gaya ng 5 ng hearts sa 6 ng hearts.',
  'russian.empty': 'King lang ang puwede roon, mag-isa man o kasama ang mga nakapatong dito.',
  'russian.hidden': 'Bumubukas ang mga ito kapag wala nang nakapatong.',
  'russian.noDeck': 'Nasa mesa ang lahat ng baraha mula sa simula.',
  'russian.back':
    'Puwedeng ibalik sa column ang barahang nasa ibabaw ng foundation, kung makakatulong ito roon.',
  'russian.points':
    '10 sa bawat baraha sa foundation, at 5 sa bawat nakataob na barahang bumukas. 15 ang bawas sa pagbawi ng baraha mula sa foundation. Kapag nanalo ka, may dagdag na isa sa bawat galaw na kulang sa 200.',
  'russian.tip':
    'Kaunti lang ang galaw na mapagpipilian, kaya tingnan ang lahat. Madalas na pinakamaganda ang nagbubukas ng nakataob na baraha.',

  'scorpion.name': 'Scorpion',
  'scorpion.about': 'Bumuo ng apat na hilera',
  'scorpion.intro':
    'May mga hilera ito gaya ng Spider, at naililipat ang kahit anong baraha, gaya ng sa Yukon. Tumingin munang mabuti: nanunusok ang maling galaw.',
  'scorpion.goal':
    'Bumuo ng apat na hilera mula king hanggang alas, isang suit sa bawat isa. Kusang umaalis sa mesa ang kumpletong hilera.',
  'scorpion.moving':
    'Naililipat ang kahit anong nakabukas na baraha, at kasama nito ang lahat ng nakapatong, nasa ayos man o wala.',
  'scorpion.columns':
    'Naipapatong lang ito sa kasunod na mas mataas na baraha ng parehong suit, gaya ng 5 ng hearts sa 6 ng hearts, kapag walang nakapatong doon.',
  'scorpion.empty': 'Puwede roon ang kahit anong baraha, kasama ang lahat ng nakapatong dito.',
  'scorpion.hidden': 'Bumubukas ang mga ito kapag wala nang nakapatong.',
  'scorpion.deck':
    'Tatlong baraha lang ang laman nito. I-tap ito kung kailan mo gusto, at pupunta ang mga ito sa unang tatlong column.',
  'scorpion.points': '130 sa kumpletong hilera, at 5 sa bawat nakataob na barahang bumukas.',
  'scorpion.tip':
    'Itabi ang deck hanggang wala ka nang magalaw, dahil tinatakpan ng mga baraha nito ang dulo ng tatlong column.',

  'forty-thieves.name': 'Forty Thieves',
  'forty-thieves.about': 'Dalawang deck, mahabang pasensya',
  'forty-thieves.intro':
    'Mabagal at pinag-iisipan, na may dalawang deck ng baraha. Minsan mo lang ito madadaanan, kaya mahalaga ang bawat galaw.',
  'forty-thieves.goal':
    'Buuin ang walong foundation mula alas hanggang king, dalawa sa bawat suit. Iyon ang mga puwestong may mapusyaw na alas.',
  'forty-thieves.columns':
    'Pababa nang isa-isa ang mga baraha sa iisang suit, gaya ng 5 ng hearts sa 6 ng hearts. Puwedeng ilipat nang sabay ang mga barahang magkakasunod.',
  'forty-thieves.empty': 'Puwede roon ang kahit anong baraha.',
  'forty-thieves.deck':
    'I-tap ito para buksan ang susunod na baraha. Puwede mong gamitin ang nasa ibabaw. Isang beses lang madadaanan ang deck.',
  'forty-thieves.back':
    'Puwedeng ibalik sa column ang barahang nasa ibabaw ng foundation, kung makakatulong ito roon.',
  'forty-thieves.points':
    '10 sa bawat baraha sa foundation. 15 ang bawas sa pagbawi ng isa. Kapag nanalo ka, may dagdag na isa sa bawat galaw na kulang sa 300.',
  'forty-thieves.tip':
    'Napakahalaga ng bakanteng column, kaya umubos agad ng isa. At huwag gamitin ang deck habang may magagawa pa sa mesa.',

  'canfield.name': 'Canfield',
  'canfield.about': 'Ubusin ang tumpok na 13 baraha',
  'canfield.intro':
    'Maliit at mabilis, na may apat na maikling column. Ang sikreto ay ubusin ang isang tumpok na 13 baraha.',
  'canfield.goal':
    'Buuin ang apat na foundation, isang suit sa bawat isa. Nasa isa na ang unang baraha nito mula sa simula, at sa kaparehong ranggo magsisimula ang iba. Pagkatapos ng king, alas ang kasunod.',
  'canfield.columns':
    'Pababa nang isa-isa ang mga baraha, pula sa itim at itim sa pula, at ipinapatong ang king sa alas. Puwedeng ilipat nang sabay ang mga barahang magkakasunod.',
  'canfield.pile': 'Puwede mong gamitin ang nasa ibabaw nito. Pagkatapos, bubukas ang kasunod.',
  'canfield.empty':
    'Kusang pumupunta roon ang nasa ibabaw ng tumpok. Kapag ubos na ang tumpok, puwede roon ang kahit anong baraha.',
  'canfield.deck':
    'I-tap ito para buksan ang susunod na tatlong baraha. Puwede mong gamitin ang nasa ibabaw. Kapag ubos na ang deck, i-tap ang puwesto nito para ulitin, kahit ilang beses.',
  'canfield.back':
    'Puwedeng ibalik sa column ang barahang nasa ibabaw ng foundation, kung makakatulong ito roon.',
  'canfield.points':
    '10 sa bawat baraha sa foundation, at 5 sa bawat nakataob na barahang bumukas. 15 ang bawas sa pagbawi ng baraha mula sa foundation.',
  'canfield.tip': 'Unahin ang mga baraha ng tumpok bago ang sa deck, na babalik pa naman.',

  'tripeaks.name': 'TriPeaks',
  'tripeaks.about': 'Ubusin ang tatlong tuktok',
  'tripeaks.intro':
    'Mabilis at magaan. Tatlong tuktok na uubusin sa mahahabang serye, isang hakbang pataas o pababa sa bawat pagkakataon.',
  'tripeaks.goal': 'Ubusin ang tatlong tuktok: mapupunta ang lahat ng baraha sa tumpok sa tabi ng deck.',
  'tripeaks.moving':
    'Mag-tap ng barahang walang nakapatong. Pupunta ito sa tumpok kung mas mataas o mas mababa ito nang isa sa nasa ibabaw roon. Hindi mahalaga ang suit, at puwedeng magpatong ang alas at king.',
  'tripeaks.hidden': 'Bumubukas ang mga ito kapag wala nang nakapatong.',
  'tripeaks.deck':
    'Walang bagay? I-tap ang deck para sa bagong baraha sa tumpok. Isang beses lang ito madadaanan.',
  'tripeaks.points':
    '10 sa isang baraha, 15 sa kasunod, tapos 20, at tuloy-tuloy pa, hanggang gamitin mo ang deck. Kaya mahahabang serye ang pinakamalaki ang puntos. 5 ang nakataob na barahang bumukas, at 50 ang dulo ng isang tuktok.',
  'tripeaks.tip': 'Kapag dalawang baraha ang bagay, piliin ang magbubukas ng iba pa.',

  'pyramid.name': 'Pyramid',
  'pyramid.about': 'Maghanap ng pares na 13 ang suma',
  'pyramid.intro': 'Isang pyramid na babaklasin, gamit ang mga pares ng barahang 13 ang suma.',
  'pyramid.goal': 'Ubusin ang pyramid. Kumuha ng dalawang baraha sa bawat pagkakataon na 13 ang suma.',
  'pyramid.pairs':
    'Alas at queen, 2 at jack, 3 at 10, 4 at 9, 5 at 8, o 6 at 7. 13 na agad ang king kahit mag-isa.',
  'pyramid.which':
    'Ang mga walang nakapatong. Puwede ring isama ng baraha ang pinapatungan nito, kung wala nang ibang nakapatong doon.',
  'pyramid.deck':
    'I-tap ito para magbukas ng barahang magagamit mo rin. Puwede itong ulitin kahit ilang beses. Hindi mahalaga kung may matira rito sa dulo.',
  'pyramid.choosing':
    'Mag-tap ng baraha, at sasama ito sa kapares nito. Kung higit sa isa ang puwede, i-tap naman ang gusto mo.',
  'pyramid.points':
    '10 sa isang pares o king, 15 sa kasunod, tapos 20, at tuloy-tuloy pa, hanggang gamitin mo ang deck.',
  'pyramid.tip': 'Unahin ang mga pares sa loob ng pyramid. Babalik pa naman ang mga baraha ng deck.',

  'golf.name': 'Golf',
  'golf.about': 'Pitong column, isang tumpok',
  'golf.intro':
    'Madaling matutunan: gaya ng TriPeaks, pero may pitong maikling column, at kita ang lahat ng baraha.',
  'golf.goal': 'Ubusin ang pitong column: mapupunta ang lahat ng baraha sa tumpok sa tabi ng deck.',
  'golf.moving':
    'I-tap ang huling baraha ng isang column. Pupunta ito sa tumpok kung mas mataas o mas mababa ito nang isa sa nasa ibabaw roon. Hindi mahalaga ang suit, at puwedeng magpatong ang alas at king.',
  'golf.deck':
    'Walang bagay? I-tap ang deck para sa bagong baraha sa tumpok. Isang beses lang ito madadaanan.',
  'golf.points':
    '10 sa isang baraha, 15 sa kasunod, tapos 20, at tuloy-tuloy pa, hanggang gamitin mo ang deck. Kaya mahahabang serye ang pinakamalaki ang puntos.',
  'golf.tip':
    'Kita mo ang lahat ng baraha, kaya magplano nang maaga. Puwedeng pataas, pababa at pataas ulit ang serye.',

  'black-hole.name': 'Black Hole',
  'black-hole.about': 'Papunta lahat sa iisang butas',
  'black-hole.intro':
    'Kita ang lahat ng baraha, at kailangang mapunta ang lahat sa butas sa gitna, isang hakbang pataas o pababa sa bawat pagkakataon.',
  'black-hole.goal': 'Ipasok ang lahat ng baraha sa butas.',
  'black-hole.moving':
    'Mag-tap ng barahang walang nakapatong. Papasok ito sa butas kung mas mataas o mas mababa ito nang isa sa barahang naroon. Hindi mahalaga ang suit, at puwedeng magpatong ang alas at king.',
  'black-hole.noDeck': 'Nasa mesa ang lahat ng baraha mula sa simula, kaya magplano muna bago magsimula.',
  'black-hole.points': '10 sa bawat barahang papasok sa butas.',
  'black-hole.tip': 'Pagkatapos lang ng 8 o 10 puwede ang 9, kaya huwag ubusin agad ang mga iyon.',

  'monte-carlo.name': 'Monte Carlo',
  'monte-carlo.about': 'Hanapin ang magkadikit na pares',
  'monte-carlo.intro':
    'Payapang laro para sa matatalas na mata. Maghanap ng dalawang magkadikit na baraha na pareho ang ranggo.',
  'monte-carlo.goal': 'Alisin ang lahat ng baraha, dalawa sa bawat pagkakataon.',
  'monte-carlo.pairs':
    'Magkapares ang dalawang barahang pareho ang ranggo kapag magkadikit: magkatabi, nasa itaas o ibaba ng isa, o magkadikit ang kanto.',
  'monte-carlo.deck':
    'I-tap ito para isara ang mga puwang. Uusad ang mga baraha ayon sa ayos, bawat hanay, at pupunuin ng mga bago ang dulo. Kapag ubos na ang deck, i-tap ang puwesto nito.',
  'monte-carlo.choosing':
    'Mag-tap ng baraha, at sasama ito sa kapares nito. Kung higit sa isa ang puwede, i-tap naman ang gusto mo.',
  'monte-carlo.points':
    '10 sa isang pares, 15 sa kasunod, tapos 20, at tuloy-tuloy pa, hanggang gamitin mo ang deck.',
  'monte-carlo.tip':
    'Bago isara ang mga puwang, tingnan kung aling mga baraha ang magdidikit kapag umusad ang mga ito.',

  'aces-up.name': 'Aces Up',
  'aces-up.about': 'Itapon ang lahat maliban sa alas',
  'aces-up.intro':
    'Magtapon ng mga baraha hanggang apat na alas na lang ang matira. Mabilis matutunan, pero mas mahirap kaysa sa itsura.',
  'aces-up.goal': 'Itapon ang lahat ng baraha maliban sa apat na alas, na siyang pinakamataas dito.',
  'aces-up.away':
    'I-tap ang huling baraha ng isang column. Aalis ito kung may ibang column na nagtatapos sa mas mataas na baraha ng parehong suit.',
  'aces-up.empty':
    'Puwedeng lumipat doon ang huling baraha ng kahit anong column. Isang tap lang, kapag hindi ito maitatapon.',
  'aces-up.deck':
    'I-tap ito para madagdagan ng isang baraha ang bawat column. Labindalawang beses mo itong magagawa.',
  'aces-up.points':
    '10 sa isang baraha, 15 sa kasunod, tapos 20, at tuloy-tuloy pa, hanggang gamitin mo ang deck.',
  'aces-up.tip':
    'Dahil sa bakanteng column, maaabot mo ang barahang nasa ilalim. Ito rin ang pinakamagandang lugar para sa alas.',
};
