// Every drawing of every handmade deck, as text: to tidy up decks/ without changing how anything looks.
//
//   node tools/Claude/dump-decks.mjs before.txt     then tidy up, and
//   node tools/Claude/dump-decks.mjs after.txt      cmp before.txt after.txt
import { readdirSync, writeFileSync } from 'node:fs';

const folder = new URL('../../decks/', import.meta.url);
const [out] = process.argv.slice(2);
if (!out) throw new Error('Say which file to write, such as before.txt');
/** Stands where a court card has its suit's symbol. */
const put = (x, y, size) => `<put ${x} ${y} ${size}/>`;
const lines = [];
for (const file of readdirSync(folder).sort()) {
  if (!file.endsWith('.js') || file.endsWith('kit.js')) continue;
  const { colours, art } = (await import(new URL(file, folder))).default;
  // (a colour that the deck leaves to be worked out is only named)
  const named = new Proxy(colours, { get: (all, name) => all[name] ?? `[${String(name)}]` });
  lines.push(
    `== ${file}`,
    JSON.stringify(colours),
    art.back(named),
    art.recycle?.() ?? '-',
    art.paper ?? '-'
  );
  for (const suit of [0, 1, 2, 3])
    lines.push(
      ...['middle', 'corner', 'court'].map((place) => art.pip?.(suit, place) ?? '-'),
      art.ace?.(suit) ?? '-',
      ...[11, 12, 13].map((rank) => art.court(rank, put, suit))
    );
}
writeFileSync(out, lines.join('\n'));
console.log(`${out}: ${lines.length} lines`);
