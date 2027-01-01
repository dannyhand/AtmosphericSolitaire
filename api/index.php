<?php
// Global Stats, on the server: how many deals of each game everybody has started, won and left, in which themes, and so on.
// The game sends a few numbers when a deal begins and when it ends (js/counting.js), and asks for the totals
// (js/global-stats.js).
//
// It only ever counts. What comes in is added to the totals of its day and forgotten: no names, no player IDs, and nothing
// that says which deals were the same player's. The devices themselves say whether they're new today, this week, this month
// or altogether ("first"), so even the number of players needs no ID. Two things are kept for a short time: the number of
// each message (a random one, so that one that's sent twice counts once), and a scrambled internet address, to keep
// anybody from sending floods of them. The privacy page (privacy/) says all this: change it there too.
//
// Everything is in one SQLite database, outside the website's folder: an upload can't harm it, and nobody can download it.
// Once, on the server (README.md says it too):
//   sudo install -d -o www-data -g www-data -m 750 /var/lib/atmospheric-solitaire
// The beta (beta/solitaire/api/) has a database of its own in there, so trying things out changes nothing.
//
// POST, with JSON in the body (sent as plain text, so that browsers needn't ask first whether the apps may):
//   { "key": "a random text", "deals": [
//       { "what": "started", "kind": "spider-2", "ago": 3, "theme": "reef", "first": ["day", "week"] },
//       { "what": "won", "kind": "spider-2", "ago": 0, "time": 300, "moves": 120, "hints": 1, "undos": 0, "daily": true } ] }
//   what: started, won or left. kind: as in js/games/index.js. ago: how many seconds ago that was. theme: its id, or "shuffle".
//   -> { "ok": true }. What it doesn't know is left out, as it may be from a newer version than this.
// GET
//   -> { "day": { "started": { "spider-2": 5 }, "theme": { "reef": 2 }, ... }, "week": ..., "month": ..., "all": ... }

declare(strict_types=1);
ini_set('display_errors', '0'); // (they go in the server's log, and not into the answer)

$DIR = getenv('ATMOSPHERIC_DATA') ?: '/var/lib/atmospheric-solitaire';
$NAME = str_contains($_SERVER['SCRIPT_NAME'], '/beta/') ? 'global-beta' : 'global';
// The sites that may send something: the game's own, and the apps' (Android, then the desktop's: macOS and Linux, and Windows)
const SITES = ['https://atmosolitaire.com', 'https://localhost', 'tauri://localhost', 'http://tauri.localhost', 'https://tauri.localhost'];
// The kinds of games, as KINDS in js/games/index.js has them: a new one has to be added here (tests/rules.mjs looks at that)
const KINDS = ['1', '3', 'double-klondike', 'spider-1', 'spider-2', 'spider-4', 'freecell', 'eight-off', 'yukon', 'russian',
    'scorpion', 'forty-thieves', 'canfield', 'tripeaks', 'pyramid', 'golf', 'black-hole', 'monte-carlo', 'aces-up'];
const PERIODS = ['day', 'week', 'month', 'all'];
const DAY = 86400;
const MOST_DEALS = 50; // in one message
const MOST_BYTES = 20000; // ...and how long that is at most
const MOST_TIME = 6 * 3600; // seconds that one deal counts for at most
const MOST_MOVES = 5000; // the same for its moves, hints and undos
const LATEST = 31 * DAY; // one from longer ago (without a connection) counts for that day
const RATE = 300; // deals from one address in ten minutes. Many, as a whole school or phone company can have the same one
const FRESH = 30; // seconds that the totals are good for, before they're added up again

/** Answer with this, as JSON, and stop. */
function answer(int $status, array $body): void
{
    http_response_code($status);
    echo json_encode($body);
    exit;
}

