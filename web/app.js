import { paint } from '../src/scene.js';
import { banner } from '../src/banner.js';
import { poster } from '../src/poster.js';
import { profile } from '../src/profile.js';
import { fetchProfile, ScrollError } from '../src/github.js';
import { samples } from '../src/sample.js';
import { text, measure, outlines } from '../src/text.js';
import { words, eggs } from './words.js';

const $ = (id) => document.getElementById(id);
const host = globalThis.GSH || {}; // hooks for places where the page is embedded: { save, invent }
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem('gsh:' + k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem('gsh:' + k, JSON.stringify(v)); } catch { /* private mode */ } },
};

const query = new URLSearchParams(location.search);
let lang = store.get('lang') || (/^zh/i.test(navigator.language || '') ? 'zh' : 'en');
let theme = query.get('theme') || store.get('theme') || (globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'night' : 'day');
if (theme !== 'night') theme = 'day';
let data = null; // what is on the wall
let origin = ''; // '' real, 'sample', 'invented'
let art = null;
let found = new Set();
let touring = false;
let scale = 1;
const t = (k, v = {}) => String(words[lang][k] ?? k).replace(/\{(\w+)\}/g, (_, n) => v[n] ?? '');
const view = $('view');
const still = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// ---- small helpers
function make(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  Object.entries(props).forEach(([k, v]) => { if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e[k] = v; });
  kids.flat().forEach((c) => c != null && c !== '' && e.append(c));
  return e;
}

function lettering(str, size) {
  const w = measure(str, size);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Math.ceil(w)} ${Math.ceil(size * 1.12)}" role="img" aria-label="${str}">${outlines(str, 0, size * 0.9, size)}</svg>`;
}

function dress() {
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  document.body.dataset.theme = theme;
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme === 'day' ? '#dcc696' : '#17223d');
  document.querySelectorAll('[data-t]').forEach((e) => { e.textContent = t(e.dataset.t); });
  document.querySelectorAll('[data-ph]').forEach((e) => { e.placeholder = t(e.dataset.ph); });
  $('brand').innerHTML = lettering('Git 上河圖', 64);
  $('light').textContent = theme === 'day' ? t('night') : t('day');
  $('tour').textContent = touring ? t('tourOff') : t('tourOn');
  $('lang').textContent = t('lang');
  const s = $('samples');
  s.textContent = t('samples');
  Object.keys(samples).forEach((k, i) => s.append(i ? '  ' : '', make('button', { type: 'button', textContent: k, onclick: () => showSample(k) })));
  count();
}

// ---- hanging the scroll
let pieces = [];
function hang({ keep = false, unroll = false } = {}) {
  const at = art ? middle() : null;
  art = paint(data, { theme, motion: 'css', cull: true });
  view.innerHTML = art.svg();
  const svg = view.firstElementChild;
  svg.setAttribute('width', art.W);
  svg.setAttribute('height', art.H);
  size();
  pieces = [...svg.querySelectorAll('[data-c]')].map((e) => {
    const [x, h] = e.dataset.c.split(',').map(Number);
    return { e, a: x - h, b: x + h, on: true };
  });
  view.classList.remove('fade', 'unroll');
  void view.offsetWidth;
  if (keep && at !== null) view.scrollLeft = at * k() - view.clientWidth / 2;
  else view.scrollLeft = svg.getBoundingClientRect().width;
  view.classList.add(unroll && !still ? 'unroll' : 'fade');
  if (unroll && !still) {
    $('rod').classList.remove('go');
    void $('rod').offsetWidth;
    $('rod').classList.add('go');
  }
  cull();
  drawMini();
}
const k = () => (view.firstElementChild ? view.firstElementChild.getBoundingClientRect().height / art.H : 1);
const middle = () => (view.scrollLeft + view.clientWidth / 2) / k();

function size() {
  const svg = view.firstElementChild;
  if (!svg || !art) return;
  const h = view.clientHeight * scale;
  svg.style.height = `${h}px`;
  svg.style.width = `${(h * art.W) / art.H}px`;
}

