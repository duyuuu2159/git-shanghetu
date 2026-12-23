// Boats, the rainbow bridge, the city gate.
import { n, line, poly, curve, brush, arc, el, lerp } from './pen.js';
import { slope, ridge, rail, front, awning } from './house.js';

const P = (x, y) => `${n(x)} ${n(y)}`;
const use = (id, x, y, robe, extra = '') => `<use href="#f-${id}" class="${robe}" transform="translate(${P(x, y)})${extra}"/>`;

/** Arched matting roof seen from the side. */
function matRoof(r, x, w, y, h) {
  const d = `M${P(x, y)}Q${P(x - 3, y - h)} ${P(x + 10, y - h)}H${n(x + w - 10)}Q${P(x + w + 3, y - h)} ${P(x + w, y)}Z`;
  let t = '';
  for (let q = x + 9; q < x + w - 4; q += 9) t += `M${P(q, y)}V${n(y - h + 0.6)}`;
  for (let q = 1; q < 4; q++) t += line(r, x + 2, y - (h * q) / 4, x + w - 2, y - (h * q) / 4, 0.5);
  return el('mt', d) + el('i2', d) + el('i1', t);
}

/** Passenger or grain ship, bow to the left, waterline at y=0. `L` about 300. */
export function ship(r, { L = 300, mast = true, cargo = false, robes, down = false } = {}) {
  let s = '';
  const H = 30;
  const deck = (t) => -H - 15 * (2 * t - 1) ** 4 * (t < 0.5 ? 0.8 : 1.15) - (t > 0.8 ? (t - 0.8) * 26 : 0);
  const top = [];
  const k = 12;
  for (let i = 0; i <= k; i++) top.push([(L * i) / k, deck(i / k)]);
  const hull = `${curve(top)}L${P(L - 8, deck(1) + 14)}C${P(L - 24, -2)} ${P(L - 46, 7)} ${P(L - 80, 8)}H78C${P(40, 7)} ${P(16, -8)} ${P(-1, deck(0) + 3)}Z`;
  // deck beyond the gunwale
  const inner = top.map((p, i) => [lerp(p[0], L / 2, 0.02), p[1] - 7 * Math.sin((i / k) * Math.PI)]);
  s += el('wd', `${curve(inner)}L${P(L, deck(1))}${curve(top.slice().reverse()).replace('M', 'L')}Z`) + el('i1', curve(inner));
  // cabin
  const cx = L * 0.24;
  const cw = L * 0.52;
  const cy = -H - 2;
  if (cargo) {
    s += matRoof(r, cx, cw * 0.42, cy, 26) + matRoof(r, cx + cw * 0.36, cw * 0.4, cy, 31) + matRoof(r, cx + cw * 0.7, cw * 0.36, cy, 26);
  } else {
    s += el('wl', `M${P(cx, cy)}v-24h${n(cw)}v24Z`) + el('i2', `M${P(cx, cy)}v-24h${n(cw)}v24Z`);
    const wn = Math.round(cw / 24);
    let w1 = '';
    let w2 = '';
    for (let i = 0; i < wn; i++) {
      const x = cx + 5 + (i * (cw - 6)) / wn;
      const ww = (cw - 6) / wn - 5;
      w1 += `M${P(x, cy - 5)}v-14h${n(ww)}v14Z`;
      for (let q = 1; q < 5; q++) w2 += `M${P(x + (ww * q) / 5, cy - 5)}v-14`;
    }
    s += el('gw', w1) + el('i1', w1 + w2);
    for (let i = 0; i < 2; i++) if (r.chance(0.7)) s += use('lean', cx + r.f(20, cw - 20), cy - 4, r.pick(robes), ' scale(.7)');
    s += matRoof(r, cx - 8, cw * 0.36, cy - 23, 13) + matRoof(r, cx + cw * 0.3, cw * 0.42, cy - 23, 17) + matRoof(r, cx + cw * 0.68, cw * 0.36 + 6, cy - 23, 13);
  }
  // stern gallery and rudder
  s += rail(r, L * 0.79, L * 0.96, deck(0.87) - 1, 9, false);
  s += el('wk', `M${P(L - 6, deck(1) + 6)}L${P(L + 16, -14)}V11H${n(L - 6)}V-12Z`) + el('i2', `M${P(L - 6, deck(1) + 6)}L${P(L + 16, -14)}V11H${n(L - 6)}V-12Z`);
  // hull
  const low = top.slice(1, k).map((p, i) => [lerp(p[0], L / 2, 0.04), lerp(p[1], 8, 0.42 + 0.05 * Math.sin(i))]);
  s += el('wd', hull) + el('hs', `${curve(low)}L${P(L - 52, 6)}L${P(L - 80, 8)}H78L${P(44, 6)}Z`) + el('i3', curve(top)) + el('i2', hull);
  let pk = '';
  for (let q = 1; q < 4; q++) {
    const a = [];
    for (let i = 1; i < k; i++) a.push([lerp((L * i) / k, L / 2, q * 0.05), lerp(deck(i / k), 8, q * 0.24)]);
    pk += curve(a);
  }
  for (let i = 0; i < 16; i++) {
    const t = r.f(0.12, 0.9);
    pk += `M${P(L * t, lerp(deck(t), 6, 0.3) + r.n(3))}v5`;
  }
  s += el('i1', pk);
  // crew
  s += use('poler', L * 0.12, deck(0.12) - 1, r.pick(robes)) + use('worker', L * 0.87, deck(0.87) - 1, r.pick(robes));
  if (r.chance(0.8)) s += use('point', L * 0.06, deck(0.06), r.pick(robes));
  // mast
  const mx = L * 0.4;
  const roofY = cargo ? cy - 28 : cy - 38;
  if (mast && !down) {
    const mh = 190;
    s += el('wk', brush(r, [[mx, roofY + 6], [mx + 1, roofY - mh * 0.5], [mx, roofY - mh]], 5, { from: 1, to: 0.6, rough: 0.05 }));
    s += el('i2', brush(r, [[mx, roofY + 6], [mx + 1, roofY - mh * 0.5], [mx, roofY - mh]], 5, { from: 1, to: 0.6, rough: 0.05 }));
    let rg = '';
    [0.02, 0.2, 0.62, 0.8, 0.98].forEach((t) => { rg += curve(arc(mx, roofY - mh + 4, L * t, deck(t) - (t > 0.24 && t < 0.76 ? 34 : 0), t < 0.4 ? -5 : 5, 4)); });
    s += el('i1', rg);
    s += `<g class="flag">${el('cr', `M${P(mx + 1, roofY - mh)}q14 2 24 -3q10 -4 22 0q-10 7 -22 10q-12 3 -24 4Z`)}${el('i1', `M${P(mx + 1, roofY - mh)}q14 2 24 -3q10 -4 22 0q-10 7 -22 10q-12 3 -24 4Z`)}</g>`;
  } else if (down) {
    // mast lowered in a hurry before the bridge
    s += el('wk', brush(r, [[L * 0.3, cy - 46], [L * 0.7, cy - 62], [L * 1.06, cy - 72]], 5, { from: 1, to: 0.7, rough: 0.05 }));
    s += el('i2', `M${P(L * 0.34, cy - 60)}L${P(L * 0.3, cy - 20)}L${P(L * 0.42, cy - 24)}Z`);
    s += el('i1', curve(arc(L * 1.04, cy - 72, L * 0.9, deck(0.9), 6, 4)) + curve(arc(L * 0.7, cy - 62, L * 0.2, deck(0.2), 8, 4)));
    [0.3, 0.4, 0.52, 0.6].forEach((t, i) => { s += use(['point', 'haul', 'point', 'worker'][i], L * t, cy - 36, r.pick(robes)); });
    s += use('haul', L * 0.2, deck(0.2), r.pick(robes)) + use('poler', L * 0.03, deck(0.03), r.pick(robes));
  }
  return s;
}