/** The database, with its tables. */
function database(string $dir, string $name): PDO
{
    if (!is_dir($dir) || !is_writable($dir)) {
        error_log("Atmospheric Solitaire: $dir has to be there, and the web server has to be able to write in it");
        answer(503, ['error' => 'not set up']);
    }
    $db = new PDO("sqlite:$dir/$name.sqlite", null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
    $db->exec('PRAGMA busy_timeout = 5000');
    if ((int) $db->query('PRAGMA user_version')->fetchColumn() < 1) {
        $db->exec('PRAGMA journal_mode = WAL');
        $db->exec('BEGIN IMMEDIATE;
            -- how often something happened on a day (its number since 1970, UTC), and to what: a kind of game or a theme
            CREATE TABLE IF NOT EXISTS counts (day INTEGER, what TEXT, of TEXT, n INTEGER, PRIMARY KEY (day, what, of)) WITHOUT ROWID;
            CREATE TABLE IF NOT EXISTS messages (key TEXT PRIMARY KEY, t INTEGER) WITHOUT ROWID;
            CREATE TABLE IF NOT EXISTS senders (who TEXT, t INTEGER, deals INTEGER);
            CREATE TABLE IF NOT EXISTS secret (one TEXT);
            INSERT INTO secret SELECT lower(hex(randomblob(32))) WHERE NOT EXISTS (SELECT 1 FROM secret);
            PRAGMA user_version = 1;
            COMMIT');
    }
    return $db;
}

/** Who sends this: their internet address, scrambled with a secret, so that nobody can tell which one it is. */
function sender(PDO $db): string
{
    $address = (string) ($_SERVER['REMOTE_ADDR'] ?? '');
    $bytes = @inet_pton($address);
    // (one connection has a whole network of the long kind of addresses, which begin with the same 8 bytes)
    if ($bytes !== false && strlen($bytes) === 16) $address = bin2hex(substr($bytes, 0, 8));
    return hash_hmac('sha256', $address, (string) $db->query('SELECT one FROM secret')->fetchColumn());
}

/** The ids of the themes that there are, from the game's own list. */
function themes(): array
{
    preg_match_all("/^\s*theme\('([\w-]+)',/m", (string) @file_get_contents(__DIR__ . '/../themes/js/themes.js'), $found);
    return [...$found[1], 'shuffle'];
}

/** A number from a message: a whole one, from 0 to $most. */
function number(mixed $n, int $most): int
{
    return is_numeric($n) ? (int) max(0, min($most, (float) $n)) : 0;
}

/** What one deal from a message adds to the totals, as a list of [what, of what, how many]. Nothing when it isn't a real one. */
function parts(mixed $deal): array
{
    static $themes = null;
    $kind = is_array($deal) ? $deal['kind'] ?? null : null;
    if (!in_array($kind, KINDS, true)) return [];
    $what = $deal['what'] ?? null;
    if ($what === 'started') {
        $parts = [['started', $kind, 1]];
        if (in_array($deal['theme'] ?? null, $themes ??= themes(), true)) $parts[] = ['theme', $deal['theme'], 1];
        $first = is_array($deal['first'] ?? null) ? $deal['first'] : [];
        foreach (PERIODS as $period) if (in_array($period, $first, true)) $parts[] = ['players', $period, 1];
        return $parts;
    }
    if ($what !== 'won' && $what !== 'left') return [];
    $time = number($deal['time'] ?? 0, MOST_TIME);
    $helps = ['hints' => number($deal['hints'] ?? 0, MOST_MOVES), 'undos' => number($deal['undos'] ?? 0, MOST_MOVES)];
    $parts = [[$what, $kind, 1], ['time', $kind, $time], ['moves', $kind, number($deal['moves'] ?? 0, MOST_MOVES)]];
    foreach ($helps as $help => $n) $parts[] = [$help, $kind, $n];
    if ($what === 'won') {
        $parts[] = ['winTime', $kind, $time];
        if (!array_sum($helps)) $parts[] = ['clean', $kind, 1];
        if (($deal['daily'] ?? false) === true) $parts[] = ['daily', $kind, 1];
    }
    return array_filter($parts, fn($part) => $part[2] > 0);
}

/** Add what's in a message to the totals, all of it or nothing. Gives the status to answer with. */
function add(PDO $db, array $message, int $now): int
{
    $db->exec('BEGIN IMMEDIATE');
    // (what's over by now is forgotten)
    $db->exec('DELETE FROM senders WHERE t < ' . ($now - 600));
    $db->exec('DELETE FROM messages WHERE t < ' . ($now - 7 * DAY));
    $new = $db->prepare('INSERT OR IGNORE INTO messages VALUES (?, ?)');
    $new->execute([$message['key'], $now]);
    if (!$new->rowCount()) { // it was here before, but the game never got the answer
        $db->exec('COMMIT');
        return 200;
    }
    $who = sender($db);
    $sent = $db->prepare('SELECT COALESCE(SUM(deals), 0) FROM senders WHERE who = ?');
    $sent->execute([$who]);
    $before = (int) $sent->fetchColumn();
    $sent->closeCursor();
    if ($before + count($message['deals']) > RATE) {
        $db->exec('ROLLBACK');
        return 429; // (the game tries again later)
    }
    $db->prepare('INSERT INTO senders VALUES (?, ?, ?)')->execute([$who, $now, count($message['deals'])]);
    $count = $db->prepare('INSERT INTO counts VALUES (?, ?, ?, ?) ON CONFLICT (day, what, of) DO UPDATE SET n = n + excluded.n');
    foreach ($message['deals'] as $deal)
        foreach (parts($deal) as $part)
            $count->execute([intdiv($now - number($deal['ago'] ?? 0, LATEST), DAY), ...$part]);
    $db->exec('COMMIT');
    return 200;
}

/** The totals of today, this week, this month and all time. (Days begin at midnight UTC, and weeks on Monday.) */
function totals(PDO $db, int $now): array
{
    $today = intdiv($now, DAY);
    $starts = [
        'day' => $today,
        'week' => $today - (int) gmdate('N', $now) + 1,
        'month' => $today - (int) gmdate('j', $now) + 1,
        'all' => 0,
    ];
    $all = [];
    $sums = $db->prepare('SELECT what, of, SUM(n) FROM counts WHERE day >= ? GROUP BY what, of');
    foreach ($starts as $period => $day) {
        $sums->execute([$day]);
        $all[$period] = [];
        foreach ($sums->fetchAll(PDO::FETCH_NUM) as [$what, $of, $n]) $all[$period][$what][$of] = (int) $n;
        // (as {}, also when they're empty or when all of the kinds in there are numbers)
        $all[$period] = (object) array_map(fn($counts) => (object) $counts, $all[$period]);
    }
    return $all;
}

// ---------------- what's asked ----------------
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('Vary: Origin');
$from = $_SERVER['HTTP_ORIGIN'] ?? '';
$ours = in_array($from, SITES, true) || preg_replace('#^https?://#', '', $from) === ($_SERVER['HTTP_HOST'] ?? '');
if ($from !== '' && $ours) header("Access-Control-Allow-Origin: $from");
$now = time();
try {
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        // (kept in a file for a moment, so that many who ask at once don't all have them added up)
        $kept = "$DIR/$NAME.json";
        if (is_file($kept) && $now - filemtime($kept) < FRESH) exit(file_get_contents($kept));
        $text = json_encode(totals(database($DIR, $NAME), $now));
        $new = "$kept." . bin2hex(random_bytes(4));
        if (@file_put_contents($new, $text) !== false) rename($new, $kept);
        exit($text);
    }
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') answer(405, ['error' => 'GET or POST']);
    if (!$ours) answer(403, ['error' => 'not from the game']);
    $text = (string) file_get_contents('php://input', false, null, 0, MOST_BYTES + 1);
    $message = strlen($text) <= MOST_BYTES ? json_decode($text, true) : null;
    $deals = is_array($message) ? $message['deals'] ?? null : null;
    if (!is_array($deals) || !$deals || count($deals) > MOST_DEALS
        || !is_string($message['key'] ?? null) || !preg_match('/^[\w-]{16,64}$/', $message['key'])) {
        answer(400, ['error' => 'not a message from the game']);
    }
    $status = add(database($DIR, $NAME), $message, $now);
    answer($status, $status === 200 ? ['ok' => true] : ['error' => 'too many']);
} catch (Throwable $error) {
    error_log('Atmospheric Solitaire: ' . $error->getMessage());
    answer(500, ['error' => 'it went wrong here']);
}
