// Keeps a whole copy of the game on the device, so that it starts at once, plays without a connection and can be
// installed as an app. js/offline.js starts it, and only on the website: on a computer where the game is being worked on,
// a change has to show at once.
//
// The page and all that it needs come from one copy, so that two versions of the game are never mixed. After each start
// this asks the server whether index.html is still the same (Danny changes the version in it when a new one goes out),
// and once a day it asks for every file. When anything is new, it makes another whole copy, next to the one that's in use,
// and tells the page, which loads itself again at a quiet moment. If something can't be fetched, all stays as it is.
//
// Which files a new version has changed is in files.json, which tools/website.py puts on the website with the game: a sum
// of what's in each. So only those are fetched, in a few seconds. Without it, or while an upload is still going on and the
// two don't go together, this asks the server for all of them, which takes half a minute.
//
// The beta, in beta/solitaire/, is where Danny tries out what he has just uploaded, often without another number for the
// version. So there everything comes from the server, and its copy is only for playing without a connection.
//
// There's no list of files to keep: this reads index.html, goes on to the files that are named in there, and then to
// those that they name. Only some have addresses that the code puts together, like the themes' decks and pictures.
// js/offline.js says which those are.
//
// (Never just take this file off the website, or players keep the game as they have it for ever. If the game goes to
// another address, have the server send everybody there from this one: look() sees that. And to be without this file, put
// one in its place that deletes the copies and unregisters, as look() does then.)
const HOME = new URL('./', location.href).href; // the game's folder, which is also the address of its page
const BETA = HOME.includes('/beta/');
const COPY = `game ${HOME} `; // what a copy is called, with the time after it. (The site's other pages have theirs too)
const WHOLE = `${HOME}?whole`; // is in a copy once it's whole: when every file was last asked for
const REST = `${HOME}?rest`; // is in it once those that js/offline.js names are: which ones
const DAY = 24 * 60 * 60 * 1000;
const LIST = `${HOME}files.json`;
const PAUSE = 20; // ms from one file to the next that the server is asked for, so that it never gets in the way of the game
const AT_ONCE = 8; // how many can be on their way at the same time

/** What's in an answer, as text. (With one letter for each byte, so that pictures can be compared like this too.) */
const read = async (answer) => toText(await answer.arrayBuffer());
/** The same for bytes. */
const toText = (bytes) => new TextDecoder('latin1').decode(bytes);
/** The sum of some bytes, as it is in files.json (tools/website.py makes the same). */
const sumOf = async (bytes) =>
  btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)).slice(0, 12)));
/** Wait for so many ms. */
const sleep = (ms) => new Promise((go) => setTimeout(go, ms));

/** The addresses in one of the game's files: in the page those that it links to, in others all that begin with a dot. */
function named(file, text) {
  const pattern =
    file === HOME ? /<(?:link|script)\s[^>]*?(?:href|src)="([^":]+)"/g : /["'(](\.\.?\/[\w./-]+\.\w+)["')]/g;
  return [...text.matchAll(pattern)].map(([, address]) => new URL(address, file).href);
}

/**
 * Go through these files, and through all that they name, and give back their addresses. take(file) does what has to be
 * done with each one, and gives its text, or null for one that isn't there. known: files that aren't gone through again.
 * calm(): should it leave some time between them?
 */
async function walk(files, take, known = [], calm = () => true) {
  const all = new Set(files);
  const line = [...files];
  /** Take one, and put those that it names in line. */
  const visit = async (file) => {
    const text = await take(file);
    if (text === null) all.delete(file);
    else if (/(?:\/|\.css|\.js)$/.test(file))
      for (const other of named(file, text)) {
        if (all.has(other) || known.includes(other)) continue;
        all.add(other);
        line.push(other);
      }
  };
  let going = 0;
  let wrong = null;
  let goOn; // what to call when one is done
  while ((line.length || going) && !wrong) {
    if (line.length && going < AT_ONCE) {
      going++;
      visit(line.shift())
        .catch((error) => (wrong = error))
        .finally(() => {
          going--;
          goOn?.();
        });
      if (calm()) await sleep(PAUSE);
    } else await new Promise((go) => (goOn = go));
  }
  if (wrong) throw wrong;
  return [...all];
}