/** A small boat with one mat shelter. */
export function skiff(r, { robes, L = 130, fisher = false } = {}) {
  const hull = `M0-15Q${n(L * 0.2)}-9 ${n(L / 2)}-9T${n(L)}-17Q${n(L * 0.94)} 0 ${n(L * 0.8)} 4H${n(L * 0.18)}Q${n(L * 0.04)}-2 0-15Z`;
  let s = fisher ? '' : matRoof(r, L * 0.3, L * 0.36, -9, 22);
  s += use(fisher ? 'sit' : 'poler', L * (fisher ? 0.4 : 0.86), fisher ? -6 : -11, r.pick(robes));
  if (fisher) s += el('i2', `M${P(L * 0.36, -20)}Q${P(L * 0.1, -50)} ${P(-L * 0.24, -52)}`) + el('i1', `M${P(-L * 0.24, -52)}V4`) + use('goose', L * 0.76, -10, 'r0');
  s += el('wd', hull) + el('hs', `M${n(L * 0.08)}-7Q${n(L * 0.3)}-1 ${n(L / 2)}-1T${n(L * 0.93)}-7L${n(L * 0.8)} 4H${n(L * 0.18)}Z`) + el('i2', hull) + el('i1', `M${n(L * 0.06)}-9Q${n(L * 0.3)}-3 ${n(L / 2)}-3T${n(L * 0.95)}-10`);
  return s;
}

