// Composition. The scroll is read the old way, from right to left:
// fields, river, rainbow bridge, city gate, streets. Older repos live upstream.
import { Rand, noise1, n, line, curve, brush, el, lerp, hash } from './pen.js';
import { house, awning, rail, forms } from './house.js';
import { formOf } from './trades.js';
import { figures, crowd } from './figures.js';
import { willow, bare, leafy, pine, blossom, hill, waves, reeds } from './nature.js';
import { ship, skiff, bridge, abutment, gate, festoon } from './craft.js';
import { props, lantern } from './props.js';
import { text, column, measure, glyphDefs, resetGlyphs } from './text.js';
import { palettes } from './palette.js';
import { colophon } from './words.js';
import { animator, motionCss, liteCss } from './motion.js';

/** The world is painted 800 deep; the silk shows it from Y0 down. */
export const H = 800;
export const Y0 = 118;
const P = (x, y) => `${n(x)} ${n(y)}`;
const at = (x, y, inner, extra = '') => `<g transform="translate(${P(x, y)})"${extra}>${inner}</g>`;

/** 0 hut, 1 stall, 2 shop with awning, 3 two storeys, 4 three storeys and a festooned gate. */
export function tierOf(repo, rank, count) {
  const s = repo.stars;
  let t = s >= 1000 ? 4 : s >= 100 ? 3 : s >= 10 ? 2 : s >= 1 ? 1 : 0;
  // Everyone gets a landmark: the best-known shop on the street is always worth a visit.
  if (rank === 0) t = Math.max(t, count > 5 ? 4 : 3);
  else if (rank <= Math.max(1, count * 0.15)) t = Math.max(t, 3);
  else if (rank <= count * 0.45) t = Math.max(t, 2);
  else if (rank <= count * 0.75) t = Math.max(t, 1);
  return t;
}

const SIZE = [
  { w: 92, bays: 2, H: 56, floors: 1, depth: 56, roof: 'thatch', type: 'plaster' },
  { w: 124, bays: 2, H: 66, floors: 1, depth: 66, roof: 'gable', type: 'open' },
  { w: 158, bays: 3, H: 68, floors: 1, depth: 74, roof: 'gable', type: 'open' },
  { w: 184, bays: 3, H: 70, floors: 2, depth: 80, roof: 'hip', type: 'open', rich: true },
  { w: 232, bays: 4, H: 72, floors: 3, depth: 92, roof: 'hip', type: 'open', rich: true },
];

/** Split a long repo name over two lines at the kindest place. */
export function fitName(name, maxW, size) {
  let s = String(name);
  if (s.length > 44) s = s.slice(0, 43) + '…';
  if (measure(s, size) <= maxW) return { lines: [s], size };
  const cuts = [];
  for (let i = 1; i < s.length - 1; i++) if (/[-_.]/.test(s[i])) cuts.push(i + 1);
  if (cuts.length && s.length > 12) {
    cuts.sort((a, b) => Math.abs(a - s.length / 2) - Math.abs(b - s.length / 2));
    const lines = [s.slice(0, cuts[0]), s.slice(cuts[0])];
    const w = Math.max(...lines.map((l) => measure(l, size)));
    return { lines, size: Math.max(8.5, Math.min(size - 1, ((size - 1) * maxW) / measure(lines[0].length > lines[1].length ? lines[0] : lines[1], size - 1), (size * maxW) / w)) };
  }
  return { lines: [s], size: Math.max(8, (size * maxW) / measure(s, size)) };
}