// ---------------- the copies ----------------
/** The copies that are whole, by the names of their caches: the oldest first. */
async function copies() {
  const names = (await caches.keys()).filter((name) => name.startsWith(COPY)).sort();
  const marks = await Promise.all(names.map((name) => caches.match(WHOLE, { cacheName: name })));
  return names.filter((name, i) => marks[i]);
}
/** A file from a copy (its cache), or undefined. */
const saved = (copy, file) => copy?.match(file, { ignoreVary: true });
/** The time that's in the name of a copy. */
const timeOf = (name) => Number(name.slice(COPY.length));

/** The sums of all the files on the website, by their names, or null if it doesn't tell. */
async function sums() {
  try {
    const answer = await fetch(LIST, { cache: 'no-cache' });
    return answer.ok ? await answer.json() : null;
  } catch {
    return null;
  }
}

/**
 * Make a new copy if any file on the server isn't as it is in the newest one. Gives the addresses of those that it had before, or null. When a file can't be
 * had, it throws, and there's no new copy. list: the sums of the files, so that only the new ones are asked for, or null
 * to ask for every file.
 */
async function save(list = null) {
  const last = (await copies()).at(-1);
  const old = last && (await caches.open(last));
  const before = old ? (await old.keys()).map(({ url }) => url).filter((url) => !url.includes('?')) : [];
  const name = COPY + Math.max(Date.now(), last ? timeOf(last) + 1 : 0);
  const copy = await caches.open(name);
  let news; // was there anything new, this time...
  const changed = new Set(); // ...and which files were, all together?
  /** Ask for a file, and keep it if it's new. (One that was in the old copy may be gone from the game by now.) */
  const take = async (file, mayBeGone = false) => {
    const sum = list?.[file.slice(HOME.length) || 'index.html'];
    const mine = (await saved(copy, file)) ?? (await saved(old, file));
    // (the page itself is always asked for, which shows whether the list goes with it)
    if (list && file !== HOME) {
      if (!sum && mayBeGone) return null;
      const bytes = sum && mine && (await mine.clone().arrayBuffer());
      if (bytes && (await sumOf(bytes)) === sum) return toText(bytes);
    }
    const answer = await fetch(file, { cache: 'no-cache' });
    if (mayBeGone && answer.status === 404) return null;
    if (!answer.ok || answer.redirected) throw new Error(`${file}: ${answer.status}`);
    const fresh = answer.clone();
    const bytes = await answer.arrayBuffer();
    const text = toText(bytes);
    // the list is of another version than this file: it's no use then, and everything is asked for (again)
    if (list && (await sumOf(bytes)) !== sum) {
      list = null;
      news = true;
    }
    if (mine && (await read(mine)) === text) return text;
    news = true;
    changed.add(file);
    await copy.put(file, fresh);
    return text;
  };
  /** Is the server asked for all of them? (The first time it is too.) */
  const calm = () => !list || !old;
  try {
    let all;
    let looks = 0;
    // again until nothing is new any more, because the new version may just be on its way to the server. (With the list
    // once is enough: each file was as it says)
    do {
      news = false;
      const needed = await walk([HOME], (file) => take(file), [], calm);
      const others = before.filter((file) => !needed.includes(file));
      all = [...needed, ...(await walk(others, (file) => take(file, true), needed, calm))];
      looks++;
    } while (news && old && !list && looks < 5);
    const now = new Response(Date.now());
    if (old && !changed.size) {
      await caches.delete(name);
      await old.put(WHOLE, now);
      return null;
    }
    // the files that are the same as before
    /** Bring one of them over. */
    const bring = async (file) => (await saved(copy, file)) || copy.put(file, await saved(old, file));
    for (let i = 0; i < all.length; i += AT_ONCE) await Promise.all(all.slice(i, i + AT_ONCE).map(bring));
    const rest = await old?.match(REST);
    if (rest) await copy.put(REST, rest);
    await copy.put(WHOLE, now);
    return before.filter((file) => changed.has(file));
  } catch (error) {
    await caches.delete(name);
    throw error;
  }
}

/** Add the files that js/offline.js names to the newest copy, if they aren't all in it yet. */
async function addRest(files) {
  const copy = await caches.open((await copies()).at(-1));
  const mark = await copy.match(REST);
  if (mark && (await mark.text()) === files.join(' ')) return;
  /** Fetch a file, unless it's there. */
  const take = async (file) => {
    const here = await saved(copy, file);
    if (here) return read(here);
    const answer = await fetch(file, { cache: 'no-cache' });
    if (!answer.ok) return null;
    const fresh = answer.clone();
    const text = await read(answer);
    await copy.put(file, fresh);
    return text;
  };
  await walk(
    files.map((file) => HOME + file),
    take
  );
  await copy.put(REST, new Response(files.join(' ')));
}