/**
 * The rainbow bridge: a timber arch with no pier in the water.
 * Local origin is the left foot at street level; `W` is the span.
 */
export function bridge(r, { W = 480, rise = 118, D = 66 }) {
  const dx = D * 0.62;
  const dy = D * 0.5;
  const Y = (t) => -rise * Math.sin(t * Math.PI) ** 0.92;
  const pt = (t, o = 0) => [W * t, Y(t) + o];
  const k = 28;
  const run = (o, sx = 0, sy = 0, a = 0, b = 1) => {
    const q = [];
    for (let i = 0; i <= k; i++) {
      const t = lerp(a, b, i / k);
      q.push([W * t + sx, Y(t) + o + sy]);
    }
    return q;
  };
  const back = { };
  const T = 24;
  // underside, far face
  let s = el('un', `${curve(run(T - 4, dx, -dy, 0.03, 0.97))}${curve(run(T + 8, 0, 0, 0.03, 0.97).reverse()).replace('M', 'L')}Z`);
  let ub = '';
  for (let i = 1; i < 24; i++) {
    const t = i / 24;
    ub += `M${P(W * t, Y(t) + T + 4)}L${P(W * t + dx, Y(t) + T - dy)}`;
  }
  s += el('i1', ub);
  // deck
  s += el('dk', `${curve(run(0))}${curve(run(0, dx, -dy).reverse()).replace('M', 'L')}Z`);
  let pl = '';
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    pl += `M${P(W * t, Y(t))}L${P(W * t + dx, Y(t) - dy)}`;
  }
  s += el('tl', pl);
  const railing = (sx, sy, h) => {
    const m = 26;
    let posts = '';
    let tops = '';
    for (let i = 0; i <= m; i++) {
      const t = i / m;
      const p = [W * t + sx, Y(t) + sy];
      posts += `M${P(p[0], p[1])}v${n(-h - 2)}`;
      tops += `M${P(p[0], p[1] - h - 3)}h.1`;
    }
    return el('rb', `${curve(run(0, sx, sy))}${curve(run(-h, sx, sy).reverse()).replace('M', 'L')}Z`) +
      el('ir', posts + curve(run(-h, sx, sy)) + curve(run(-h * 0.5, sx, sy))) + el('cp', tops);
  };
  back.svg = s + railing(dx, -dy, 11);
  // near face: woven timbers
  let f = railing(0, 0, 13);
  f += el('wd', `${curve(run(0))}${curve(run(T).reverse()).replace('M', 'L')}Z`);
  f += el('ws2', `${curve(run(T * 0.62))}${curve(run(T).reverse()).replace('M', 'L')}Z`);
  let bm = curve(run(0)) + curve(run(T * 0.36)) + curve(run(T * 0.68));
  let be = '';
  for (let i = 1; i < 22; i++) {
    const t = i / 22;
    const p = pt(t, T * (i % 2 ? 0.36 : 0.68));
    be += `M${P(p[0] - 3, p[1] - 3)}h6v6h-6Z`;
  }
  f += el('i2', bm) + el('i3', curve(run(T))) + el('wk', be) + el('i2', be);
  let gold = '';
  for (let i = 0; i < 9; i++) {
    const t = (i + 0.5) / 9;
    const p = pt(t, 5);
    gold += `M${P(p[0] - 4, p[1] - 3)}h8l-4 5Z`;
  }
  f += el('cr', gold);
  return { back: back.svg, front: f, Y: (x) => Y(Math.min(1, Math.max(0, x / W))), dx, dy };
}

