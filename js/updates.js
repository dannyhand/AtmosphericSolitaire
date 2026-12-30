// Looks for a new version of an app from GitHub, on Android or the desktop. (The website finds its own: js/offline.js.
// And Google Play takes care of the app from there.) js/app.js asks when the app starts, unless that's switched off in
// Options, and when the button there is pressed.
const RELEASES = 'https://api.github.com/repos/dannyhand/AtmosphericSolitaire/releases?per_page=20';

/** A version such as v0.2.10 as numbers: [0, 2, 10]. Null for anything else. */
const parts = (tag) => /^v(\d+)\.(\d+)\.(\d+)$/.exec(tag)?.slice(1).map(Number) ?? null;

/** Is version a newer than b (both from parts)? */
export function newer(a, b) {
  const i = a.findIndex((n, k) => n !== b[k]);
  return i >= 0 && a[i] > b[i];
}

/**
 * The newest release that has the app for this platform (Native.platform), as { tag, url } (url: its page), if it's newer
 * than the version that's here. Else null. It fails when GitHub can't be asked.
 */
export async function findUpdate(here, platform) {
  const answer = await fetch(RELEASES, { cache: 'no-store' });
  if (!answer.ok) throw new Error(`GitHub said ${answer.status}`);
  let best = null;
  for (const { tag_name: tag, html_url: url, draft, prerelease, assets } of await answer.json()) {
    const v = parts(tag);
    if (!v || draft || prerelease || !assets.some(({ name }) => name.includes(`-${platform}`))) continue;
    if (newer(v, best?.v ?? parts(here))) best = { v, tag, url };
  }
  return best && { tag: best.tag, url: best.url };
}