/** Only what is near the window is kept in the page: phones stay cool. */
function cull() {
  if (!art) return;
  const z = k();
  const a = view.scrollLeft / z - 260;
  const b = (view.scrollLeft + view.clientWidth) / z + 260;
  for (const p of pieces) {
    const on = p.b > a && p.a < b;
    if (on !== p.on) { p.on = on; p.e.style.display = on ? '' : 'none'; }
  }
  const w = $('mini').querySelector('.w');
  if (w) {
    w.setAttribute('x', view.scrollLeft / z);
    w.setAttribute('width', view.clientWidth / z);
  }
}
let queued = false;
view.addEventListener('scroll', () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; cull(); });
}, { passive: true });
addEventListener('resize', () => { if (!art) return; const m = middle(); size(); view.scrollLeft = m * k() - view.clientWidth / 2; cull(); });

// ---- the strip along the bottom
function drawMini() {
  const { W } = art;
  let d = '';
  art.shops.forEach((q) => { const h = [120, 190, 250, 360, 480][q.tier]; d += `M${Math.round(q.fx)} 560v${-h}l${Math.round(q.fw / 2)} -90l${Math.round(q.fw / 2)} 90v${h}Z`; });
  if (art.bridge) d += `M${Math.round(art.bridge.bx)} 560q${Math.round(art.bridge.Wd / 2)} -560 ${Math.round(art.bridge.Wd)} 0h-60q${Math.round(60 - art.bridge.Wd / 2)} -400 ${Math.round(120 - art.bridge.Wd)} 0Z`;
  if (art.gate) d += `M${Math.round(art.gate.x + 20)} 560v-300h40v-120h200v120h40v300h-110v-150h-60v150Z`;
  $('mini').innerHTML = `<svg viewBox="0 0 ${W} 640" preserveAspectRatio="none"><path class="m" d="M0 566h${W}v14H0Z${d}"/><rect class="w" y="10" height="620"/></svg>`;
  cull();
}
function jump(ev) {
  const r = $('mini').getBoundingClientRect();
  view.scrollLeft = ((ev.clientX - r.left) / r.width) * art.W * k() - view.clientWidth / 2;
}
$('mini').addEventListener('pointerdown', (ev) => { tour(false); $('mini').setPointerCapture?.(ev.pointerId); jump(ev); });
$('mini').addEventListener('pointermove', (ev) => { if (ev.buttons) jump(ev); });

// ---- moving about
let last = 0;
let pos = 0;
function step(now) {
  if (!touring) return;
  const dt = Math.min(60, now - last);
  last = now;
  pos -= (dt / 1000) * 58 * k();
  view.scrollLeft = pos;
  if (pos <= 0) return tour(false);
  requestAnimationFrame(step);
}
function tour(on) {
  if (on === touring) return;
  touring = on;
  $('tour').textContent = on ? t('tourOff') : t('tourOn');
  if (on) {
    if (view.scrollLeft < 4) view.scrollLeft = view.scrollWidth;
    pos = view.scrollLeft;
    last = performance.now();
    requestAnimationFrame(step);
  }
}
view.addEventListener('wheel', (ev) => {
  tour(false);
  if (ev.ctrlKey || Math.abs(ev.deltaX) > Math.abs(ev.deltaY) || scale > 1) return;
  // rolling the wheel down reads on, which on a handscroll means to the left
  view.scrollLeft -= ev.deltaY;
  ev.preventDefault();
}, { passive: false });
view.addEventListener('touchstart', () => tour(false), { passive: true });
let grab = null;
let moved = false;
view.addEventListener('pointerdown', (ev) => {
  moved = false;
  if (ev.pointerType !== 'mouse' || ev.button) return;
  tour(false);
  grab = { x: ev.clientX, y: ev.clientY, l: view.scrollLeft, t: view.scrollTop };
});
addEventListener('pointermove', (ev) => {
  if (!grab) return;
  if (Math.hypot(ev.clientX - grab.x, ev.clientY - grab.y) > 5) { moved = true; view.classList.add('drag'); }
  if (moved) { view.scrollLeft = grab.l - (ev.clientX - grab.x); view.scrollTop = grab.t - (ev.clientY - grab.y); }
});
addEventListener('pointerup', () => { grab = null; view.classList.remove('drag'); });
view.addEventListener('keydown', (ev) => {
  const d = { ArrowLeft: -1, ArrowRight: 1, PageDown: -4, PageUp: 4, ' ': -4 }[ev.key];
  if (!d) return;
  ev.preventDefault();
  tour(false);
  view.scrollLeft += d * view.clientWidth * 0.2;
});

