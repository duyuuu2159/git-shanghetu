import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { paint, banner, poster, profile, fetchProfile, samples, trades, tradeOf } from '../src/index.js';
import { props } from '../src/props.js';
import { glyphs } from '../src/glyphs.js';
import { allTrades, formOf } from '../src/trades.js';
import { forms } from '../src/house.js';
import { colophon, han, seals } from '../src/words.js';
import { eggs, words } from '../web/words.js';
import { run } from '../cli.js';

const load = (k, o) => profile(samples[k].user, samples[k].repos, o);
/** Tags open and close in order, attributes hold no stray quote, no NaN got into a path. */
function wellFormed(svg) {
  const open = [];
  for (const m of svg.matchAll(/<(\/?)([a-zA-Z]+)((?:[^<>"]|"[^"<]*")*?)(\/?)>/g)) {
    if (m[1]) assert.equal(open.pop(), m[2]);
    else if (!m[4]) open.push(m[2]);
  }
  assert.deepEqual(open, []);
  assert.doesNotMatch(svg.replace(/<title>.*?<\/title>/, ''), /NaN|undefined|Infinity|\[object/);
  const ids = new Set([...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
  for (const m of svg.matchAll(/(?:href="#|url\(#)([\w-]+)/g)) assert.ok(ids.has(m[1]), `#${m[1]} is used but not defined`);
}

test('the same name gives the same scroll, another name another', () => {
  const a = paint(load('zhang-zeduan')).svg();
  assert.equal(a, paint(load('zhang-zeduan')).svg());
  const d = load('zhang-zeduan');
  assert.notEqual(a, paint({ ...d, login: 'someone-else' }).svg());
  assert.equal(paint({ ...d, login: 'ZHANG-zeduan' }).W, paint(d).W);
});

test('moving, still, night and README versions share one composition', () => {
  const d = load('zhang-zeduan');
  const where = (o) => paint(d, o).shops.map((s) => [s.i, Math.round(s.x), Math.round(s.y)]);
  const spots = (o) => paint(d, o).spots;
  for (const o of [{ motion: 'none' }, { motion: 'lite' }, { motion: 'frame', time: 3 }, { theme: 'night' }, { cull: true }]) {
    assert.deepEqual(where(o), where({}));
    assert.deepEqual(spots(o), spots({}));
  }
});

test('every version is well-formed SVG', () => {
  for (const k of Object.keys(samples)) {
    for (const theme of ['day', 'night']) {
      wellFormed(paint(load(k), { theme }).svg());
      wellFormed(paint(load(k), { theme, cull: true, motion: 'frame', time: 7.3 }).svg());
      wellFormed(banner(load(k, { max: 14 }), { theme }));
      wellFormed(poster(load(k), { theme, note: 'example.github.io' }).svg);
    }
  }
});

test('the README image is self-contained and light enough for GitHub', () => {
  const svg = banner(load('zhang-zeduan', { max: 14 }));
  assert.doesNotMatch(svg, /<script|<foreignObject|@import|(?:href|src)="(?!#)/);
  assert.ok(svg.length < 1.5e6, `${svg.length} bytes`);
});

test('every trade has a sign that can be written, a scene and a building', () => {
  const langs = new Set();
  for (const tr of allTrades) {
    assert.ok(props[tr.prop], tr.prop);
    assert.ok(forms[formOf(tr)], tr.prop);
    for (const c of tr.sign) assert.ok(glyphs[c], `no glyph for ${c}`);
    assert.ok(tr.whyZh && tr.whyEn && tr.en && tr.zh);
    for (const l of tr.langs) { assert.ok(!langs.has(l), `${l} is listed twice`); langs.add(l); }
  }
  assert.equal(tradeOf('rust').sign, '鐵匠鋪');
  assert.equal(tradeOf('Brainfuck').prop, 'goods');
  assert.equal(tradeOf(null).prop, 'home');
});

test('every language can be painted at every size', () => {
  for (const stars of [0, 3, 40, 400, 9000]) {
    const repos = trades.map((tr, i) => ({ name: `r${i}`, language: tr.langs[0], stargazers_count: stars, forks_count: 0, created_at: `20${10 + (i % 15)}-01-01T00:00:00Z`, pushed_at: '2026-01-01T00:00:00Z' }));
    wellFormed(paint(profile({ login: 'all', followers: 9, created_at: '2010-01-01T00:00:00Z' }, repos, { max: 99 })).svg());
  }
});

test('nobody and everybody: odd profiles still paint', () => {
  const user = { login: 'x', followers: 0, created_at: '2026-01-01T00:00:00Z' };
  wellFormed(paint(profile(user, [])).svg());
  wellFormed(paint(profile(user, [{ name: 'only', language: null, created_at: '2026-01-01T00:00:00Z' }])).svg());
  const many = Array.from({ length: 300 }, (_, i) => ({ name: `a-very-long-repository-name-number-${i}-with-more-words`, language: 'Go', stargazers_count: i * 999, created_at: `20${10 + (i % 16)}-01-01T00:00:00Z`, archived: i % 7 === 0 }));
  const p = profile({ ...user, followers: 3e6 }, many);
  assert.equal(p.repos.length, 36);
  wellFormed(paint(p).svg());
});

test('names from the outside never become markup', () => {
  const evil = '"><script>alert(1)</script>';
  const d = profile({ login: evil, followers: 1, created_at: '2020-01-01T00:00:00Z' }, [{ name: evil, language: evil, description: evil, created_at: '2020-01-01T00:00:00Z' }]);
  for (const svg of [paint(d).svg(), banner(d), poster(d).svg]) { assert.doesNotMatch(svg, /<script/); wellFormed(svg); }
});

test('Chinese numerals and the colophon', () => {
  assert.deepEqual([0, 7, 10, 12, 20, 105, 110, 1000, 1004, 12345, 100200].map(han), ['〇', '七', '十', '十二', '二十', '一百〇五', '一百一十', '一千', '一千〇四', '一萬二千三百四十五', '十萬〇二百']);
  for (const k of Object.keys(samples)) {
    for (const col of colophon({ ...load(k), repoCount: 3 })) for (const part of col) if (typeof part === 'string') for (const c of part) assert.ok(glyphs[c], c);
  }
  for (const s of seals) for (const c of s) assert.ok(glyphs[c], c);
});

test('GitHub answers are read, and refusals are told apart', async () => {
  const reply = (status, body, h = {}) => ({ status, ok: status < 300, headers: { get: (k) => h[k] }, json: async () => body });
  const seen = [];
  const f = async (url, o) => {
    seen.push([url, o.headers.Authorization]);
    if (/\/repos/.test(url)) return reply(200, /page=1$/.test(url) ? Array.from({ length: 100 }, (_, i) => ({ name: 'r' + i, fork: i > 90, stargazers_count: i })) : [{ name: 'last', stargazers_count: 5000 }]);
    return reply(200, { login: 'Ada', followers: 2, created_at: '2012-02-02T00:00:00Z' });
  };
  const d = await fetchProfile('https://github.com/Ada/some-repo', { fetch: f });
  assert.equal(d.repos[0].name, 'last');
  assert.equal(d.forked, 9);
  assert.equal(d.since, 2012);
  assert.equal(seen.length, 3);
  assert.equal(seen[0][1], undefined);
  const kind = (status, h) => fetchProfile('ada', { fetch: async () => reply(status, {}, h) }).catch((e) => e);
  assert.equal((await kind(404)).kind, 'not-found');
  const e = await kind(403, { 'x-ratelimit-reset': '1800000000' });
  assert.equal(e.kind, 'limit');
  assert.equal(e.reset.getTime(), 1800000000000);
  assert.equal((await fetchProfile('ada', { fetch: async () => { throw new Error('down'); } }).catch((x) => x)).kind, 'offline');
  for (const bad of ['', 'a b', '-a', 'a--b', '../x', 'x'.repeat(40)]) assert.equal((await fetchProfile(bad, { fetch: f }).catch((x) => x)).kind, 'bad-name');
});

test('the page says everything in both languages', () => {
  assert.deepEqual(Object.keys(words.zh).sort(), Object.keys(words.en).sort());
  const ids = new Set(paint(load('zhang-zeduan')).spots.map((s) => s.id));
  for (const id of ids) assert.ok(eggs[id]?.zh && eggs[id]?.en, id);
});

test('the command line writes both files', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gsh-'));
  const files = await run(['first-commit', '--sample', '--out', dir]);
  assert.deepEqual(files.map((f) => path.basename(f)), ['shanghetu.svg', 'shanghetu-night.svg']);
  files.forEach((f) => wellFormed(fs.readFileSync(f, 'utf8')));
});

test('CLI entry point works from a path with spaces and non-ASCII characters', (t) => {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gsh 鱼 #'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const name of ['cli.js', 'package.json', 'src']) {
    fs.cpSync(path.join(root, name), path.join(dir, name), { recursive: true });
  }
  execFileSync(process.execPath, ['cli.js', 'first-commit', '--sample', '--theme', 'day'], { cwd: dir });
  wellFormed(fs.readFileSync(path.join(dir, 'dist', 'shanghetu.svg'), 'utf8'));
});