/** Stone abutment beside the water. */
export function abutment(r, x, y, w, h, side = 1) {
  const d = `M${P(x, y)}H${n(x + w)}L${P(x + w + side * 12, y + h)}H${n(x - 6)}Z`;
  let t = '';
  for (let i = 1; i < h / 9; i++) {
    const yy = y + i * 9;
    t += line(r, x - 2, yy, x + w + side * (12 * i * 9) / h, yy, 0.5);
    for (let q = x + (i % 2 ? 6 : 14); q < x + w; q += 17) t += `M${P(q, yy)}v-8`;
  }
  return el('st', d) + el('i2', d) + el('i1', t);
}

/** City gate: a battered brick base, a timbered passage, a pavilion on top. */
export function gate(r, { w = 250, h = 118, D = 90 } = {}) {
  const dx = D * 0.62;
  const dy = D * 0.36;
  const bt = 10;
  let s = '';
  const F = [[-bt, 0], [w + bt, 0], [w, -h], [0, -h]];
  const S = [[w + bt, 0], [w + bt + dx, -dy], [w + dx, -h - dy], [w, -h]];
  s += el('bk2', poly(r, S, 0.4)) + el('br', poly(r, F, 0.4));
  let c = '';
  for (let y = 9; y < h; y += 9) {
    const o = (bt * (h - y)) / h;
    c += line(r, -o, -y, w + o, -y, 0.4);
    for (let x = -o + ((y / 9) % 2 ? 8 : 16); x < w + o - 4; x += 17) if (r.chance(0.8)) c += `M${P(x, -y)}v9`;
    c += `M${P(w + o, -y)}L${P(w + o + dx, -y - dy)}`;
  }
  s += el('i1', c) + el('i2', poly(r, F, 0.3) + poly(r, S, 0.3));
  // passage
  const pw = 82;
  const px = (w - pw) / 2;
  const ph = h * 0.68;
  const door = `M${P(px, 0)}L${P(px + 6, -ph + 16)}L${P(px + 20, -ph)}H${n(px + pw - 20)}L${P(px + pw - 6, -ph + 16)}L${P(px + pw, 0)}Z`;
  s += el('pa', door) + el('gl', door) + el('i3', door);
  let dp = '';
  for (let i = 0; i < 7; i++) dp += `M${P(px + 4 + i * 0.9, -6 - i * ((ph - 22) / 7))}l9 -5M${P(px + pw - 4 - i * 0.9, -6 - i * ((ph - 22) / 7))}l-9 -5`;
  s += el('i2', dp);
  // walkway and pavilion
  s += el('st', `M-4 ${n(-h)}H${n(w + 4)}L${P(w + 4 + dx, -h - dy)}H${n(dx - 4)}Z`);
  s += rail(r, dx, w + dx, -h - dy, 12, true);
  const pvx = 24;
  const pvw = w - 48;
  const pvy = -h - 9;
  const pd = 52;
  s += `<g transform="translate(${P(pvx, pvy)})">`;
  s += el('ws', `M${P(pvw, 0)}l${n(pd * 0.62)} ${n(-pd * 0.36)}v-44l${n(-pd * 0.62)} ${n(pd * 0.36)}Z`) + el('i1', `M${P(pvw, 0)}l${n(pd * 0.62)} ${n(-pd * 0.36)}v-44`);
  s += front(r, 0, 0, pvw, 44, 'lattice', 5, { rich: true });
  // big hipped roof
  const ddx = pd * 0.62;
  const ddy = pd * 0.36;
  const ye = -34;
  const ry = -92;
  const x1 = -20;
  const x2 = pvw + 20;
  const rx1 = 34;
  const rx2 = pvw - 6;
  const eB = [x2 + ddx, ye - ddy - 3];
  s += el('rf', poly(r, [[x2, ye - 5], eB, [rx2, ry]], 0.3));
  let sl = '';
  for (let i = 1; i < 12; i++) sl += `M${P(rx2, ry)}L${P(lerp(x2, eB[0], i / 12), lerp(ye - 5, eB[1], i / 12) + 3 * Math.sin((i / 12) * Math.PI))}`;
  s += el('rt', sl) + el('i2', poly(r, [[x2, ye - 5], eB, [rx2, ry]], 0.2));
  s += slope(r, { x1, x2, ye, rx1, rx2, ry, up: 9, sag: 8, step: 5.4 });
  s += el('k', brush(r, arc(rx2, ry, x2 + 3, ye - 10, -5, 5), 4, { from: 0.9, to: 0.7 }) + brush(r, arc(rx1, ry, x1 - 3, ye - 10, 5, 5), 4, { from: 0.9, to: 0.7 }));
  s += ridge(r, rx1, rx2, ry, true) + '</g>';
  s += rail(r, -2, w + 2, -h, 12, true);
  return { svg: s, w, h, dx, dy, px, pw, ph };
}