// ---- touching things in the picture
view.addEventListener('click', (ev) => {
  if (moved || !art) return;
  const egg = ev.target.closest('[data-spot]');
  if (egg) return showEgg(egg.dataset.spot);
  const shop = ev.target.closest('.shop');
  if (shop) return showShop(art.data[Number(shop.dataset.i)]);
  $('card').hidden = true;
});

function card(...kids) {
  const c = $('card');
  c.replaceChildren(make('button', { type: 'button', class: 'x', textContent: '×', ariaLabel: t('close'), onclick: () => { c.hidden = true; } }), ...kids);
  c.hidden = false;
  c.scrollTop = 0;
}
function showShop(q) {
  if (!q) return;
  tour(false);
  const zh = lang === 'zh';
  const bits = [q.language, `${q.stars} ${t('stars')}`, `${q.forks} ${t('forks')}`, `${t('since')} ${String(q.created).slice(0, 4)}`].filter(Boolean).join(' · ');
  card(
    make('h2', { textContent: q.name }),
    make('p', { class: 'why', textContent: zh ? `${q.trade.zh}：${q.trade.whyZh}` : `${q.trade.en}. ${q.trade.whyEn}` }),
    q.about ? make('p', { textContent: q.about }) : '',
    make('p', { class: 'facts', textContent: bits }),
    q.archived ? make('p', { class: 'facts', textContent: t('closed') }) : '',
    /^https:\/\/github\.com\//.test(q.url) ? make('a', { href: q.url, target: '_blank', rel: 'noopener', textContent: t('visit') }) : '',
  );
}
const kinds = () => [...new Set((art?.spots || []).map((s) => s.id))].filter((i) => eggs[i]);
function count() {
  const e = $('eggs');
  e.hidden = !found.size;
  e.textContent = t('eggs', { a: found.size, b: kinds().length });
}
function showEgg(id) {
  const [a, b] = eggs[id]?.[lang] || [];
  if (!a) return;
  tour(false);
  found.add(id);
  count();
  card(make('h2', { textContent: a }), make('p', { class: 'why', textContent: b }));
}

// ---- whose scroll
function present(d, from, { first = false } = {}) {
  data = d;
  origin = from;
  found = new Set();
  $('card').hidden = true;
  hang({ unroll: !first });
  art.data = Object.fromEntries(d.repos.map((q) => [q.i, q]));
  count();
  if (first) return;
  document.body.classList.add('open');
  $('slip').classList.remove('show');
  $('tools').hidden = false;
  if (from) {
    card(make('h2', { textContent: d.login }), make('p', { textContent: from === 'invented' ? t('preview') : t('invented') }));
    setTimeout(() => { if (origin === from && !found.size) $('card').hidden = true; }, 5200);
  }
  view.focus({ preventScroll: true });
  if (!still) setTimeout(() => { if (data === d && $('card').hidden !== undefined) tour(true); }, 2600);
}
const number = (d) => { d.repos.forEach((q, i) => { q.i = i; }); return d; };
function showSample(name, opt) {
  $('say').textContent = '';
  present(number(profile(samples[name].user, samples[name].repos)), 'sample', opt);
}

