// Lời của trò chơi bằng tiếng Việt, với cùng các khóa như trong en-US.js. Câu ngắn, từ đơn giản, gọi người chơi là "bạn".
// js/i18n.js giải thích cách hoạt động.
//
// Khi sửa: giữ nguyên các khóa và mọi {tên}, rồi chạy `node tests/texts.mjs`. Các con số phải giống bản tiếng Anh.
//
// Từ dùng trong trò chơi: card = lá bài, deck (52 cards) = bộ bài, the deck (to draw from) = chồng rút, pile = chồng bài,
// foundation = ô đích, cell = ô tạm, column = cột, suit = chất (rô, cơ, bích, chuồn), run = dãy, hidden card = lá úp,
// turn up = lật ngửa, a deal = ván, a game (Spider) = trò chơi, move = nước đi, Daily Deal = Ván mỗi ngày,
// Theme Shuffle = Chủ đề ngẫu nhiên. Các lá được gọi theo chữ in trên bài (lá A, lá K), vì mỗi miền gọi một khác.
//
// Tiếng Việt không đổi từ theo số, nên chỉ cần `other`.
export default {
  // ---------------- ở nhiều chỗ ----------------
  'common.help': 'Trợ giúp',
  'common.close': 'Đóng',
  'common.daily': 'Ván mỗi ngày',

  // ---------------- màn hình chính ----------------
  'menu.card': 'Lật lá bài',
  'menu.play': 'Chơi',
  'menu.continue': 'Tiếp tục',
  'menu.games': 'Trò chơi',
  'menu.dailyWon': '{date}, đã thắng',
  'menu.calendar': 'Lịch các ván mỗi ngày',
  'menu.shuffle': 'Chủ đề ngẫu nhiên',
  'menu.themes': 'Chủ đề',
  'menu.stats': 'Thống kê',
  'menu.options': 'Tùy chọn',
  'menu.moreGames': 'Thêm trò chơi cùng thế giới này',

  // ---------------- bàn chơi ----------------
  'bar.menu': 'Menu',
  'bar.new': 'Ván mới',
  'bar.undo': 'Hoàn tác',
  'bar.hint': 'Gợi ý',
  'bar.finish': 'Hoàn tất',
  'bar.moves': { other: '{n} nước' }, // (có rất ít chỗ)
  // cho trình đọc màn hình: các lá bài và chỗ của chúng, theo chất: rô, cơ, bích, chuồn
  'table.board': 'Bàn chơi Solitaire',
  'table.deck': 'Chồng rút',
  'table.cell': 'Ô tạm',
  'table.done': 'Đã xong',
  'table.foundation.0': 'Ô đích chất rô',
  'table.foundation.1': 'Ô đích chất cơ',
  'table.foundation.2': 'Ô đích chất bích',
  'table.foundation.3': 'Ô đích chất chuồn',
  'card.0': '{rank} rô',
  'card.1': '{rank} cơ',
  'card.2': '{rank} bích',
  'card.3': '{rank} chuồn',
  'card.hidden': 'Lá úp',

  // ---------------- tin nhắn ngắn phía trên thanh nút ----------------
  'say.shuffling': 'Đang xáo bài…',
  'say.thinking': 'Đang nghĩ…',
  'say.noMoves': 'Hết nước đi rồi',
  'say.lost': 'Ván này không thắng được nữa',
  'say.notSure': 'Từ đây chưa chắc thắng được',
  'say.noHelp': 'Không còn nước đi nào có ích',
  'say.noDaily': 'Lúc này chưa tạo được ván mỗi ngày',
  'say.deckEmpty': 'Chồng rút đã hết bài',
  'say.fillColumns': 'Hãy lấp các cột trống trước',
  'say.pairFirst': 'Hãy bỏ một cặp trước',
  'say.noGaps': 'Không có chỗ trống nào để dồn',
  'say.canMove': { other: 'Lúc này chỉ chuyển được {n} lá một lượt' },
  'say.suit.0': 'Đã đủ chất rô',
  'say.suit.1': 'Đã đủ chất cơ',
  'say.suit.2': 'Đã đủ chất bích',
  'say.suit.3': 'Đã đủ chất chuồn',
  'say.runs': { other: 'Còn {n} dãy nữa' },
  'say.peaks': { other: 'Còn {n} đỉnh nữa' },
  'say.columns': { other: 'Còn {n} cột nữa' },
  'say.shuffleOff': 'Đã tắt chủ đề ngẫu nhiên',
  'say.unlocked': 'Tất cả chủ đề đã mở khóa. Cảm ơn bạn!',
  'say.noLanguage': 'Lúc này không tải được ngôn ngữ đó',

  // ---------------- hộp thoại ----------------
  'new.title': 'Ván mới',
  'new.loss': 'Ván này sẽ tính là thua.',
  'new.deal': 'Chia ván mới',
  'new.again': 'Chơi lại ván này từ đầu',
  'new.keep': 'Chơi tiếp',
  // (gợi ý, khi không còn chắc thắng)
  'back.looking': 'Đang tìm chỗ bạn còn thắng được…',
  'back.found': { other: 'Cách đây {n} nước, bạn vẫn còn thắng được.' },
  'back.none': 'Trước đó cũng không tìm ra cách thắng.',
  'back.go': { other: 'Lấy lại {n} nước' },
  'back.hint': 'Vẫn xem gợi ý',
  'won.title': 'Bạn thắng rồi!',
  'won.daily': 'Ván mỗi ngày.',
  'won.dailyOf': 'Ván mỗi ngày {date}.',
  'won.score': { other: '{points} điểm trong {time} với {n} nước đi.' },
  'won.count': { other: '{game}: thắng {n} trên {played} ván.' },
  'won.watch': 'Ngắm các lá bài',
  'daily.title': 'Bắt đầu ván mỗi ngày?',
  'daily.loss': 'Ván đang chơi dở sẽ tính là thua.',
  'daily.start': 'Bắt đầu ván mỗi ngày',
  'daily.keep': 'Giữ ván của tôi',

  // ---------------- lịch các ván mỗi ngày ----------------
  'calendar.back': 'Tháng trước',
  'calendar.on': 'Tháng sau',
  'calendar.row': { other: '{n} ngày liên tiếp' },
  'calendar.most': 'Dài nhất: {n}',
  'calendar.noRow': 'Thắng một ván để bắt đầu chuỗi ngày',
  // (về ngày được chọn)
  'calendar.open': 'Chưa thắng',
  'calendar.won': 'Đã thắng với {points} điểm',
  'calendar.other': 'Đã thắng ở {game}',
  'calendar.here': 'Đang ở trên bàn',
  'calendar.done': 'Đã thắng', // (cho trình đọc màn hình)
  'calendar.again': 'Chơi lại',

  // ---------------- chọn trò chơi ----------------
  'games.help': 'Cách chơi {game}',
  'games.kinds': 'Các kiểu {game}',
  'games.inProgress': 'Đang chơi: {what}',
  'games.later': 'Từ ván sau: {what}',

  // ---------------- chủ đề, thống kê và tùy chọn ----------------
  'themes.any': 'Chọn giúp tôi',
  'themes.favorites': 'Yêu thích',
  'themes.favorite': 'Yêu thích',
  'themes.onlyFavorites': 'Chỉ đổi giữa các chủ đề này',
  'themes.noFavorites': 'Chạm vào trái tim trên chủ đề bạn thích, rồi bạn sẽ thấy nó ở đây.',
  'themes.locked': 'Đang khóa',
  'themes.lockedFavorites': 'Các chủ đề đang khóa ở đây chỉ được đổi ngẫu nhiên khi bạn đã mở khóa.',
  'unlock.title': 'Tất cả chủ đề',
  'unlock.about': 'Chọn bất kỳ chủ đề nào trong {n} chủ đề đang khóa, và mọi chủ đề mới',
  'unlock.theme': '{theme} là một trong {n} chủ đề đang khóa.',
  'unlock.themes': 'Có {n} chủ đề đang khóa, và mỗi chủ đề có một bộ bài riêng.',
  'unlock.text':
    'Mua một lần là mở khóa tất cả, kể cả mọi chủ đề mới. Khi đó bạn có thể chọn bất kỳ chủ đề nào, và ở lại đó bao lâu tùy thích.',
  'unlock.shuffle': 'Dù sao Chủ đề ngẫu nhiên vẫn đi qua tất cả chủ đề.',
  'unlock.buy': 'Mở khóa tất cả chủ đề',
  'unlock.buyFor': 'Mở khóa tất cả với giá {price}',
  'unlock.restore': 'Khôi phục giao dịch mua',
  'unlock.loading': 'Đang tải giá…',
  'unlock.waiting': 'Đang chờ Google Play…',
  'unlock.unreachable': 'Hiện không kết nối được với Google Play. Hãy thử lại sau.',
  'unlock.failed': 'Giao dịch mua không thành công. Hãy thử lại sau.',
  'unlock.pending': 'Google Play vẫn đang chờ thanh toán. Các chủ đề sẽ mở khóa khi thanh toán xong.',
  'unlock.none': 'Không có gì để khôi phục trên tài khoản Google này.',
  'stats.played': 'Số ván đã chơi',
  'stats.won': 'Số ván thắng',
  'stats.rate': 'Tỉ lệ thắng',
  'stats.streak': 'Thắng liên tiếp',
  'stats.bestStreak': 'Chuỗi dài nhất',
  'stats.bestTime': 'Thắng nhanh nhất',
  'stats.bestMoves': 'Ít nước đi nhất',
  'stats.bestScore': 'Điểm cao nhất',
  'stats.daily': 'Ván mỗi ngày đã thắng',
  'stats.reset': 'Xóa thống kê',
  'global.title': 'Thống kê toàn cầu',
  'global.period': 'Khoảng thời gian',
  'global.day': 'Hôm nay',
  'global.week': 'Tuần này',
  'global.month': 'Tháng này',
  'global.all': 'Tất cả',
  'global.loading': 'Đang tải…',
  'global.failed': 'Hiện không tải được thống kê toàn cầu.',
  'global.retry': 'Thử lại',
  'global.players': 'Số người chơi',
  'global.started': 'Số ván đã bắt đầu',
  'global.won': 'Số ván thắng',
  'global.left': 'Số ván bỏ dở',
  'global.clean': 'Thắng không cần gợi ý hay hoàn tác',
  'global.winTime': 'Thời gian thắng trung bình',
  'global.time': 'Tổng thời gian chơi',
  'global.moves': 'Số nước đã đi',
  'global.hints': 'Số gợi ý đã dùng',
  'global.undos': 'Số nước đã lấy lại',
  'global.topGame': 'Trò được chơi nhiều nhất',
  'global.hardest': 'Trò khó nhất',
  'global.easiest': 'Trò dễ nhất',
  'global.topTheme': 'Chủ đề phổ biến nhất',
  'global.games': 'Số ván theo trò chơi',
  'global.ends': 'Thắng: {won} · Bỏ dở: {left}',
  'global.none': 'Chưa có gì',
  'global.themes': 'Chủ đề',
  'global.themesNote': 'Các chủ đề mà người chơi đã chọn. Chủ đề ngẫu nhiên được tính riêng.',
  'global.takePart': 'Tính cả các ván của tôi',
  'global.note': 'Chỉ gửi các con số, không gửi gì cho biết bạn là ai.',
  'global.utc': 'Mỗi ngày bắt đầu lúc nửa đêm giờ UTC.',
  'reset.title': 'Xóa thống kê?',
  'reset.text': 'Mọi trò chơi trở về số không, cả các ván mỗi ngày. Không thể hoàn tác việc này.',
  'reset.yes': 'Xóa',
  'reset.no': 'Hủy',
  'options.language': 'Ngôn ngữ (Language)', // (cả tiếng Anh, cho người lỡ vào đây mà không biết tiếng Việt)
  'options.winnable': 'Chỉ chia ván thắng được',
  'options.baby': 'Chế độ em bé (ván dễ)',
  'options.lightCards': 'Bài sáng trên chủ đề tối',
  'options.autoFinish': 'Tự hoàn tất khi có thể',
  'options.leftHanded': 'Chồng rút ở bên trái',
  'options.sound': 'Âm thanh',
  'options.vibration': 'Rung',
  'options.reduceMotion': 'Bớt chuyển động',
  'options.motionNote': 'Thiết bị của bạn yêu cầu bớt chuyển động.',
  'options.howToPlay': 'Cách chơi',
  'options.privacy': 'Quyền riêng tư',
  'options.versionBy': 'Atmospheric Solitaire {version} của\u00a0Danny\u00a0Hand',
  'options.backup': 'Sao lưu',
  'options.save': 'Lưu',
  'options.saveTo': 'Lưu vào tệp',
  'options.load': 'Khôi phục',
  'options.loadFrom': 'Khôi phục từ tệp',
  'backup.title': 'Khôi phục bản sao lưu này?',
  'backup.text': 'Bản này từ {date}. Nó sẽ thay thế các ván, thống kê và tùy chọn trên thiết bị này.',
  'backup.won': 'Số ván thắng: {there} trong bản sao lưu, {here} trên thiết bị này.',
  'backup.yes': 'Khôi phục bản sao lưu',
  'backup.no': 'Hủy',
  'say.backup.saved': 'Đã lưu bản sao lưu',
  'say.backup.downloads': 'Bản sao lưu nằm trong mục tải xuống',
  'say.backup.loaded': 'Đã khôi phục bản sao lưu',
  'say.backup.wrong': 'Tệp đó không phải bản sao lưu của trò chơi này',
  'say.backup.failed': 'Lúc này không lưu được bản sao',
  'say.backup.noRoom': 'Không đủ chỗ cho bản sao lưu này',
  // (chỉ có trong ứng dụng)
  'options.updateCheck': 'Tìm bản cập nhật khi mở',
  'options.updateNow': 'Tìm bản cập nhật ngay',
  'say.newest': 'Bạn đang có phiên bản mới nhất',
  'say.noAnswer': 'Lúc này không tìm được bản cập nhật',
  'update.title': 'Có phiên bản mới',
  'update.text': 'Đã có phiên bản {tag}. Bạn đang dùng {here}.',
  'update.open': 'Mở trang của phiên bản đó',
  'update.later': 'Để sau',
  'exit.title': 'Thoát trò chơi?',
  'exit.text': 'Các lá bài của bạn vẫn giữ nguyên.',
  'exit.yes': 'Thoát',
  'exit.no': 'Ở lại',

  // ---------------- Trợ giúp: những gì giống nhau ở mọi trò chơi ----------------
  'help.sections': 'Các mục',
  'help.overview': 'Các trò chơi',
  'help.overview.text':
    'Tất cả đều dành cho một người chơi, và chia làm hai loại. Chạm vào một trò chơi để xem luật.',
  'group.sort': 'Xếp bài theo thứ tự',
  'group.sort.about':
    'Đưa mọi lá bài vào thứ tự, từ lá K đến lá A. Có nhiều điều phải tính, và mỗi ván cần thời gian.',
  'group.clear': 'Dọn sạch bàn',
  'group.clear.about': 'Bỏ dần các lá cho đến khi bàn trống, hoặc gần trống. Loại này nhanh hơn và dễ học.',
  'help.basics': 'Cơ bản',
  'help.moving': 'Di chuyển một lá bài',
  'help.moving.text': 'Chạm vào nó, và nó tự đến chỗ hợp. Hoặc bạn tự kéo nó đến đó.',
  'help.deck.text': 'Chạm vào để lấy thêm bài. Mỗi trò chơi dùng nó một cách khác.',
  'help.finish.text':
    'Trong các trò xếp bài theo thứ tự, nút này hiện ra khi chỉ còn những nước đi dễ. Chạm vào nó, và các lá bài tự đi nốt.',
  'help.undo.text': 'Lấy lại nước đi cuối của bạn, rồi đến nước trước đó, cứ thế.',
  'help.hint.text':
    'Chỉ cho bạn nước tiếp theo để đi tới thắng. Chạm vào lá bài đang sáng để đi nước đó. Nếu không tìm ra cách thắng, nó sẽ báo, và bạn có thể quay về chỗ còn thắng được, hoặc xem một nước vẫn có ích. Trong {games}, nó còn báo khi ván không thể thắng được nữa.',
  'help.new.text': 'Chia các lá khác, hoặc chia lại đúng ván cũ. Khi đó ván bạn đang chơi tính là thua.',
  'help.menu.text': 'Ở đây bạn có thể sang trò chơi khác. Mỗi trò vẫn chờ bạn y như lúc bạn rời đi.',
  'help.help.text': 'Mở trang này ở phần luật của trò bạn đang chơi. Trong lúc đó đồng hồ tạm dừng.',
  'help.keys': 'Trên bàn phím',
  'help.keys.text': 'Z lấy lại một nước, H cho gợi ý, D dùng chồng rút, N mở ván mới, và ? mở trang này.',
  'help.keys.full': 'F11 mở toàn màn hình, hoặc trở lại cửa sổ.', // (chỉ trong ứng dụng cho Windows và Linux)
  'help.deals': 'Các ván',
  'help.winnable.text':
    'Khi mục này bật trong Tùy chọn, ván nào cũng có thể thắng. Nếu tắt, bạn phải nhờ vào may rủi.',
  'help.baby': 'Chế độ em bé',
  'help.baby.text': 'Mục này cũng ở trong Tùy chọn. Nó chỉ chia cho bạn các ván dễ.',
  'help.daily.text':
    'Mỗi trò có một ván mới mỗi ngày, giống nhau cho mọi người. Ván này luôn có thể thắng. Tờ lịch bên cạnh có ván của những ngày trước, và cho biết bạn đã thắng bao nhiêu ngày liên tiếp.',
  'help.stats.text':
    'Mỗi trò có thống kê riêng. Lật 1 lá và lật 3 lá được tính riêng, chơi một, hai và bốn chất cũng vậy.',
  'help.by': 'Atmospheric Solitaire là trò chơi của {site}',
  'help.enjoy': 'Danny chân thành mong bạn thích trò chơi này.',

  // ---------------- Trợ giúp: từng trò chơi ----------------
  'how.goal': 'Mục tiêu',
  'how.moving': 'Di chuyển',
  'how.columns': 'Cột',
  'how.cells': 'Ô tạm',
  'how.together': 'Chuyển nhiều lá',
  'how.away': 'Bỏ bài',
  'how.pairs': 'Cặp',
  'how.which': 'Những lá nào',
  'how.empty': 'Cột trống',
  'how.hidden': 'Lá úp',
  'how.pile': 'Chồng 13 lá',
  'how.deck': 'Chồng rút',
  'how.noDeck': 'Không có chồng rút',
  'how.draw': 'Lật 1 hoặc 3 lá',
  'how.suits': 'Chất',
  'how.choosing': 'Chọn',
  'how.back': 'Lấy lại',
  'how.points': 'Điểm',
  'how.tip': 'Mẹo',

  'klondike.name': 'Klondike',
  'klondike.about': 'Trò cổ điển', // (nhiều nhất 32 chữ, cho trang chọn trò chơi)
  'klondike.intro':
    'Trò cổ điển mà hầu hết mọi người chỉ gọi là Solitaire. Một chút may mắn, và một chút tính toán.',
  'klondike.goal': 'Xếp đầy bốn ô đích từ lá A đến lá K, mỗi ô một chất. Đó là những chỗ có hình lá A mờ.',
  'klondike.columns':
    'Các lá bài xếp xuống giảm dần từng bậc, đỏ trên đen và đen trên đỏ. Những lá nằm đúng thứ tự có thể chuyển cùng nhau.',
  'klondike.empty': 'Chỉ lá K mới vào được, một mình hoặc cùng các lá nằm trên nó.',
  'klondike.hidden': 'Chúng lật ngửa ngay khi không còn lá nào nằm trên.',
  'klondike.deck':
    'Chạm vào để lật các lá tiếp theo. Bạn dùng được lá trên cùng. Khi chồng rút hết, chạm vào chỗ của nó để lật lại từ đầu, bao nhiêu lần cũng được.',
  'klondike.draw': 'Đó là số lá mà chồng rút lật mỗi lần. Lật 1 lá thì dễ hơn. Bạn chọn ở mục Trò chơi.',
  'klondike.back': 'Lá trên cùng của một ô đích có thể trở lại cột, nếu ở đó nó giúp được bạn.',
  'klondike.points':
    '10 cho mỗi lá vào ô đích, 5 cho mỗi lá úp được lật ngửa, và 5 cho mỗi lá từ chồng rút mà bạn đặt vào cột. Lấy lại một lá từ ô đích mất 15.',
  'klondike.tip': 'Lật các lá úp trước. Và đừng làm trống một cột khi chưa có lá K cho nó.',
  'klondike.option.1': 'Lật 1 lá',
  'klondike.option.3': 'Lật 3 lá',

  'double-klondike.name': 'Klondike đôi',
  'double-klondike.choice': 'Đôi',
  'double-klondike.about': 'Hai bộ bài, chín cột',
  'double-klondike.intro':
    'Klondike với hai bộ bài. Lâu hơn, nhưng nhẹ nhàng hơn: gần như ván nào cũng thắng được.',
  'double-klondike.goal':
    'Xếp đầy tám ô đích từ lá A đến lá K, mỗi chất hai ô. Đó là những chỗ có hình lá A mờ.',
  'double-klondike.columns':
    'Các lá bài xếp xuống giảm dần từng bậc, đỏ trên đen và đen trên đỏ. Những lá nằm đúng thứ tự có thể chuyển cùng nhau.',
  'double-klondike.empty': 'Chỉ lá K mới vào được, một mình hoặc cùng các lá nằm trên nó.',
  'double-klondike.hidden': 'Chúng lật ngửa ngay khi không còn lá nào nằm trên.',
  'double-klondike.deck':
    'Chạm vào để lật lá tiếp theo. Bạn dùng được lá trên cùng. Khi chồng rút hết, chạm vào chỗ của nó để lật lại từ đầu, bao nhiêu lần cũng được.',
  'double-klondike.back': 'Lá trên cùng của một ô đích có thể trở lại cột, nếu ở đó nó giúp được bạn.',
  'double-klondike.points':
    '10 cho mỗi lá vào ô đích, 5 cho mỗi lá úp được lật ngửa, và 5 cho mỗi lá từ chồng rút mà bạn đặt vào cột. Lấy lại một lá từ ô đích mất 15.',
  'double-klondike.tip': 'Các cột bên phải có nhiều lá úp nhất, nên hãy bắt đầu từ đó.',

  'spider.name': 'Spider',
  'spider.about': 'Xếp những dãy dài cùng chất',
  'spider.intro':
    'Những dãy bài dài, xếp từ hai bộ bài. Trò này cần thời gian: nhẹ nhàng với một chất, khó với bốn chất.',
  'spider.goal': 'Xếp tám dãy từ lá K xuống lá A, mỗi dãy một chất. Dãy nào đủ sẽ tự rời khỏi bàn.',
  'spider.columns':
    'Lá nào cũng đặt được lên lá lớn hơn một bậc, bất kể chất. Nhưng chỉ những lá cùng chất mới chuyển cùng nhau.',
  'spider.empty': 'Lá nào hay dãy nào cũng vào được.',
  'spider.hidden': 'Chúng lật ngửa ngay khi không còn lá nào nằm trên.',
  'spider.deck':
    'Chạm vào để thêm cho mỗi cột một lá. Bạn làm được năm lần, nhưng không phải lúc đang có cột trống.',
  'spider.suits':
    'Một chất là khởi đầu nhẹ nhàng. Hai chất cần tính toán đôi chút, còn bốn chất thì khó. Bạn chọn ở mục Trò chơi.',
  'spider.points':
    '130 cho một dãy đủ, và 5 cho mỗi lá úp được lật ngửa. Khi thắng, mỗi nước đi dưới mức 300 được thêm một điểm.',
  'spider.tip': 'Xếp cùng chất ở chỗ nào có thể, và dùng các cột trống để sắp lại những lá khác.',
  'spider.option.1': '1 chất',
  'spider.option.2': '2 chất',
  'spider.option.4': '4 chất',

  'freecell.name': 'FreeCell',
  'freecell.about': 'Không có lá úp: hãy tính trước',
  'freecell.intro': 'Mọi lá bài đều ngửa ngay từ đầu. Vì vậy tất cả là tính toán, gần như không cần may mắn.',
  'freecell.goal': 'Xếp đầy bốn ô đích từ lá A đến lá K, mỗi ô một chất. Đó là những chỗ có hình lá A mờ.',
  'freecell.columns': 'Các lá bài xếp xuống giảm dần từng bậc, đỏ trên đen và đen trên đỏ.',
  'freecell.cells': 'Bốn chỗ không có hình lá A. Mỗi ô giữ được một lá, bao lâu cũng được.',
  'freecell.together':
    'Những lá nằm đúng thứ tự có thể chuyển cùng nhau nếu còn chỗ: năm lá khi mọi ô tạm đều trống, ít đi khi mỗi ô bị chiếm, và gấp đôi khi có một cột trống.',
  'freecell.empty': 'Lá nào cũng vào được.',
  'freecell.noDeck': 'Tất cả các lá đều ở trên bàn ngay từ đầu.',
  'freecell.back': 'Lá trên cùng của một ô đích có thể trở lại cột, nếu ở đó nó giúp được bạn.',
  'freecell.points':
    '10 cho mỗi lá vào ô đích. Lấy lại một lá mất 15. Khi thắng, mỗi nước đi dưới mức 200 được thêm một điểm.',
  'freecell.tip': 'Hãy tìm các lá A và lá 2 trước, và giữ các ô tạm trống càng lâu càng tốt.',

  'eight-off.name': 'Eight Off',
  'eight-off.choice': 'Eight Off',
  'eight-off.about': 'Tám ô tạm, dãy cùng chất',
  'eight-off.intro':
    'Tổ tiên của FreeCell. Trò này có số ô tạm gấp đôi, nhưng lá bài chỉ đặt được lên lá cùng chất.',
  'eight-off.goal': 'Xếp đầy bốn ô đích từ lá A đến lá K, mỗi ô một chất. Đó là những chỗ có hình lá A mờ.',
  'eight-off.columns':
    'Các lá bài xếp xuống giảm dần từng bậc trong cùng một chất, như lá 5 cơ trên lá 6 cơ.',
  'eight-off.cells': 'Mỗi ô trong tám ô giữ được một lá, bao lâu cũng được. Lúc đầu đã có bốn ô bị chiếm.',
  'eight-off.together':
    'Những lá nằm đúng thứ tự có thể chuyển cùng nhau nếu còn chỗ: nhiều hơn số ô tạm trống một lá.',
  'eight-off.empty': 'Chỉ lá K mới vào được, một mình hoặc cùng các lá nằm trên nó.',
  'eight-off.noDeck': 'Tất cả các lá đều ở trên bàn ngay từ đầu.',
  'eight-off.back': 'Lá trên cùng của một ô đích có thể trở lại cột, nếu ở đó nó giúp được bạn.',
  'eight-off.points':
    '10 cho mỗi lá vào ô đích. Lấy lại một lá mất 15. Khi thắng, mỗi nước đi dưới mức 200 được thêm một điểm.',
  'eight-off.tip': 'Nhiều ô tạm như vậy nên rất dễ dùng hết. Hãy giữ trống hai hoặc ba ô.',

  'yukon.name': 'Yukon',
  'yukon.about': 'Klondike không có chồng rút',
  'yukon.intro':
    'Klondike không có chồng rút. Cả một xấp bài có thể chuyển đi, dù chúng chẳng theo thứ tự nào.',
  'yukon.goal': 'Xếp đầy bốn ô đích từ lá A đến lá K, mỗi ô một chất. Đó là những chỗ có hình lá A mờ.',
  'yukon.moving': 'Lá ngửa nào cũng chuyển được, và mọi lá nằm trên nó đi theo, đúng thứ tự hay không.',
  'yukon.columns': 'Nó đặt được lên lá lớn hơn một bậc và khác màu: đỏ trên đen, hoặc đen trên đỏ.',
  'yukon.empty': 'Chỉ lá K mới vào được, một mình hoặc cùng các lá nằm trên nó.',
  'yukon.hidden': 'Chúng lật ngửa ngay khi không còn lá nào nằm trên.',
  'yukon.noDeck': 'Tất cả các lá đều ở trên bàn ngay từ đầu.',
  'yukon.back': 'Lá trên cùng của một ô đích có thể trở lại cột, nếu ở đó nó giúp được bạn.',
  'yukon.points':
    '10 cho mỗi lá vào ô đích, và 5 cho mỗi lá úp được lật ngửa. Lấy lại một lá từ ô đích mất 15. Khi thắng, mỗi nước đi dưới mức 200 được thêm một điểm.',
  'yukon.tip': 'Lật các lá úp càng sớm càng tốt. Các lá A và lá 2 có thể nằm trong số đó.',

  'russian.name': 'Solitaire Nga',
  'russian.choice': 'Nga',
  'russian.about': 'Yukon khó hơn, xếp cùng chất',
  'russian.intro':
    'Người anh em khó tính của Yukon. Mỗi lá chỉ đặt được lên đúng một lá: lá kế tiếp cùng chất.',
  'russian.goal': 'Xếp đầy bốn ô đích từ lá A đến lá K, mỗi ô một chất. Đó là những chỗ có hình lá A mờ.',
  'russian.moving': 'Lá ngửa nào cũng chuyển được, và mọi lá nằm trên nó đi theo, đúng thứ tự hay không.',
  'russian.columns': 'Nó đặt lên lá cùng chất lớn hơn một bậc, như lá 5 cơ trên lá 6 cơ.',
  'russian.empty': 'Chỉ lá K mới vào được, một mình hoặc cùng các lá nằm trên nó.',
  'russian.hidden': 'Chúng lật ngửa ngay khi không còn lá nào nằm trên.',
  'russian.noDeck': 'Tất cả các lá đều ở trên bàn ngay từ đầu.',
  'russian.back': 'Lá trên cùng của một ô đích có thể trở lại cột, nếu ở đó nó giúp được bạn.',
  'russian.points':
    '10 cho mỗi lá vào ô đích, và 5 cho mỗi lá úp được lật ngửa. Lấy lại một lá từ ô đích mất 15. Khi thắng, mỗi nước đi dưới mức 200 được thêm một điểm.',
  'russian.tip':
    'Không có nhiều nước để chọn, nên hãy xem hết. Nước nào lật được một lá úp thường là nước hay nhất.',

  'scorpion.name': 'Bọ cạp',
  'scorpion.about': 'Chuyển lá bất kỳ, xếp bốn dãy',
  'scorpion.intro':
    'Trò này có các dãy của Spider, và lá nào cũng chuyển được như ở Yukon. Hãy nhìn kỹ trước: một nước sai có thể chích đau đấy.',
  'scorpion.goal': 'Xếp bốn dãy từ lá K xuống lá A, mỗi dãy một chất. Dãy nào đủ sẽ tự rời khỏi bàn.',
  'scorpion.moving': 'Lá ngửa nào cũng chuyển được, và mọi lá nằm trên nó đi theo, đúng thứ tự hay không.',
  'scorpion.columns':
    'Nó chỉ đặt được lên lá cùng chất lớn hơn một bậc, như lá 5 cơ trên lá 6 cơ, khi trên lá đó không có gì.',
  'scorpion.empty': 'Lá nào cũng vào được, cùng mọi lá nằm trên nó.',
  'scorpion.hidden': 'Chúng lật ngửa ngay khi không còn lá nào nằm trên.',
  'scorpion.deck': 'Nó chỉ có ba lá. Chạm vào lúc nào cũng được, và chúng xuống ba cột đầu tiên.',
  'scorpion.points': '130 cho một dãy đủ, và 5 cho mỗi lá úp được lật ngửa.',
  'scorpion.tip': 'Giữ chồng rút đến khi bí, vì các lá của nó che mất cuối ba cột.',

  'forty-thieves.name': 'Bốn mươi tên cướp',
  'forty-thieves.about': 'Hai bộ bài, và nhiều kiên nhẫn',
  'forty-thieves.intro':
    'Chậm rãi và cần suy nghĩ, với hai bộ bài. Bạn chỉ lật qua chồng rút một lần, nên nước đi nào cũng đáng giá.',
  'forty-thieves.goal':
    'Xếp đầy tám ô đích từ lá A đến lá K, mỗi chất hai ô. Đó là những chỗ có hình lá A mờ.',
  'forty-thieves.columns':
    'Các lá bài xếp xuống giảm dần từng bậc trong cùng một chất, như lá 5 cơ trên lá 6 cơ. Những lá nằm đúng thứ tự có thể chuyển cùng nhau.',
  'forty-thieves.empty': 'Lá nào cũng vào được.',
  'forty-thieves.deck':
    'Chạm vào để lật lá tiếp theo. Bạn dùng được lá trên cùng. Chồng rút chỉ dùng được một lượt.',
  'forty-thieves.back': 'Lá trên cùng của một ô đích có thể trở lại cột, nếu ở đó nó giúp được bạn.',
  'forty-thieves.points':
    '10 cho mỗi lá vào ô đích. Lấy lại một lá mất 15. Khi thắng, mỗi nước đi dưới mức 300 được thêm một điểm.',
  'forty-thieves.tip':
    'Một cột trống rất đáng giá, nên hãy dọn sớm một cột. Và đừng dùng chồng rút khi trên bàn vẫn còn việc để làm.',

  'canfield.name': 'Canfield',
  'canfield.about': 'Dùng hết một chồng 13 lá',
  'canfield.intro': 'Nhỏ và nhanh, với bốn cột ngắn. Bí quyết là dùng hết một chồng 13 lá.',
  'canfield.goal':
    'Xếp đầy bốn ô đích, mỗi ô một chất. Một ô có sẵn lá đầu tiên, và các ô khác bắt đầu bằng lá cùng số hoặc cùng chữ. Sau lá K là lá A.',
  'canfield.columns':
    'Các lá bài xếp xuống giảm dần từng bậc, đỏ trên đen và đen trên đỏ, và lá K đặt được lên lá A. Những lá nằm đúng thứ tự có thể chuyển cùng nhau.',
  'canfield.pile': 'Bạn dùng được lá trên cùng của nó. Rồi lá kế tiếp lật ngửa.',
  'canfield.empty': 'Lá trên cùng của chồng bài tự vào đó. Khi chồng bài hết, lá nào cũng vào được.',
  'canfield.deck':
    'Chạm vào để lật ba lá tiếp theo. Bạn dùng được lá trên cùng. Khi chồng rút hết, chạm vào chỗ của nó để lật lại từ đầu, bao nhiêu lần cũng được.',
  'canfield.back': 'Lá trên cùng của một ô đích có thể trở lại cột, nếu ở đó nó giúp được bạn.',
  'canfield.points':
    '10 cho mỗi lá vào ô đích, và 5 cho mỗi lá úp được lật ngửa. Lấy lại một lá từ ô đích mất 15.',
  'canfield.tip': 'Dùng các lá của chồng bài này trước các lá của chồng rút, vì chồng rút còn quay lại.',

  'tripeaks.name': 'TriPeaks',
  'tripeaks.about': 'Dọn ba đỉnh, từng bậc một',
  'tripeaks.intro':
    'Nhanh và thoải mái. Ba đỉnh để dọn bằng những chuỗi dài, mỗi lần lên hoặc xuống một bậc.',
  'tripeaks.goal': 'Dọn sạch ba đỉnh: mọi lá của chúng vào chồng bài cạnh chồng rút.',
  'tripeaks.moving':
    'Chạm vào một lá không bị lá nào che. Nó vào chồng bài nếu lớn hơn hoặc nhỏ hơn lá trên cùng ở đó một bậc. Chất không quan trọng, và lá A với lá K đặt được lên nhau.',
  'tripeaks.hidden': 'Chúng lật ngửa ngay khi không còn lá nào nằm trên.',
  'tripeaks.deck':
    'Không lá nào hợp? Chạm vào chồng rút để có một lá mới trên chồng bài. Chồng rút chỉ dùng được một lượt.',
  'tripeaks.points':
    '10 cho một lá, 15 cho lá kế tiếp, rồi 20, cứ thế cho đến khi bạn dùng chồng rút. Vì vậy chuỗi dài được nhiều điểm nhất. Một lá úp được lật ngửa thêm 5, và đỉnh núi thêm 50.',
  'tripeaks.tip': 'Khi có hai lá cùng hợp, hãy lấy lá giúp lật ngửa một lá khác.',

  'pyramid.name': 'Kim tự tháp',
  'pyramid.about': 'Tìm các cặp có tổng là 13',
  'pyramid.intro': 'Một kim tự tháp để dỡ dần, bằng các cặp bài có tổng là 13.',
  'pyramid.goal': 'Dọn sạch kim tự tháp. Mỗi lần bỏ hai lá có tổng là 13.',
  'pyramid.pairs': 'A với Q, 2 với J, 3 với 10, 4 với 9, 5 với 8, hoặc 6 với 7. Riêng một lá K đã là 13.',
  'pyramid.which':
    'Những lá không bị lá nào che. Một lá cũng có thể đi cùng lá nằm dưới nó, nếu không còn lá nào khác nằm trên lá đó.',
  'pyramid.deck':
    'Chạm vào để lật một lá mà bạn cũng dùng được. Lật lại bao nhiêu lần cũng được. Cuối ván còn lại bao nhiêu lá cũng không sao.',
  'pyramid.choosing':
    'Chạm vào một lá, và nó đi cùng lá hợp với nó. Nếu có nhiều lá hợp, chạm tiếp vào lá bạn muốn.',
  'pyramid.points':
    '10 cho một cặp hoặc một lá K, 15 cho lần kế tiếp, rồi 20, cứ thế cho đến khi bạn dùng chồng rút.',
  'pyramid.tip': 'Hãy bỏ các cặp bên trong kim tự tháp trước. Các lá của chồng rút còn quay lại.',

  'golf.name': 'Golf',
  'golf.about': 'Bảy cột ngắn, một chồng bài',
  'golf.intro': 'Dễ học: giống TriPeaks, nhưng có bảy cột ngắn, và mọi lá bài đều nhìn thấy được.',
  'golf.goal': 'Dọn sạch bảy cột: mọi lá của chúng vào chồng bài cạnh chồng rút.',
  'golf.moving':
    'Chạm vào lá cuối của một cột. Nó vào chồng bài nếu lớn hơn hoặc nhỏ hơn lá trên cùng ở đó một bậc. Chất không quan trọng, và lá A với lá K đặt được lên nhau.',
  'golf.deck':
    'Không lá nào hợp? Chạm vào chồng rút để có một lá mới trên chồng bài. Chồng rút chỉ dùng được một lượt.',
  'golf.points':
    '10 cho một lá, 15 cho lá kế tiếp, rồi 20, cứ thế cho đến khi bạn dùng chồng rút. Vì vậy chuỗi dài được nhiều điểm nhất.',
  'golf.tip':
    'Bạn thấy hết mọi lá bài, nên hãy tính trước. Một chuỗi có thể đi lên, đi xuống rồi lại đi lên.',

  'black-hole.name': 'Hố đen',
  'black-hole.about': 'Mọi lá bài vào cùng một hố',
  'black-hole.intro':
    'Mọi lá bài đều nhìn thấy được, và tất cả phải vào cái hố ở giữa, mỗi lần lên hoặc xuống một bậc.',
  'black-hole.goal': 'Đưa mọi lá bài vào hố.',
  'black-hole.moving':
    'Chạm vào một lá không bị lá nào che. Nó vào hố nếu lớn hơn hoặc nhỏ hơn lá đang ở đó một bậc. Chất không quan trọng, và lá A với lá K đặt được lên nhau.',
  'black-hole.noDeck': 'Tất cả các lá đều ở trên bàn ngay từ đầu, nên hãy tính trước khi bắt đầu.',
  'black-hole.points': '10 cho mỗi lá vào hố.',
  'black-hole.tip': 'Lá 9 chỉ đi được sau lá 8 hoặc lá 10, nên đừng dùng hết chúng quá sớm.',

  'monte-carlo.name': 'Monte Carlo',
  'monte-carlo.about': 'Tìm các cặp nằm sát nhau',
  'monte-carlo.intro': 'Một trò êm đềm cho đôi mắt tinh. Tìm hai lá cùng số hoặc cùng chữ nằm sát nhau.',
  'monte-carlo.goal': 'Bỏ hết mọi lá bài, mỗi lần hai lá.',
  'monte-carlo.pairs':
    'Hai lá cùng số hoặc cùng chữ đi với nhau khi chúng chạm nhau: cạnh nhau, trên dưới, hoặc chéo góc.',
  'monte-carlo.deck':
    'Chạm vào để dồn các chỗ trống. Các lá tiến lên theo thứ tự, từng hàng một, và lá mới lấp vào cuối. Khi chồng rút hết, chạm vào chỗ của nó.',
  'monte-carlo.choosing':
    'Chạm vào một lá, và nó đi cùng lá hợp với nó. Nếu có nhiều lá hợp, chạm tiếp vào lá bạn muốn.',
  'monte-carlo.points': '10 cho một cặp, 15 cho cặp kế tiếp, rồi 20, cứ thế cho đến khi bạn dùng chồng rút.',
  'monte-carlo.tip': 'Trước khi dồn chỗ trống, hãy xem những lá nào sẽ chạm nhau khi chúng tiến lên.',

  'aces-up.name': 'Aces Up',
  'aces-up.about': 'Bỏ hết bài, chỉ giữ các lá A',
  'aces-up.intro': 'Bỏ bài cho đến khi chỉ còn bốn lá A. Học nhanh, nhưng khó hơn vẻ ngoài.',
  'aces-up.goal': 'Bỏ hết mọi lá trừ bốn lá A, vốn là những lá lớn nhất ở đây.',
  'aces-up.away':
    'Chạm vào lá cuối của một cột. Nó rời bàn nếu một cột khác kết thúc bằng lá cùng chất lớn hơn.',
  'aces-up.empty': 'Lá cuối của cột nào cũng có thể chuyển vào đó. Chạm vào là nó đi, khi không bỏ được.',
  'aces-up.deck': 'Chạm vào để thêm cho mỗi cột một lá. Bạn làm được 12 lần.',
  'aces-up.points': '10 cho một lá, 15 cho lá kế tiếp, rồi 20, cứ thế cho đến khi bạn dùng chồng rút.',
  'aces-up.tip': 'Một cột trống giúp bạn với tới lá bên dưới. Đó cũng là chỗ tốt nhất cho một lá A.',
};