export function paint(data, opt = {}) {
  const { theme = 'day', motion = 'css', time = 0, mount = true, cull = false, only = null } = opt;
  const pal = palettes[theme];
  const seed = hash(String(data.login).toLowerCase());
  const R = new Rand(seed);
  resetGlyphs();
  const anim = animator({ mode: motion, time });
  const robe = (r) => 'r' + r.i(0, 9);
  const fig = (r) => (id, x, y, extra = '') => `<use href="#f-${id}" class="${robe(r)}" transform="translate(${P(x, y)})${extra}"/>`;
  // A piece of the picture and the stretch it covers, so a viewer can skip what is out of sight.
  // `only` = [from, to] leaves the rest out altogether, for rendering a single view.
  const chunk = (x, half, svg) => (only && (x + half < only[0] || x - half > only[1]) ? '' : cull && svg ? `<g data-c="${Math.round(x)},${Math.round(half)}">${svg}</g>` : svg);
  // Trees and far roofs come from a small stock, turned and scaled, to keep the file light.
  const stock = new Map();
  const PR = new Rand(seed + 77);
  const make = {
    willow: () => willow(PR, 130), leafy: () => leafy(PR, 130), pine: () => pine(PR, 140), bare: () => bare(PR, 130), blossom: () => blossom(PR, 120),
    farhouse: () => house(PR, { w: PR.f(90, 126), H: 50, floors: 1, depth: 52, roof: 'gable', type: 'plaster', bays: 2 }).svg,
    farhut: () => house(PR, { w: PR.f(84, 110), H: 48, floors: 1, depth: 50, roof: 'thatch', type: 'plaster', bays: 2 }).svg,
    farloft: () => house(PR, { w: PR.f(100, 130), H: 50, floors: 2, depth: 52, roof: 'gable', type: 'plaster', bays: 2, upH: 40 }).svg,
    nearhouse: () => house(PR, { w: PR.f(130, 176), H: 60, floors: 1, depth: 74, roof: 'gable', type: 'plaster', bays: 3 }).svg,
  };
  const variants = { willow: 5, leafy: 3, pine: 2, bare: 3, blossom: 2, farhouse: 3, farhut: 2, farloft: 2, nearhouse: 3 };
  const size0 = { willow: 130, leafy: 130, pine: 140, bare: 130, blossom: 120 };
  const from = (r, kind, x, y, h = 0, extra = '') => {
    const id = kind + r.i(1, variants[kind]);
    if (!stock.has(id)) stock.set(id, make[kind]());
    const k = h ? Math.round((h / size0[kind]) * 100) / 100 : 1;
    const m = h && r.chance(0.5) ? -k : k;
    return `<use href="#t-${id}" transform="translate(${P(x, y)})${k === 1 && m === 1 ? '' : ` scale(${m} ${k})`}"${extra}/>`;
  };

  // ---- 1. decide what stands along the street, right to left
  const repos = data.repos.slice().sort((a, b) => (a.created < b.created ? -1 : 1));
  const count = repos.length;
  const byFame = repos.slice().sort((a, b) => b.stars - a.stars || b.forks - a.forks || (a.pushed < b.pushed ? 1 : -1));
  byFame.forEach((q, i) => { q.tier = tierOf(q, i, count); });
  const items = [];
  const shopR = (q) => R.fork('shop' + q.name);
  // Each lot is as wide as what will stand on it: sign, front, receding side.
  const lotOf = (q, i) => {
    const r = shopR(q);
    const z = { ...SIZE[q.tier], w: SIZE[q.tier].w + r.f(-4, 10) };
    let kind = q.trade.prop === 'home' || (q.archived && q.trade.prop !== 'elephant') ? 'lou' : formOf(q.trade);
    if (q.tier === 0 && (q.trade.prop === 'home' || r.chance(0.5))) kind = 'lou';
    else if (q.tier === 0) z.w += 16;
    if (kind === 'twin') z.w *= 1.24;
    if (kind === 'forge') z.w *= 1.12;
    if (q.tier === 0 && kind === 'lou' && q.trade.prop !== 'home') { z.type = 'open'; z.w = Math.max(z.w, 100); }
    if (kind !== 'lou' && q.trade.prop !== 'home') z.type = 'open';
    if (q.trade.prop === 'home') z.type = 'plaster';
    if (q.tier === 1 && kind === 'lou' && r.chance(0.25)) z.roof = 'thatch';
    if (q.archived) z.type = 'plank';
    const hs = forms[kind](r.fork('body'), z);
    const flip = !['elephant', 'crates'].includes(q.trade.prop) && r.chance(0.42);
    const sign = 44;
    const left = flip ? Math.max(sign, hs.dx + 6) : sign;
    return { kind: 'shop', q, i, r, z, hs, form: kind, flip, left, w: left + z.w + (flip ? 14 : hs.dx), gap: r.f(8, 30) + (q.tier > 2 ? 8 : 0) };
  };
  const lots = repos.map(lotOf);
  const minLots = 6;
  while (lots.length < minLots) lots.splice(R.i(0, lots.length), 0, { kind: 'cottage', w: 92, gap: R.f(40, 70) });
  const cutA = Math.max(2, Math.round(lots.length * 0.46));
  const cutB = Math.max(cutA + 1, Math.round(lots.length * 0.68));
  items.push({ kind: 'fields', w: 520, gap: 0 });
  lots.forEach((l, i) => {
    if (i === cutA) items.push({ kind: 'bridge', w: 640, gap: 40 });
    if (i === cutB) items.push({ kind: 'gate', w: 330, gap: 60 });
    items.push(l);
    if (R.chance(0.2) && l.kind === 'shop') items.push({ kind: 'grove', w: R.f(40, 80), gap: 10 });
  });
  const headW = mount ? 330 : 60;
  const tailW = mount ? 430 : 120;
  const W = Math.round(items.reduce((s, i) => s + i.w + i.gap, 0) + headW + tailW + 60);
  let cx = W - headW;
  items.forEach((i) => { cx -= i.w + i.gap; i.x = cx + i.gap * 0.5; });
  const br = items.find((i) => i.kind === 'bridge');
  const gt = items.find((i) => i.kind === 'gate');

  // ---- 2. terrain
  const n1 = noise1(seed + 1);
  const n2 = noise1(seed + 2);
  const B = (x) => 508 + 34 * n1(x / 420) - 10;
  const cityX = gt.x + gt.w + 120;
  const water = (x) => {
    // bank line; slips out of view once we are inside the walls
    const t = Math.min(1, Math.max(0, (cityX - x) / 420));
    const e = t * t * (3 - 2 * t);
    const f = Math.min(1, Math.max(0, (x - (W - headW - 420)) / 420));
    let pier = 0;
    if (br) {
      // the road runs out to both feet of the bridge
      const a = br.x + 70;
      const b = a + 480;
      const near = x < a + 240 ? Math.max(0, 1 - Math.max(0, a - 20 - x) / 190) : Math.max(0, 1 - Math.max(0, x - b - 20) / 190);
      pier = near * near * (3 - 2 * near) * 74;
    }
    return B(x) + 118 + 26 * n2(x / 260) + e * 240 + f * f * 60 + pier;
  };
  const back = [];
  const main = [];
  const push = (y, svg, x, half = 200) => main.push({ y, svg: chunk(x, half, svg) });
  const shops = [];
  const spots = [];

  // ---- 3. distance: hills, the far quarter of the city, mist
  let far = '';
  for (let x = -100; x < W; x += R.f(300, 620)) {
    const hw = R.f(360, 760);
    far += chunk(x + hw / 2, hw / 2, at(x, 330 + R.f(-10, 30), hill(R, hw, R.f(70, 150))));
  }
  const fr = R.fork('far');
  for (let x = W - headW - 380; x > 40; x -= fr.f(96, 190)) {
    if (br && x > br.x - 60 && x < br.x + br.w - 40) continue;
    const y = B(x) - fr.f(96, 124);
    const pick = fr.next();
    const city = x < cityX;
    const kind = pick < (city ? 0.8 : 0.5) ? (fr.chance(city ? 0.12 : 0.4) ? 'farhut' : city && fr.chance(0.35) ? 'farloft' : 'farhouse') : fr.pick(['leafy', 'bare', 'pine', 'willow']);
    back.push(chunk(x + 60, 150, size0[kind] ? from(fr, kind, x + 40, y, fr.f(90, 150)) : from(fr, kind, x, y)));
  }

  // ---- 4. city wall behind the inner streets
  let wall = '';
  {
    const x0 = gt.x + 40;
    const y = (x) => B(x) - 66;
    const top = [];
    for (let x = x0; x > -20; x -= 60) top.push([x, y(x) - 74]);
    top.push([-30, y(0) - 74]);
    const bottom = top.map((p) => [p[0], p[1] + 90]).reverse();
    wall += el('br', `${curve(top)}${curve(bottom).replace('M', 'L')}Z`);
    let bt = '';
    let mer = '';
    for (let q = 1; q < 8; q++) bt += curve(top.map((p) => [p[0], p[1] + q * 10]));
    for (let x = x0 - 10; x > -20; x -= 22) mer += `M${P(x, y(x) - 73)}v-11h-12v11Z`;
    wall += el('i1', bt + curve(top)) + el('br', mer) + el('i1', mer);
  }

  // ---- 5. the street
  const ctx = (r, q, z, k, hs) => ({ w: hs.openW || z.w, H: z.H, k, top: hs.top, deck: hs.deck, chimney: hs.chimney, use: fig(r), anim: (t, s, o) => anim(t, s, { ...o, r }) });

  items.forEach((it) => {
    const base = B(it.x + it.w / 2);
    if (it.kind === 'shop') {
      const { q, r, z, hs, flip } = it;
      const closed = q.archived;
      const y = base + r.f(-9, 13);
      const X = it.x + it.left;
      let s = hs.svg;
      const c = ctx(r, q, z, hash(q.name) % 7, hs);
      // awning
      if (q.tier === 2 && !closed && !['dye', 'lanterns', 'tower', 'elephant', 'stage'].includes(q.trade.prop) && it.form !== 'twin') s += awning(r, r.f(-4, 8), z.w * r.f(0.52, 0.66), -z.H + 13, 24, 15, r.pick(['mt', 'mt', 'cb', 'cy']));
      if (!closed && (z.type === 'open' || q.trade.prop === 'home')) s += props[q.trade.prop](r, c);
      if (q.tier === 4 && it.form === 'lou') s += at(z.w * 0.07, 9, festoon(r, z.w * 0.86, 150));
      else if (q.tier === 4) s += at(z.w * 0.2, 9, festoon(r, z.w * 0.6, 112));
      if (q.tier >= 3 && !closed) {
        s += anim('sway', lantern(-2, -z.H + 26, 1), { a: 4, r }) + anim('sway', lantern(z.w + 2, -z.H + 26, 1), { a: 4, r });
      } else if (!closed && q.trade.prop !== 'lanterns' && r.chance(0.6)) s += anim('sway', lantern(z.w - 6, -z.H + 25, 0.8), { a: 4, r });
      if (flip) s = `<g transform="translate(${n(z.w)} 0) scale(-1 1)">${s}</g>`;
      // name board over the eave
      const f = fitName(q.name, Math.max(z.w + 8, 118), q.tier > 2 ? 17 : 14.5);
      const nw = Math.max(...f.lines.map((l) => measure(l, f.size))) + 14;
      const nh = f.lines.length * f.size * 1.06 + 7;
      const ny = q.tier >= 3 ? -hs.H - 6 : -hs.H - 1;
      const nx = z.w / 2 - nw / 2 + (q.tier === 4 ? 0 : 0);
      let nb = el('pl', `M${P(nx, ny + 9)}h${n(nw)}v${n(-nh)}h${n(-nw)}Z`) + el('i3', `M${P(nx, ny + 9)}h${n(nw)}v${n(-nh)}h${n(-nw)}Z`) + el('i0', `M${P(nx + 2.4, ny + 6.6)}h${n(nw - 4.8)}v${n(-nh + 4.8)}h${n(-nw + 4.8)}Z`);
      f.lines.forEach((l, i) => { nb += text(l, z.w / 2, ny + 9 - nh + 3.5 + f.size * (0.82 + i * 1.04), f.size, { anchor: 'middle' }); });
      s += nb;
      // trade sign
      s += tradeSign(r, q, { ...z, H: Math.min(hs.H, 80) }, closed, anim);
      if (closed) s += at(z.w / 2, -20, `<g transform="rotate(-6)">${el('pl', 'M-19-10h38v18h-38Z') + el('i2', 'M-19-10h38v18h-38Z') + text('歇業', 0, 5, 15, { anchor: 'middle', cls: 'sl' })}</g>`);
      const g = `<g class="shop" data-i="${it.i}">${at(X, y, s)}</g>`;
      push(y, g, it.x + it.w / 2, it.w / 2 + 40);
      shops.push({ i: it.i, x: it.x, y, w: it.w, top: y + hs.top, tier: q.tier, fx: X, fw: z.w });
      if (!closed) push(y + 23, `<ellipse class="hl" cx="${n(X + z.w / 2)}" cy="${n(y + 18)}" rx="${n(z.w * 0.8)}" ry="46"/>`, X + z.w / 2, z.w);
      // customers: stars bring people
      const m = closed ? 0 : Math.min(9, 1 + Math.round(Math.log2(q.stars + 1) * 0.8));
      for (let k = 0; k < m; k++) {
        const px = X + r.f(-20, z.w + 30);
        const py = y + r.f(24, 60);
        push(py, fig(r)(r.pick(crowd), px, py), px, 50);
      }
    } else if (it.kind === 'cottage') {
      const h = house(R, { w: it.w, H: 54, floors: 1, depth: 56, roof: 'thatch', type: 'plaster', bays: 2 });
      push(base, at(it.x, base, h.svg + props.home(R, { w: it.w, use: fig(R) })), it.x + 50, 120);
    } else if (it.kind === 'grove') {
      const m = R.i(1, 2);
      for (let k = 0; k < m; k++) {
        const y = base - R.f(16, 34);
        const x = it.x + R.f(0.2, 0.7) * it.w;
        push(y, from(R, R.pick(['willow', 'leafy', 'pine', 'blossom', 'bare']), x, y, R.f(110, 165)), x, 110);
      }
    } else if (it.kind === 'fields') fields(it, base);
    else if (it.kind === 'gate') {
      const y = base + 6;
      const gg = gate(R, { w: 262, h: 122 });
      const name = '通津門';
      const pl = el('pd', `M${P(131 - 30, -114)}h60v24h-60Z`) + el('i2', `M${P(131 - 30, -114)}h60v24h-60Z`) + text(name, 131, -95.5, 18, { anchor: 'middle', cls: 'tg' });
      push(y, at(it.x + 20, y, gg.svg + pl), it.x + 160, 230);
      // the caravan coming through
      push(y + 6, fig(R)('camel', it.x + 20 + 128, y + 8) + fig(R)('point', it.x + 20 + 62, y + 14), it.x + 130, 120);
      push(y + 40, fig(R)('camel', it.x + 70, y + 40) + fig(R)('camel', it.x - 24, y + 46), it.x + 20, 120);
      push(y + 62, fig(R)('oxcart', it.x + 250, y + 62), it.x + 250, 90);
      // 404
      push(y + 2, at(it.x + 38, y - 12, `<g data-spot="404">` + el('cw', 'M0 0h26v-34h-26Z') + el('i2', 'M0 0h26v-34h-26Z') + text('404', 13, -21, 11, { anchor: 'middle', cls: 'sl' }) + el('i1', 'M5-16h16M5-12h16M5-8h10') + '</g>'), it.x + 50, 40);
      push(y + 8, fig(R)('back', it.x + 44, y + 16) + fig(R)('scholar', it.x + 72, y + 18), it.x + 58, 60);
      spots.push({ id: '404', x: it.x + 50, y: y - 30 });
    }
  });

  function fields(it, base) {
    const r = R.fork('fields');
    let f = '';
    for (let k = 0; k < 9; k++) {
      const x = it.x + r.f(-40, it.w - 60);
      const y = base + r.f(-60, 90);
      let rows = '';
      for (let j = 0; j < 6; j++) rows += line(r, x + j * 9, y + j * 6, x + 90 + j * 9, y - 8 + j * 6, 1.6);
      f += el('tl', rows);
    }
    push(base - 80, f, it.x + it.w / 2, it.w * 0.7);
    const hut = house(r, { w: 88, H: 50, floors: 1, depth: 50, roof: 'thatch', type: 'plaster', bays: 2 });
    push(base - 26, at(it.x + it.w * 0.62, base - 26, hut.svg), it.x + it.w * 0.62 + 50, 120);
    [[0.5, -40, 150], [0.9, -30, 170], [0.24, 6, 130], [0.99, 30, 140]].forEach(([t, dy, h], i) => push(base + dy, from(r, ['bare', 'pine', 'leafy', 'bare'][i], it.x + it.w * t, base + dy, h), it.x + it.w * t, 120));
    // the charcoal train that opens the old painting
    for (let i = 0; i < 4; i++) push(base + 44 + i, anim('walk', `<g data-spot="cron">${fig(r)(i === 0 ? 'farmer' : 'donkey', it.x + 90 + i * 62, base + 46 + r.n(3))}</g>`, { d: -70, dur: 60, delay: 0 }), it.x + 60 + i * 62, 130);
    spots.push({ id: 'cron', x: it.x + 170, y: base + 20 });
  }

  // ---- 6. the bridge
  if (br) {
    const r = R.fork('bridge');
    const by = B(br.x + 300) + 62;
    const bx = br.x + 70;
    const Wd = 480;
    const b = bridge(r, { W: Wd, rise: 132, D: 70 });
    let s = b.back;
    // followers cross the bridge
    const m = Math.round(Math.min(44, 14 + 4 * Math.log2(data.followers + 1)));
    const walkers = [];
    for (let i = 0; i < m; i++) walkers.push([r.f(0.04, 0.96), r.f(0.1, 0.9)]);
    const on = (t, v) => [Wd * t + b.dx * v, b.Y(Wd * t) - b.dy * v];
    const crowdOn = walkers.filter(([t]) => t < 0.4 || t > 0.62).sort((p, q) => q[1] - p[1]).map(([t, v]) => {
      const p = on(t, v);
      return { v, svg: fig(r)(r.pick(['scholar', 'worker', 'farmer', 'lady', 'back', 'porter', 'point', 'child', 'firewood', 'umbrella', 'fan']), p[0], p[1]) };
    });
    // stalls along the far rail
    [0.14, 0.27, 0.74, 0.87].forEach((t) => {
      const p = on(t, 0.86);
      crowdOn.push({ v: 0.95, svg: at(p[0], p[1], el('i3', 'M0 0V-46') + el('mt', 'M-24-38Q0-58 24-38Q0-33-24-38Z') + el('i2', 'M-24-38Q0-58 24-38Q0-33-24-38Z') + el('i1', 'M0-48L-14-37M0-48L0-35M0-48L14-37') + el('wd', 'M-14-2h28v-9h-28Z') + el('i2', 'M-14-2h28v-9h-28Z') + el(r.pick(['cr', 'cg', 'cy']), 'M-12-11q5-7 10 0ZM0-11q5-7 10 0Z')) });
    });
    // merge conflict: the sedan and the horse meet at the crown and neither gives way
    const mc = [on(0.45, 0.5), on(0.585, 0.44)];
    crowdOn.push({ v: 0.5, svg: `<g data-spot="conflict"><g transform="translate(${P(mc[0][0] + 2, mc[0][1])}) scale(-1 1)"><use href="#f-horse" class="r3"/></g>` + fig(r)('sedan', mc[1][0] + 6, mc[1][1]) + anim('hammer', fig(r)('point', (mc[0][0] + mc[1][0]) / 2 + 12, mc[1][1] - 1), { r }) + '</g>' });
    crowdOn.sort((p, q) => q.v - p.v).forEach((c) => { s += c.svg; });
    // idlers leaning over the near rail
    let lean = '';
    for (let i = 0; i < 15; i++) {
      const t = 0.17 + (i * 0.66) / 15 + r.n(0.012);
      const p = on(t, 0.02);
      lean += fig(r)(r.pick(['lean', 'lean2', 'lean2']), p[0], p[1] - 2);
    }
    s += lean + b.front;
    push(by, at(bx, by, s), bx + Wd / 2, Wd / 2 + 90);
    push(by - 1, abutment(r, bx - 34, by - 3, 52, 150, 1) + abutment(r, bx + Wd - 20, by - 3, 52, 150, 1), bx + Wd / 2, Wd / 2 + 60);
    spots.push({ id: 'conflict', x: bx + mc[0][0] + 30, y: by + mc[0][1] - 20 });
    spots.push({ id: 'friday', x: bx + 260, y: by + 100 });
    br.by = by;
    br.bx = bx;
    br.Wd = Wd;
    // banners at the bridge foot
    [[bx - 58, -1], [bx + Wd + 64, 1]].forEach(([x, sd]) => push(by + 4, at(x, by + 4, el('ip', 'M0 0V-168') + el('ip', `M0-160h${sd * 6}`) + el('k', 'M0-174a4 4 0 1 0 .1 0Z') + anim('sway', el('cr', 'M-9-158h18v78l-9-7l-9 7Z') + el('i2', 'M-9-158h18v78l-9-7l-9 7Z') + column('通津', 0, -152, 15, { cls: 'tg' }).svg, { a: 2, r })), x, 40));
  }

  // ---- 7. river
  const bank = [];
  for (let x = W + 20; x >= -20; x -= 30) bank.push([x, water(x)]);
  let river = '';
  const wetX0 = Math.max(-20, cityX - 330);
  let channel = '';
  let wv = '';
  let shore = '';
  let gap = () => false;
  if (br) {
    // the river comes down out of the mist and passes under the bridge
    const { bx, by, Wd } = br;
    const r = R.fork('channel');
    const top = by - 250;
    const rise = 132;
    const bend = [];
    for (let i = 0; i <= 18; i++) {
      const y = lerp(top, by + 170, (i / 18) ** 1.15);
      const u = Math.min(1, (y - top) / (by - rise - top));
      const narrow = lerp(46, 128, u ** 1.4);
      // below the crown the water fills the arch and never shows beside it
      const s1 = Math.min(1, Math.max(0, (by - y) / rise)) ** (1 / 0.92);
      const half = y > by - 6 ? Wd / 2 + 6 : Wd * (0.5 - Math.asin(s1) / Math.PI) - 4;
      const mid = lerp(bx + Wd / 2 + 26 + 44 * Math.sin((1 - u) * 3), bx + Wd / 2 + 8, u);
      const hw = Math.max(narrow / 2, half);
      bend.push([y > by - rise ? bx + Wd / 2 - hw : mid - hw, y > by - rise ? bx + Wd / 2 + hw : mid + hw, y]);
    }
    const L = bend.map((p) => [p[0], p[2]]);
    const Rr = bend.map((p) => [p[1], p[2]]);
    channel = `${curve(L)}${curve(Rr.slice().reverse()).replace('M', 'L')}Z`;
    gap = (x) => x > bx + 4 && x < bx + Wd - 4;
    const sh = (pts) => el('k', brush(r, pts.filter((q) => q[1] < by - rise + 16), 2.2, { from: 0.3, to: 1, rough: 0.7 }));
    shore += sh(L) + sh(Rr);
    let gr = '';
    [L, Rr].forEach((pts, k) => pts.filter((q) => q[1] < by - rise).forEach((p, i) => {
      for (let j = 0; j < 3; j++) gr += `M${P(p[0] + (k ? 2 : -2) + r.n(3), p[1] + j * 7)}q${n((k ? 1 : -1) * r.f(2, 5))} ${n(-r.f(3, 6))} ${n((k ? 1 : -1) * r.f(3, 9))} ${n(-r.f(1, 6) - i * 0.3)}`;
    }));
    shore += el('i1', gr);
    [[L, 1, -14, 62], [Rr, 1, 16, 70], [Rr, 4, 40, 84], [L, 4, -44, 88]].forEach(([pts, i, dx, h]) => { shore += from(r, 'willow', pts[i][0] + dx, pts[i][1], h, ' opacity=".72"'); });
    shore += at(bend[3][0] + 18, bend[3][2] + 2, `<g transform="scale(.42)">${skiff(r, { robes: ['r1'] })}</g>`, ' opacity=".8"');
    for (let y = top + 40; y < by + 160; y += 11) {
      const t = (y - top) / (by + 170 - top);
      const k = Math.max(0, bend.findIndex((q) => q[2] > y) - 1);
      let x = bend[k][0] + 14 + r.f(0, 30);
      while (x < bend[k][1] - 34) {
        const q = r.f(12, 40) * (0.35 + t);
        wv += `M${P(x, y + r.n(3))}q${n(q / 4)}-2 ${n(q / 2)} 0t${n(q / 2)} 0`;
        x += q + r.f(16, 70);
      }
    }
  }
  const wet = `${curve(bank)}L-20 ${H + 40}L${W + 20} ${H + 40}Z`;
  river += el('wt', wet + channel);
  let swell = '';
  for (let x = wetX0; x < W; x += 520) {
    const [wa, wb] = waves(R, x, Math.min(W, x + 520), 640, H + 10, 0.9);
    swell += chunk(x + 260, 290, anim('ripple', el('wv', wa), { a: 7 }) + anim('ripple', el('wv', wb), { a: -7 }));
  }
  const clipBank = `<clipPath id="wet"><path d="${wet}"/></clipPath>`;
  river += `<g clip-path="url(#wet)">${swell}</g>` + (br ? chunk(br.bx + br.Wd / 2, br.Wd / 2 + 60, anim('ripple', el('wv', wv), { a: 4 }) + shore) : '');
  // bank: a rough edge with stones and grass
  const runs = [[], []];
  bank.forEach((p) => { if (p[1] < H + 20 && !gap(p[0])) runs[br && p[0] < br.bx ? 1 : 0].push(p); });
  let bankInk = '';
  let grit = '';
  let rocks = '';
  runs.filter((e) => e.length > 3).forEach((edge) => {
    bankInk += el('k', brush(R, edge, 2.8, { from: 0.8, to: 0.5, rough: 0.9 }));
    edge.forEach((p) => {
      for (let k = 0; k < 4; k++) {
        const x = p[0] + R.f(-15, 15);
        const y = water(x);
        grit += R.chance(0.6) ? `M${P(x, y)}q${n(R.n(4))} ${n(R.f(3, 7))} ${n(R.n(7))} ${n(R.f(6, 17))}` : `M${P(x, y - 1)}q${n(R.n(2))} ${n(-R.f(2, 5))} ${n(R.n(6))} ${n(-R.f(4, 10))}`;
      }
      if (R.chance(0.28)) {
        const x = p[0] + R.f(-12, 12);
        const y = water(x) + R.f(4, 14);
        const w = R.f(8, 24);
        const d = `M${P(x - w / 2, y)}q${n(w * 0.1)} ${n(-w * 0.5)} ${n(w * 0.45)} ${n(-w * 0.48)}q${n(w * 0.45)} ${n(w * 0.05)} ${n(w * 0.55)} ${n(w * 0.48)}Z`;
        rocks += el('st', d) + el('i2', d) + el('i1', `M${P(x - w * 0.1, y - w * 0.42)}q${n(w * 0.1)} ${n(w * 0.2)} ${n(-w * 0.05)} ${n(w * 0.36)}`);
      }
    });
  });
  bankInk += el('i1', grit) + rocks;

  // ---- 8. things on the bank and on the water
  const wr = R.fork('water');
  const clear = (x, m) => !shops.some((q) => x > q.fx - m && x < q.fx + q.fw + m);
  for (let x = W - headW - 60; x > cityX - 40; x -= wr.f(60, 120)) {
    if (br && x > br.x - 10 && x < br.x + br.w + 10) continue;
    if (!clear(x, 8)) continue;
    const y = water(x) - 4;
    if (y > H - 20) continue;
    const roll = wr.next();
    push(y + 2, roll < 0.86 ? from(wr, roll < 0.76 ? 'willow' : 'bare', x, y, wr.f(100, 134)) : at(x, y, reeds(wr, 60)), x, 110);
    x -= 70;
  }
  const boats = [];
  const forkCount = data.forked || 0;
  let budget = Math.min(9, 2 + forkCount);
  const slots = [];
  for (let x = W - headW - 520; x > cityX + 60; x -= wr.f(330, 470)) {
    if (br && x > br.x - 330 && x < br.x + br.w - 60) continue;
    slots.push(x);
  }
  slots.forEach((x) => {
    const big = budget-- > 0;
    const y = Math.min(H - 34, water(x + 150) + wr.f(58, 84));
    if (big) boats.push({ y, x: x + 150, svg: at(x, y, anim('bob', ship(wr, { L: wr.f(262, 312), cargo: wr.chance(0.5), mast: wr.chance(0.7), robes: ['r0', 'r1', 'r2', 'r3', 'r5', 'r7'] }), { r: wr })) });
    else {
      const fisher = wr.chance(0.4);
      if (fisher) spots.push({ id: 'duck', x: x + 150, y: y - 14 });
      boats.push({ y, x: x + 120, svg: `<g${fisher ? ' data-spot="duck"' : ''}>${at(x + 60, y, anim('bob', skiff(wr, { robes: ['r1', 'r2', 'r4', 'r8'], fisher }), { r: wr }))}</g>` });
    }
    const y2 = Math.min(H - 14, y + wr.f(26, 40));
    if (wr.chance(0.6)) boats.push({ y: y2, x: x - 80, half: 380, svg: at(x - wr.f(60, 120), y2, anim('drift', skiff(wr, { L: 118, robes: ['r1', 'r5', 'r9'] }), { d: -240, dur: 80, r: wr })) });
  });
  if (br) {
    // the ship that did not lower its mast in time: a Friday deploy
    const y = br.by + 150;
    boats.push({ y, x: br.bx + 260, svg: `<g data-spot="friday">${at(br.bx + 118, y, anim('bob', ship(wr, { L: 300, down: true, robes: ['r0', 'r1', 'r2', 'r3', 'r7', 'r8'] }), { r: wr }))}</g>` });
    [[br.bx - 30, 14], [br.bx - 6, 16], [br.bx + br.Wd + 10, 12], [br.bx + br.Wd + 34, 15]].forEach(([x, d], i) => push(br.by + 30 + d, fig(wr)(['point', 'haul', 'point', 'farmer'][i], x, br.by + 30 + d), x, 40));
  }
  boats.sort((a, b) => a.y - b.y);

  // ---- 9. passers-by
  const pr = R.fork('walk');
  const energy = Math.min(1, 0.45 + Math.log10(data.stars + 10) * 0.14);
  const density = 52 / energy;
  const stroll = (x, y0, y1, busy) => {
    const y = lerp(y0, y1, pr.next());
    const roll = pr.next();
    if (roll < busy * 0.16) return push(y, at(x, y, stall(pr, fig(pr))), x, 60);
    const id = roll < busy * 0.3 ? pr.pick(['horse', 'donkey', 'sedan', 'oxcart', 'barrow', 'camel']) : pr.pick(crowd);
    const walker = id !== 'umbrella' && pr.chance(0.55);
    let f = walker ? at(x, y, anim('walk', fig(pr)(id, 0, 0), { d: -pr.f(80, 200), dur: pr.f(38, 80), r: pr })) : fig(pr)(id, x, y);
    if (id === 'barrow') {
      f = `<g data-spot="force">${f}</g>`;
      spots.push({ id: 'force', x, y: y - 20 });
    }
    return push(y, f, x - 60, 170);
  };
  for (let x = W - headW - 420; x > tailW + 30; x -= pr.f(density * 0.5, density * 1.5)) {
    if (br && x > br.x + 30 && x < br.x + br.w - 40) continue;
    stroll(x, B(x) + 34, Math.min(water(x) - 14, B(x) + 108), 0.4);
    if (water(x) > H + 10) {
      stroll(x - 20, B(x) + 118, B(x) + 196, 1);
      if (pr.chance(0.6)) stroll(x + 10, B(x) + 120, B(x) + 200, 0.3);
    }
  }
  // street furniture inside the walls
  for (let x = cityX - 260; x > tailW + 60; x -= pr.f(190, 330)) {
    const y = B(x) + pr.f(150, 206);
    push(y, from(pr, pr.chance(0.5) ? 'leafy' : 'willow', x, y, pr.f(110, 145)), x, 110);
  }

  // ---- 10. foreground roofs, cut by the edge of the silk
  let fore = '';
  const fg = R.fork('fore');
  for (let x = Math.min(cityX - 420, W - 900); x > -80; x -= fg.f(190, 300)) {
    fore += chunk(x + 80, 170, from(fg, 'nearhouse', x, H + fg.f(34, 62)) + (fg.chance(0.6) ? from(fg, 'leafy', x - 40, H + 30, fg.f(120, 160)) : ''));
  }
  for (let x = W - headW - 140; x > cityX + 120; x -= fg.f(420, 760)) {
    if (br && x > br.x - 40 && x < br.x + br.w) continue;
    const mw = fg.f(260, 420);
    const mh = fg.f(26, 44);
    const top = [];
    for (let i = 0; i <= 8; i++) top.push([x - mw / 2 + (mw * i) / 8, H + 6 - mh * Math.sin((i / 8) * Math.PI) ** 0.8 + fg.n(3)]);
    const tree = fg.chance(0.55);
    let nb = el('nb', `${curve(top)}Z`) + el('k', brush(fg, top, 2.4, { from: 0.5, to: 0.4, rough: 0.8 }));
    if (tree) nb += from(fg, fg.chance(0.5) ? 'willow' : 'leafy', x + fg.n(40), H - mh * 0.6, fg.f(100, 140));
    nb += at(x - mw * 0.36, H - mh * 0.5, reeds(fg, mw * 0.3)) + at(x + mw * 0.12, H - mh * 0.6, reeds(fg, mw * 0.26));
    fore += chunk(x, mw / 2 + 30, nb);
  }

  // ---- 11. title, colophon, seals
  let ends = '';
  if (mount) ends = mounting(R, data, W, headW, tailW);

  main.sort((a, b) => a.y - b.y);
  const sky = anim('birds', geese(W * 0.62, 206) + geese(W * 0.2, 180), { d: -520, dur: 120 });
  let stains = '';
  const sr = R.fork('stain');
  for (let x = 0; x < W; x += 260) stains += `<ellipse cx="${n(x + sr.f(0, 260))}" cy="${n(sr.f(0, H))}" rx="${n(sr.f(120, 330))}" ry="${n(sr.f(60, 190))}" fill="url(#stain)"/>`;

  const [nightSky, nightWater] = nightfall(R, { W, headW, tailW, br, cityX, water, shops, anim, stars: data.stars, chunk });
  const body =
    `<rect width="${W}" height="${H}" fill="url(#silk)"/>` +
    `${nightSky}<g opacity=".75">${far}</g>${sky}` +
    `<g opacity=".5">${back.join('')}</g>` +
    `<rect x="0" y="330" width="${W}" height="150" fill="url(#fog)"/>` +
    wall +
    river + bankInk +
    main.map((m) => m.svg).join('') + nightWater +
    boats.map((b) => chunk(b.x, b.half || 220, b.svg)).join('') +
    fore + stains + `<rect width="${W}" height="${H}" fill="url(#weave)"/>` + ends;

  const drawn = body;
  // only the figures that made it into the picture
  const cast = new Set();
  const need = (str) => { for (const m of str.matchAll(/#f-(\w+)/g)) if (!cast.has(m[1])) { cast.add(m[1]); need(figures[m[1]]); } };
  need(drawn);
  const defs = `<defs>${Object.entries(figures).filter(([k]) => cast.has(k)).map(([k, v]) => `<g id="f-${k}">${v}</g>`).join('')}${[...stock].map(([k, v]) => `<g id="t-${k}">${v}</g>`).join('')}` +
    `<linearGradient id="silk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${pal.silk[1]}"/><stop offset=".3" stop-color="${pal.silk[0]}"/><stop offset=".8" stop-color="${pal.silk[0]}"/><stop offset="1" stop-color="${pal.silk[2]}"/></linearGradient>` +
    `<linearGradient id="wtg" gradientUnits="userSpaceOnUse" x1="0" y1="330" x2="0" y2="560"><stop offset="0" stop-color="${pal.water}" stop-opacity="0"/><stop offset="1" stop-color="${pal.water}" stop-opacity=".46"/></linearGradient>` +
    `<linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${pal.hill}" stop-opacity=".62"/><stop offset=".55" stop-color="${pal.hill}" stop-opacity=".34"/><stop offset="1" stop-color="${pal.hill}" stop-opacity="0"/></linearGradient>` +
    `<linearGradient id="fog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${pal.silk[0]}" stop-opacity="0"/><stop offset=".5" stop-color="${pal.silk[0]}" stop-opacity=".92"/><stop offset="1" stop-color="${pal.silk[0]}" stop-opacity="0"/></linearGradient>` +
    `<radialGradient id="stain"><stop offset="0" stop-color="${pal.stain}" stop-opacity=".2"/><stop offset="1" stop-color="${pal.stain}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="halo"><stop offset="0" stop-color="#ffb14a" stop-opacity=".5"/><stop offset=".45" stop-color="#ff9a3c" stop-opacity=".16"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="moon"><stop offset="0" stop-color="#fff1cf" stop-opacity=".5"/><stop offset=".35" stop-color="#e9d9b0" stop-opacity=".16"/><stop offset="1" stop-color="#e9d9b0" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="glow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c96a22" stop-opacity=".55"/><stop offset=".7" stop-color="#ffe7a6" stop-opacity=".35"/><stop offset="1" stop-color="#fff0c4" stop-opacity=".7"/></linearGradient>` +
    `<linearGradient id="quiet"><stop offset="0" stop-color="${pal.silk[0]}"/><stop offset=".72" stop-color="${pal.silk[0]}" stop-opacity=".94"/><stop offset="1" stop-color="${pal.silk[0]}" stop-opacity="0"/></linearGradient>` +
    `<linearGradient id="quiet2"><stop offset="0" stop-color="${pal.silk[0]}" stop-opacity="0"/><stop offset=".6" stop-color="${pal.silk[0]}" stop-opacity=".62"/><stop offset="1" stop-color="${pal.silk[0]}" stop-opacity=".8"/></linearGradient>` +
    `<pattern id="weave" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 1.5h6M0 4.5h6" stroke="${pal.weave}" stroke-width=".5" opacity=".1"/><path d="M1.5 0v6M4.5 0v6" stroke="${pal.weave}" stroke-width=".45" opacity=".09"/></pattern>` +
    clipBank + glyphDefs() + '</defs>';
  const css = `<style>${pal.css}${motion === 'css' ? motionCss : motion === 'lite' ? liteCss : ''}</style>`;
  const svg = (o = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${o.viewBox || `0 ${Y0} ${W} ${H - Y0}`}"${o.attrs || ''}>${css}${defs}${o.wrap ? o.wrap(body) : body}</svg>`;
  return { W, H: H - Y0, Y0, svg, body, css, defs, shops, spots, headW, tailW, bridge: br, gate: gt, pal };
}

/** A pedlar's stall under a big umbrella. */
function stall(r, use) {
  const top = r.pick(['mt', 'mt', 'cb', 'cw']);
  const goods = r.pick(['cr', 'cg', 'cy', 'cw']);
  return use(r.pick(['worker', 'lady', 'farmer']), 22, -4) + el('i3', 'M0 2V-56') + el(top, 'M-32-46Q0-72 32-46Q0-40-32-46Z') + el('i2', 'M-32-46Q0-72 32-46Q0-40-32-46Z') + el('i1', 'M0-59L-20-44.6M0-59L0-43M0-59L20-44.6') +
    el('wd', 'M-24 4h44v-12h-44Z') + el('i2', 'M-24 4h44v-12h-44Z') + el('pl', 'M-26-8h48l4-6h-48Z') + el('i2', 'M-26-8h48l4-6h-48Z') +
    el(goods, 'M-20-11q6-9 12 0ZM-6-11q6-10 12 0ZM8-11q6-8 11 0Z') + el('i1', 'M-20-11q6-9 12 0M-6-11q6-10 12 0M8-11q6-8 11 0') + use(r.pick(['scholar', 'child', 'bow', 'back']), -34, 6);
}

/** Night only: moon, stars, fireworks over the city, lamps on the water. */
function nightfall(R, { W, headW, tailW, br, cityX, water, shops, anim, stars, chunk }) {
  const r = R.fork('night');
  let s = '';
  let pts = '';
  for (let x = tailW; x < W - headW; x += r.f(14, 46)) pts += `M${P(x, r.f(124, 330))}h.1`;
  s += el('star', pts);
  const mx = br ? br.x + br.w * 0.28 : W / 2;
  s += `<circle cx="${n(mx)}" cy="176" r="140" fill="url(#moon)"/><circle class="moon" cx="${n(mx)}" cy="176" r="33"/>` + el('i0', `M${P(mx - 56, 192)}q30-12 58 0t62-3M${P(mx - 32, 202)}q26-9 48 0`);
  const bursts = 4 + Math.min(6, Math.round(Math.log10(stars + 1) * 1.6));
  for (let i = 0; i < bursts; i++) {
    const x = lerp(tailW + 80, Math.max(tailW + 400, cityX + 200), (i + r.f(0.2, 0.8)) / bursts);
    const y = r.f(170, 262);
    const q = r.f(34, 62);
    let d = '';
    let e = '';
    const k = r.i(16, 22);
    for (let j = 0; j < k; j++) {
      const a = (j / k) * Math.PI * 2;
      const L = q * r.f(0.8, 1.1);
      d += `M${P(x + Math.cos(a) * L * 0.25, y + Math.sin(a) * L * 0.25)}Q${P(x + Math.cos(a) * L * 0.8, y + Math.sin(a) * L * 0.75)} ${P(x + Math.cos(a) * L, y + Math.sin(a) * L + L * 0.16)}`;
      e += `M${P(x + Math.cos(a) * L, y + Math.sin(a) * L + L * 0.16)}h.1`;
    }
    s += chunk(x, 120, anim('burst', `<circle cx="${n(x)}" cy="${n(y)}" r="${n(q * 1.7)}" fill="url(#halo)"/>` + el(i % 3 === 1 ? 'fw2' : 'fw', d) + el('fwd', e) + el('i0', `M${P(x, y + 4)}q${n(r.n(6))} ${n(q)} ${n(r.n(4))} ${n(q * 2.2)}`), { r, x, y }));
  }
  let w = '';
  shops.forEach((q) => {
    if (q.x < cityX) return;
    const x = q.x + q.w / 2;
    w += chunk(x, 60, `<ellipse cx="${n(x)}" cy="${n(water(x) + 58)}" rx="${n(26 + q.tier * 7)}" ry="78" fill="url(#halo)" opacity=".75"/>`);
  });
  for (let x = W - headW - 40; x > cityX - 60; x -= r.f(46, 120)) {
    const y = water(x) + r.f(18, 150);
    if (y > H - 6) continue;
    w += chunk(x - 45, 100, anim('drift', at(x, y, `<circle r="26" fill="url(#halo)"/>` + el('lm', 'M-5 0L-4-8H4L5 0Z') + el('i0', 'M-5 0L-4-8H4L5 0ZM0-8V0') + el('fy', 'M-1.6-2.4q1.6-4.6 3.2 0Z') + el('wv', 'M-9 2.4h18M-5 5h10')), { d: -90, dur: 70, r }));
  }
  return [`<g class="night">${s}</g>`, `<g class="night">${w}</g>`];
}

function geese(x, y) {
  let d = '';
  for (let i = 0; i < 7; i++) {
    const a = x + Math.abs(i - 2) * 26 + (i > 2 ? 8 : 0);
    const b = y + (i - 2) * 9;
    d += `M${P(a - 8, b - 3)}q5-1 8 3q3-5 9-4`;
  }
  return el('i2', d);
}

/** The sign that says what trade this is. */
function tradeSign(r, q, z, closed, anim) {
  const s = q.trade.sign;
  const kind = q.tier >= 3 ? 'board' : hash(q.name) % 3 === 0 ? 'board' : 'flag';
  const size = q.tier >= 3 ? 21 : 18;
  const h = s.length * size * 1.08;
  if (kind === 'board') {
    const x = -size * 0.95;
    const w = size + 8;
    const y0 = 14 - h - 20;
    return el('wk', `M${P(x - w / 2 - 3, 18)}h${n(w + 6)}v-5h${n(-w - 6)}Z`) + el('i3', `M${P(x - w / 2 + 2, 14)}V${n(y0 + h)}M${P(x + w / 2 - 2, 14)}V${n(y0 + h)}`) +
      el('pd', `M${P(x - w / 2, y0 - 5)}h${n(w)}v${n(h + 10)}h${n(-w)}Z`) + el('i2', `M${P(x - w / 2, y0 - 5)}h${n(w)}v${n(h + 10)}h${n(-w)}Z`) + el('wk', `M${P(x - w / 2 - 5, y0 - 5)}q${n(w / 2 + 5)}-9 ${n(w + 10)} 0Z`) + el('i1', `M${P(x - w / 2 - 5, y0 - 5)}q${n(w / 2 + 5)}-9 ${n(w + 10)} 0Z`) +
      column(s, x, y0 - 0.5, size, { cls: 'tg' }).svg;
  }
  const x = -size * 0.72 - 6;
  const w = size + 7;
  const top = -z.H - 34;
  const cls = ['cw', 'cb', 'cy', 'cw'][hash(q.name + 'c') % 4];
  const d = `M${P(x - w / 2, top)}h${n(w)}q1.5 ${n(h / 2)} 0 ${n(h + 8)}l${n(-w / 4)} -5l${n(-w / 4)} 5l${n(-w / 4)} -5l${n(-w / 4)} 5q-1.5 ${n(-h / 2)} 0 ${n(-h - 8)}Z`;
  return el('ip', `M${P(x + w / 2 + 3, 12)}V${n(top - 12)}M${P(x + w / 2 + 6, top - 3)}H${n(x - w / 2 - 4)}`) +
    anim('sway', el(cls, d) + el('i2', d) + column(s, x, top + 2.5, size, { cls: cls === 'cb' ? 'tg' : 'tx' }).svg, { a: 2.4, r });
}

export function seal(chars, x, y, size, { solid = true } = {}) {
  const c = [...chars];
  const cols = c.length > 2 ? 2 : 1;
  const rows = Math.ceil(c.length / cols);
  const w = cols * size + size * 0.34;
  const h = rows * size + size * 0.34;
  let s = el(solid ? 'sl' : 'so', `M${P(x, y + 1)}l${n(w * 0.5)} -1l${n(w * 0.5)} .6l.6 ${n(h * 0.5)}l-.8 ${n(h * 0.5)}l${n(-w * 0.4)} .5l${n(-w * 0.6)} -.6l-.5 ${n(-h * 0.6)}Z`);
  c.forEach((ch, i) => {
    const col = Math.floor(i / rows);
    const row = i % rows;
    s += text(ch, x + w - size * 0.17 - (col + 0.5) * size, y + size * 0.17 + row * size + size * 0.86, size * 0.98, { anchor: 'middle', cls: solid ? 'ts2' : 'sl' });
  });
  return { svg: s, w, h };
}

function mounting(R, data, W, headW, tailW) {
  let s = '';
  s += `<rect width="${tailW + 90}" y="${Y0}" height="${H - Y0}" fill="url(#quiet)"/><rect x="${W - headW - 60}" y="${Y0}" width="${headW + 60}" height="${H - Y0}" fill="url(#quiet2)"/>`;
  // brocade borders
  s += `<rect class="mb" x="${W - 46}" width="46" height="${H}"/><rect class="mb" width="46" height="${H}"/>`;
  let br = '';
  for (const x0 of [W - 46, 0]) {
    for (let y = 118; y < H; y += 40) {
      br += `M${P(x0 + 23, y)}l14 12l-14 12l-14-12ZM${P(x0 + 23, y + 5)}l8 7l-8 7l-8-7ZM${P(x0 + 4, y + 24)}q8 6 0 12M${P(x0 + 42, y + 24)}q-8 6 0 12`;
    }
    br += `M${P(x0 + 1, 0)}V${H}M${P(x0 + 45, 0)}V${H}`;
  }
  s += el('mbi', br);
  // title
  const tx = W - 128;
  const t1 = 104;
  s += text('Git', tx, 228, 80, { anchor: 'middle', cls: 'ti' });
  s += column('上河圖', tx, 246, t1, { lead: 1.12, cls: 'ti' }).svg;
  const nm = data.login;
  const size = Math.min(34, (34 * 400) / Math.max(400, measure(nm, 34)));
  s += text(nm, W - 236, 180, size, { rot: 90, cls: 'ti' });
  const e = 180 + measure(nm, size) + 24;
  const s1 = seal('開源之印', W - 250, Math.min(e, 600), 17);
  s += s1.svg + seal('御覽', W - 246, Math.min(e, 600) + s1.h + 14, 22, { solid: false }).svg;
  s += seal('初版', tx - 14, 650, 24).svg;
  // colophon
  let x = tailW - 40;
  const d = { ...data, repoCount: data.repoTotal ?? data.repos.length };
  colophon(d).forEach((c, i) => { s += column(c, x, 172, 25, { lead: 1.12, cls: 'ti' }).svg; x -= 42; });
  s += seal('畫院', x + 2, 560, 24).svg + seal('合流', x + 4, 640, 18, { solid: false }).svg;
  s += seal('星標', tailW + 16, 150, 22).svg;
  return s;
}