let asking = 0;
async function ask(login) {
  const turn = ++asking;
  const btn = $('open');
  btn.disabled = true;
  $('say').textContent = t('loading');
  try {
    const key = 'u:' + login.toLowerCase();
    const old = host.invent ? null : store.get(key);
    let raw = old && Date.now() - old.at < 30 * 60e3 ? old.d : null;
    if (!raw) {
      if (host.invent) { const made = host.invent(login); raw = profile(made.user, made.repos); }
      else {
        raw = await fetchProfile(login);
        store.set(key, { at: Date.now(), d: raw });
      }
    }
    if (turn !== asking) return;
    if (!raw.repos.length) throw new ScrollError('empty', 'no repos');
    $('say').textContent = t('painting');
    await new Promise((r) => setTimeout(r, 30));
    present(number(raw), host.invent ? 'invented' : '');
    $('say').textContent = '';
    if (!host.invent) history.replaceState(null, '', `?u=${encodeURIComponent(raw.login)}`);
  } catch (e) {
    if (turn !== asking) return;
    const kind = words.zh[e.kind] ? e.kind : 'offline';
    const when = e.reset ? t('at', { h: e.reset.toLocaleTimeString(lang === 'zh' ? 'zh-CN' : 'en', { hour: '2-digit', minute: '2-digit' }) }) : t('later');
    $('say').textContent = t(kind, { t: when });
    document.body.classList.remove('open');
    $('tools').hidden = true;
  } finally {
    if (turn === asking) btn.disabled = false;
  }
}
$('slip').addEventListener('submit', (ev) => { ev.preventDefault(); const v = $('login').value.trim(); if (v) ask(v); else $('login').focus(); });

// ---- the row of buttons
$('again').onclick = () => { tour(false); $('card').hidden = true; $('slip').classList.toggle('show'); if ($('slip').classList.contains('show')) $('login').select(); };
$('light').onclick = () => { theme = theme === 'day' ? 'night' : 'day'; store.set('theme', theme); const was = touring; tour(false); dress(); hang({ keep: true }); art.data = Object.fromEntries(data.repos.map((q) => [q.i, q])); if (was) tour(true); };
$('tour').onclick = () => { $('card').hidden = true; tour(!touring); };
$('zoom').onclick = () => { const m = middle(); scale = scale >= 2 ? 1 : scale + 0.5; size(); view.scrollLeft = m * k() - view.clientWidth / 2; view.scrollTop = (view.scrollHeight - view.clientHeight) * 0.62; cull(); };
$('lang').onclick = () => { lang = lang === 'zh' ? 'en' : 'zh'; store.set('lang', lang); $('card').hidden = true; closeSheet(); dress(); };

// ---- saving pictures
function sheet(...kids) {
  tour(false);
  $('sheet').replaceChildren(make('div', { role: 'dialog' }, make('button', { type: 'button', class: 'x', textContent: '×', ariaLabel: t('close'), onclick: closeSheet }), ...kids));
  $('sheet').hidden = false;
}
function closeSheet() { $('sheet').hidden = true; }
$('sheet').addEventListener('click', (ev) => { if (ev.target === $('sheet')) closeSheet(); });
addEventListener('keydown', (ev) => { if (ev.key === 'Escape') { closeSheet(); $('card').hidden = true; } });