/** Festooned scaffold (彩樓歡門) in front of the grandest houses. */
export function festoon(r, w, h) {
  let pole = '';
  let net = '';
  let ball = '';
  let leaf = '';
  let silk = '';
  const L = 0;
  const R = w;
  const mid = w / 2;
  const xs = [L, lerp(L, R, 0.26), lerp(L, R, 0.74), R];
  xs.forEach((x, i) => { pole += line(r, x, 6, x + r.n(1), -h * (i === 0 || i === 3 ? 0.72 : 0.98), 0.7); });
  const tier = (a, b, y0, y1) => {
    pole += line(r, a, y0, b, y0, 0.6) + line(r, a, y1, b, y1, 0.6);
    const c = Math.max(3, Math.round((b - a) / 14));
    for (let i = 0; i < c; i++) {
      const x = lerp(a, b, i / c);
      const x2 = lerp(a, b, (i + 1) / c);
      const m = (x + x2) / 2;
      net += `M${P(x, y0)}L${P(m, y1)}L${P(x2, y0)}`;
      leaf += `M${P(m - 6, y1)}q3-7 6-2q3-5 6 2q-6 5-12 0Z`;
      ball += `M${P(m - 0.1, y1 - 5)}a2.6 2.6 0 1 0 .2 0Z`;
      if (i) ball += `M${P(x - 0.1, y0 + 1)}a2.2 2.2 0 1 0 .2 0Z`;
      silk += `M${P(x, y0)}Q${P(m, y0 + 11)} ${P(x2, y0)}Q${P(m, y0 + 5)} ${P(x, y0)}Z`;
    }
  };
  tier(L, R, -h * 0.56, -h * 0.68);
  tier(lerp(L, R, 0.13), lerp(L, R, 0.87), -h * 0.76, -h * 0.87);
  tier(xs[1], xs[2], -h * 0.95, -h * 1.05);
  const pk = -h * 1.3;
  pole += line(r, xs[1], -h * 1.05, mid, pk, 0.6) + line(r, mid, pk, xs[2], -h * 1.05, 0.6);
  net += line(r, lerp(xs[1], mid, 0.5), -h * 1.05, mid, pk, 0.4) + line(r, mid, pk, lerp(mid, xs[2], 0.5), -h * 1.05, 0.4);
  leaf += `M${P(mid - 16, -h * 1.1)}q8-12 16-3q8-9 16 3q-16 10-32 0Z`;
  ball += `M${P(mid - 0.1, pk - 11)}a6 6 0 1 0 .2 0Z`;
  return el('i1', net) + el('ip', pole) + el('cy', silk) + el('i0', silk) + el('cg', leaf) + el('i0', leaf) + el('cr', ball) + el('i0', ball);
}
export { awning };