/** Have the pages load themselves again, when nobody is in the middle of something. files: those that have changed. */
async function tell(files = []) {
  for (const page of await clients.matchAll()) page.postMessage(files);
}

/** The page is up, and js/offline.js names its files: look for a new version, complete the copy, and tell all pages. */
async function look(files) {
  const last = (await copies()).at(-1);
  const copy = last && (await caches.open(last));
  const page = await fetch(HOME, { cache: 'no-cache', redirect: 'manual' });
  // The game has moved, and this address only sends everybody to the new one. With a copy here, players would never see that
  if (page.type === 'opaqueredirect') {
    await registration.unregister();
    for (const name of await caches.keys()) if (name.startsWith(COPY)) await caches.delete(name);
    return tell();
  }
  const same = copy && page.ok && (await read(page)) === (await read(await saved(copy, HOME)));
  const asked = copy ? Number(await (await copy.match(WHOLE)).text()) : 0;
  // (once a day it doesn't go by the list, for a file that was changed without it)
  const late = same && Date.now() - asked > DAY;
  const changed = (BETA || !same || late) && (await save(late ? null : await sums()));
  await addRest(files);
  if (changed && !BETA) await tell(changed); // (the beta's page is the new one already)
}

// ---------------- what the browser asks for ----------------
let using = null; // the copy that the page came from: a promise of the name of its cache

/** Answer from the copy that's in use: the newest one when a page is opened, and that same one for all that it needs. */
async function answer(event, file, opening) {
  if (opening || !using) using = copies().then((all) => all.at(opening || BETA ? -1 : 0));
  const now = BETA && (await fetch(event.request).catch(() => null)); // (null without a connection)
  if (now) return now;
  const name = await using;
  const here = name && (await caches.match(file, { cacheName: name, ignoreVary: true }));
  if (here) return here;
  const fetched = await fetch(event.request);
  if (name && !opening && fetched.ok) event.waitUntil(keep(name, file, fetched.clone()));
  return fetched;
}
/** A file that nobody knew of is in the copy from now on, if it's from one of the game's folders. */
async function keep(name, file, fetched) {
  if (!(await caches.has(name))) return;
  const copy = await caches.open(name);
  const [folder, ...folders] = [file, ...(await copy.keys()).map(({ url }) => url)].map((address) =>
    address.replace(/[^/]*$/, '')
  );
  if (!folders.includes(folder)) return;
  // (only once all of it is here: nothing else can be had from the copy while something is being put into it)
  await fetched.clone().arrayBuffer();
  await copy.put(file, fetched);
}
/** Throw away the copies from before the one that's in use, and what was left unfinished long ago. */
async function tidy() {
  const name = await using;
  const whole = await copies();
  for (const other of await caches.keys())
    if (other.startsWith(COPY) && (whole.includes(other) ? other < name : Date.now() - timeOf(other) > DAY))
      await caches.delete(other);
}

// the page asks for a file, or a player opens the page
addEventListener('fetch', (event) => {
  const { method, mode, url } = event.request;
  const { origin, pathname } = new URL(url);
  const file = (origin + pathname).replace(/\/index\.html$/, '/');
  const opening = mode === 'navigate';
  // (not another page that's in the game's folder)
  if (method !== 'GET' || !file.startsWith(HOME) || (opening && file !== HOME)) return;
  event.respondWith(answer(event, file, opening));
  if (opening) event.waitUntil(tidy());
});
let looking = null; // the look at the server that's going on
// the page says that it's there (js/offline.js), which is the moment to look for a new version
addEventListener('message', (event) => {
  // (without a connection there's nothing to see)
  looking ??= look(event.data)
    .catch(() => {})
    .finally(() => (looking = null));
  event.waitUntil(looking);
});
// This runs when it's here for the first time, and when anything in this file has changed. The one from before goes on
// then, until the game was closed everywhere. (With skipWaiting() the new one would take over at once. But if the page was
// just being loaded, Chrome could leave it waiting for ever.)
addEventListener('install', (event) => event.waitUntil(copies().then(({ length }) => length || save())));
addEventListener('activate', (event) => event.waitUntil(clients.claim()));
