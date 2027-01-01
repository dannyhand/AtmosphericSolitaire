#!/usr/bin/env node
// Copies the game's files into a folder, for the apps: all that the game needs, to play without a connection from the
// start, and nothing else. The Android app (tools/android.py) and the desktop ones (desktop/) are made from these.
//
//   node tools/app-files.mjs some-folder             a folder that isn't there yet, or can go
//   node tools/app-files.mjs some-folder --desktop   with desktop/shim.js in the page, before the game's own script
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// What's left out: what's for working on the game, for the web server and for search engines, sw.js (the files are in
// the app already), and pictures that only browsers and other sites ask for
const LEFT_OUT = [
  /^(\.|tools\/|tests\/|native\/|desktop\/|privacy\/|api\/)/,
  /\.md$/,
  /^(package\.json|LICENSE|robots\.txt|sitemap\.xml|sw\.js|icon\.svg)$/,
  /^img\/(screenshots\/|link-preview\.jpg|icon-|apple-touch-icon\.png)/,
];

const [to, ...options] = process.argv.slice(2);
if (!to || to.startsWith('-')) {
  console.error('Which folder? As in: node tools/app-files.mjs some-folder');
  process.exit(2);
}
fs.rmSync(to, { recursive: true, force: true });
// (those that git knows, with what isn't committed yet)
const known = execFileSync('git', ['ls-files', '-coz', '--exclude-standard'], { cwd: ROOT, maxBuffer: 1e8 });
let [count, size] = [0, 0];
for (const file of known.toString().split('\0')) {
  const from = path.join(ROOT, file);
  if (!file || LEFT_OUT.some((part) => part.test(file)) || !fs.existsSync(from)) continue;
  fs.mkdirSync(path.dirname(path.join(to, file)), { recursive: true });
  fs.copyFileSync(from, path.join(to, file));
  count++;
  size += fs.statSync(from).size;
}
if (options.includes('--desktop')) {
  fs.copyFileSync(path.join(ROOT, 'desktop', 'shim.js'), path.join(to, 'desktop.js'));
  const page = path.join(to, 'index.html');
  const html = fs.readFileSync(page, 'utf8');
  // (at the top, as the modules that the page asks for early begin before its end)
  const top = '<meta charset="utf-8" />';
  if (!html.includes(top)) throw new Error(`index.html has no ${top}`);
  fs.writeFileSync(page, html.replace(top, `${top}\n    <script src="desktop.js"></script>`));
}
console.log(`${to}: ${count} files, ${(size / 1e6).toFixed(1)} MB`);