async function hand(blob, name) {
  if (host.save) return host.save(blob, name);
  const file = typeof File === 'function' ? new File([blob], name, { type: blob.type }) : null;
  // On a phone the share sheet is the way into the photo library.
  if (file && globalThis.matchMedia?.('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { return await navigator.share({ files: [file] }); } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = make('a', { href: URL.createObjectURL(blob), download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60e3);
}
export async function png(svg, W, H, want) {
  // iPhones refuse a canvas above about 16.7 million pixels.
  const z = Math.min(want / H, Math.sqrt(16e6 / (W * H)), 16000 / W);
  const w = Math.round(W * z);
  const h = Math.round(H * z);
  const url = URL.createObjectURL(new Blob([svg.replace('<svg ', `<svg width="${w}" height="${h}" `)], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = url; });
    await img.decode?.().catch(() => {});
    const c = make('canvas', { width: w, height: h });
    c.getContext('2d').drawImage(img, 0, 0, w, h);
    return await new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('no picture'))), 'image/png'));
  } finally { URL.revokeObjectURL(url); }
}
const svgBlob = (s) => new Blob([s], { type: 'image/svg+xml' });
async function saving(note, job, name) {
  note.textContent = t('busy');
  await new Promise((r) => setTimeout(r, 30));
  try { await hand(await job(), name); note.textContent = t('saved'); } catch { note.textContent = t('saveFail'); }
}
$('save').onclick = () => {
  const note = make('p', { role: 'status' });
  const who = data.login;
  const site = host.invent ? '' : location.host + location.pathname.replace(/index\.html$/, '');
  const b = (label, cls, job, name) => make('button', { type: 'button', class: cls, textContent: t(label), onclick: () => saving(note, job, name) });
  const mid = middle();
  sheet(make('h2', { textContent: t('saveTitle') }), make('p', { textContent: t('saveNote') }), make('div', { class: 'row' },
    b('poster', 'main', () => { const p = poster(data, { theme, note: /^[\x20-\x7e]+$/.test(site) ? site : '' }); return png(p.svg, p.W, p.H, p.H * 1.6); }, `shanghetu-${who}-poster.png`),
    b('here', '', () => {
      const p = paint(data, { theme, motion: 'none' });
      const w = Math.min(p.W, Math.max(900, view.clientWidth / k()));
      const x = Math.max(0, Math.min(p.W - w, mid - w / 2));
      return png(p.svg({ viewBox: `${Math.round(x)} ${p.Y0} ${Math.round(w)} ${p.H}` }), Math.round(w), p.H, p.H * 2.4);
    }, `shanghetu-${who}-view.png`),
    b('scroll', '', () => { const p = paint(data, { theme, motion: 'none' }); return png(p.svg(), p.W, p.H, p.H * 2); }, `shanghetu-${who}.png`),
    b('svg', '', async () => svgBlob(paint(data, { theme }).svg()), `shanghetu-${who}.svg`)), note);
};

// ---- into a profile README
const owner = () => host.owner || (/^([\w-]+)\.github\.io$/i.exec(location.hostname) || [])[1] || ''; // unknown until the page is hosted
export function workflow(o) {
  return `name: shanghetu
on:
  schedule: [{ cron: "17 20 * * *" }]
  workflow_dispatch:
  push: { branches: [main] }
permissions: { contents: write }
jobs:
  paint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: ${o}/git-shanghetu@main
        with: { out: shanghetu }
      - run: |
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add shanghetu
          git diff --cached --quiet || (git commit -m "paint the river" && git push)
`;
}
export function snippet(o, dir = '') {
  const picture = `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="${dir}shanghetu-night.svg">
  <img alt="Git 上河图" src="${dir}shanghetu.svg" width="100%">
</picture>
`;
  return o ? `<a href="https://${o}.github.io/git-shanghetu/">\n${picture}</a>\n` : picture;
}
function codeBox(str) {
  const btn = make('button', { type: 'button', class: 'copy', textContent: t('copy') });
  btn.onclick = async () => { try { await navigator.clipboard.writeText(str); btn.textContent = t('copied'); } catch { btn.textContent = t('copyFail'); } };
  return make('div', {}, make('pre', { textContent: str }), btn);
}
$('home').onclick = () => {
  const note = make('p', { role: 'status' });
  const small = { ...data, repos: data.repos.slice().sort((a, b) => b.stars - a.stars || (a.pushed < b.pushed ? 1 : -1)).slice(0, 14) };
  const dl = (label, th, name) => make('button', { type: 'button', class: 'main', textContent: t(label), onclick: () => saving(note, async () => svgBlob(banner(small, { theme: th })), name) });
  sheet(make('h2', { textContent: t('homeTitle') }),
    make('h3', { textContent: t('homeA') }), make('p', { textContent: t('homeA1', { u: data.login }) }), make('div', { class: 'row' }, dl('dlDay', 'day', 'shanghetu.svg'), dl('dlNight', 'night', 'shanghetu-night.svg')), note, codeBox(snippet(owner())),
    ...(owner() ? [make('h3', { textContent: t('homeB') }), make('p', { textContent: t('homeB1') }), codeBox(workflow(owner())), make('p', { textContent: t('homeB2') }), codeBox(snippet(owner(), 'shanghetu/'))] : []));
};

// ---- open the doors
dress();
showSample('zhang-zeduan', { first: true });
if (art.bridge) view.scrollLeft = (art.bridge.bx + 240) * k() - view.clientWidth / 2;
cull();
const want = query.get('u');
if (want) { $('login').value = want; ask(want); }
