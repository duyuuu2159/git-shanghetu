// Buildings. A house is drawn in its own coordinates: (0,0) is the front-left
// foot of the wall, the street runs along x, and depth recedes up and to the right.
import { n, line, poly, curve, brush, arc, el, lerp } from './pen.js';

const P = (x, y) => `${n(x)} ${n(y)}`;

/** Tiled (or thatched) slope between a ridge and an eave. */
export function slope(r, o) {
  const { x1, x2, ye, rx1, rx2, ry, up = 4, sag = 5, step = 5.2, thatch = false } = o;
  const E = (t) => [lerp(x1, x2, t), ye - up * Math.abs(2 * t - 1) ** 5];
  const R = (t) => [lerp(rx1, rx2, t), ry];
  const C = (t) => {
    const a = R(t);
    const b = E(t);
    return [lerp(a[0], b[0], 0.45), lerp(a[1], b[1], 0.45) + sag];
  };
  const k = 10;
  let edge = '';
  for (let i = 0; i <= k; i++) {
    const p = E(i / k);
    edge += `L${P(p[0], p[1] + (thatch ? r.n(2.4) : r.n(0.35)))}`;
  }
  const c1 = C(0);
  const c2 = C(1);
  const e2 = E(1);
  const body = `M${P(rx2, ry)}L${P(rx1, ry)}Q${P(c1[0], c1[1])} ${edge.slice(1)}Q${P(c2[0], c2[1])} ${P(rx2, ry)}Z`;
  let out = el(thatch ? 'th' : 'rf', body);
  // wash gathers under the ridge
  const wa = (t, u) => {
    const a = R(t);
    const b = E(t);
    const c = C(t);
    return [
      (1 - u) ** 2 * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0],
      (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1],
    ];
  };
  const w1 = [];
  for (let i = 0; i <= 8; i++) {
    const p = wa(i / 8, 0.34 + r.n(0.16));
    w1.push(p);
  }
  out += el(thatch ? 'ts' : 'rs', `M${P(rx1, ry)}L${P(rx2, ry)}L${P(w1[8][0], w1[8][1])}${curve(w1.slice().reverse()).replace('M', 'L')}Z`);
  const count = Math.max(4, Math.round((x2 - x1) / step));
  let tl = '';
  let caps = '';
  if (thatch) {
    const rows = 5;
    for (let j = 0; j < rows; j++) {
      const u0 = j / rows;
      for (let i = 0; i <= count; i++) {
        const t = Math.min(1, Math.max(0, (i + r.n(0.6)) / count));
        const a = wa(t, u0 + r.f(0, 0.06));
        const b = wa(Math.min(1, Math.max(0, t + r.n(0.012))), Math.min(1.04, u0 + r.f(0.14, 0.3)));
        tl += `M${P(a[0], a[1])}L${P(b[0], b[1])}`;
      }
    }
    out += el('tl', tl) + el('i1', body);
  } else {
    for (let i = 1; i < count; i++) {
      const t = i / count;
      const a = R(t);
      const b = E(t);
      const c = C(t);
      const s = r.chance(0.12) ? r.f(0.1, 0.4) : 0;
      const st = s ? wa(t, s) : a;
      tl += `M${P(st[0], st[1])}Q${P(lerp(c[0], b[0], s), lerp(c[1], b[1], s))} ${P(b[0], b[1])}`;
      caps += `M${P(b[0], b[1] + 0.4)}h.1`;
    }
    out += el('rt', tl) + el('i2', body) + el('cp', caps);
  }
  return out;
}

/** Ridge: a heavy double line with upturned ends. */
export function ridge(r, x1, x2, y, big = false) {
  const h = big ? 6 : 4;
  const e = big ? 7 : 3.5;
  const mid = [];
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    mid.push([lerp(x1, x2, t), y - h / 2 + (big ? 2.2 : 1.2) * Math.sin(t * Math.PI)]);
  }
  let d = `M${P(x1, y + 1)}L${P(x1 - 1, y - h)}`;
  mid.forEach((p) => { d += `L${P(p[0], p[1] - h / 2)}`; });
  d += `L${P(x2 + 1, y - h)}L${P(x2, y + 1)}Z`;
  let out = el('rd', d) + el('i1', d);
  // fish-tail finials
  const fin = (x, s) => `M${P(x, y)}Q${P(x + s * e * 0.2, y - h - e)} ${P(x + s * e * 0.95, y - h - e * 1.15)}Q${P(x + s * e * 0.75, y - h * 0.8)} ${P(x + s * e * 0.8, y)}Z`;
  out += el('k', fin(x1 - 1, big ? 1 : 0.6) + fin(x2 + 1, big ? -1 : -0.6));
  return out;
}

function bracket(x, y, s = 1) {
  return `M${P(x - 4 * s, y)}h${n(8 * s)}M${P(x - 2.6 * s, y + 2 * s)}h${n(5.2 * s)}M${P(x, y - 1.4 * s)}v${n(5 * s)}`;
}

/** One storey of frontage. */
export function front(r, x, yb, w, h, type, bays, { rich = false } = {}) {
  const t = yb - h;
  let s = '';
  const bw = w / bays;
  if (type === 'open') {
    s += el('in', poly(r, [[x, yb], [x + w, yb], [x + w, t], [x, t]], 0.4));
    s += el('fl', `M${P(x, yb)}L${P(x + 9, yb - 11)}H${n(x + w - 7)}L${P(x + w, yb)}Z`);
    s += el('gl', `M${P(x, yb)}V${n(t)}H${n(x + w)}V${n(yb)}Z`);
    let sh = '';
    for (let b = 0; b < bays; b++) {
      const bx = x + b * bw + 5;
      const bh = bw - 10;
      if (r.chance(0.65)) {
        const y1 = yb - h * r.f(0.5, 0.58);
        sh += line(r, bx, y1, bx + bh, y1, 0.3) + line(r, bx, y1 - 9, bx + bh, y1 - 9, 0.3);
        for (let q = bx + 3; q < bx + bh - 2; q += r.f(4, 7)) {
          if (r.chance(0.7)) sh += `M${P(q, y1 - 0.6)}v${n(-r.f(2.5, 5))}h${n(r.f(1.6, 3))}v3`;
          if (r.chance(0.55)) sh += `M${P(q, y1 - 9.6)}v${n(-r.f(2, 4))}h2.2v2.4`;
        }
      }
    }
    s += el('sh', sh);
  } else if (type === 'lattice') {
    s += el('gw', poly(r, [[x, yb], [x + w, yb], [x + w, t], [x, t]], 0.4));
    let lt = '';
    for (let b = 0; b < bays; b++) {
      const pn = bw > 46 ? 4 : 3;
      const pw = (bw - 4) / pn;
      for (let p = 0; p < pn; p++) {
        const px = x + b * bw + 2 + p * pw;
        if (rich && r.chance(0.28)) {
          s += el('in', `M${P(px, yb - h * 0.3)}h${n(pw)}v${n(-h * 0.5)}h${n(-pw)}Z`);
          continue;
        }
        lt += `M${P(px, yb)}V${n(t + 3)}`;
        for (let q = 1; q < 4; q++) lt += `M${P(px + (pw * q) / 4, yb - h * 0.3)}V${n(t + 5)}`;
        for (let q = 0; q < 4; q++) lt += `M${P(px, yb - h * (0.3 + q * 0.15))}h${n(pw)}`;
        lt += `M${P(px + 1.5, yb - 2)}h${n(pw - 3)}v${n(-h * 0.2)}h${n(-(pw - 3))}Z`;
      }
    }
    s += el('i1', lt);
  } else if (type === 'plank') {
    s += el('wb', poly(r, [[x, yb], [x + w, yb], [x + w, t], [x, t]], 0.4));
    let pl = '';
    for (let q = x + 5; q < x + w - 2; q += r.f(4.5, 6.5)) pl += line(r, q, yb, q, t + 2, 0.3);
    pl += line(r, x, yb - h * 0.3, x + w, yb - h * 0.3, 0.3);
    s += el('i1', pl);
  } else {
    // plaster wall, a door and a window
    s += el('wl', poly(r, [[x, yb], [x + w, yb], [x + w, t], [x, t]], 0.4));
    s += el('ws', `M${P(x, yb)}h${n(w)}v-7Q${P(x + w * 0.5, yb - 13)} ${P(x, yb - 8)}Z`);
    const dx = x + w * r.f(0.12, 0.3);
    const dw = 15;
    s += el('in', `M${P(dx, yb)}v${n(-h * 0.66)}h${dw}V${n(yb)}Z`) + el('i2', `M${P(dx, yb)}v${n(-h * 0.66)}h${dw}V${n(yb)}`);
    s += el('wb', `M${P(dx + dw, yb)}v${n(-h * 0.66)}l5 2v${n(h * 0.68)}Z`) + el('i1', `M${P(dx + dw, yb)}v${n(-h * 0.66)}l5 2v${n(h * 0.68)}Z`);
    const wx = x + w * r.f(0.55, 0.66);
    const wy = yb - h * 0.36;
    s += el('gw', `M${P(wx, wy)}h18v-15h-18Z`);
    let wi = `M${P(wx, wy)}h18v-15h-18Z`;
    for (let q = 1; q < 6; q++) wi += `M${P(wx + q * 3, wy)}v-15`;
    wi += `M${P(wx - 2, wy + 1.5)}h22`;
    s += el('i1', wi);
  }
  // beam, posts, brackets
  const bh = Math.min(9, h * 0.13);
  if (type !== 'plaster') {
    s += el('wd', poly(r, [[x - 1, t], [x + w + 1, t], [x + w + 1, t + bh], [x - 1, t + bh]], 0.3));
    let fr = line(r, x, t + bh, x + w, t + bh, 0.4);
    if (type === 'open') {
      for (let q = x + 4; q < x + w; q += 5) fr += `M${P(q, t + bh)}v5`;
      fr += line(r, x, t + bh + 5, x + w, t + bh + 5, 0.3);
    }
    s += el('i1', fr);
  }
  let po = '';
  let br = '';
  for (let b = 0; b <= bays; b++) {
    const px = x + b * bw;
    po += `M${P(px - 1.7, yb)}L${P(px - 1.5, t)}h3.2L${P(px + 1.8, yb)}Z`;
    br += bracket(px, t + 1.5, 0.9);
  }
  s += el('wk', po) + el('i1', po);
  if (type !== 'plaster') s += el('i2', br);
  return s;
}

/** Railing between two points at the same height. */
export function rail(r, x1, x2, y, h = 9, red = true) {
  let d = line(r, x1, y - h, x2, y - h, 0.4) + line(r, x1, y - h * 0.45, x2, y - h * 0.45, 0.3) + line(r, x1, y, x2, y, 0.3);
  const k = Math.max(2, Math.round((x2 - x1) / 9));
  let post = '';
  for (let i = 0; i <= k; i++) {
    const x = lerp(x1, x2, i / k);
    post += `M${P(x, y)}v${n(-h - 1.6)}`;
  }
  return el('rb', `M${P(x1, y)}H${n(x2)}V${n(y - h)}H${n(x1)}Z`) + el(red ? 'ir' : 'i1', d) + el(red ? 'ir' : 'i2', post);
}

/**
 * The general building.
 * roof: gable | hip | thatch.  floors: 1..3.
 */
export function house(r, o) {
  const { w, H = 66, floors = 1, depth = 70, roof = 'gable', bays = 3, type = 'open', rich = false, upH = 46 } = o;
  const dx = depth * 0.62;
  const dy = depth * 0.36;
  const thatch = roof === 'thatch';
  let s = '';
  // stone footing
  s += el('st', `M-6 0L-6 5L${n(w + 5)} 5L${n(w + 5 + dx)} ${n(-dy + 4)}V${n(-dy)}L${n(w)} 0Z`);
  s += el('i1', line(r, -6, 5, w + 5, 5, 0.6) + `M${n(w + 5)} 5L${n(w + 5 + dx)} ${n(-dy + 4)}M-6 0V5` + line(r, -6, 0, w, 0, 0.4));
  const sideWall = (x, yb, h, d) => {
    const ddx = d * 0.62;
    const ddy = d * 0.36;
    let q = el('ws', poly(r, [[x, yb], [x + ddx, yb - ddy], [x + ddx, yb - ddy - h], [x, yb - h]], 0.4));
    let l = '';
    for (let i = 1; i < 3; i++) l += `M${P(x + (ddx * i) / 3, yb - (ddy * i) / 3)}v${n(-h)}`;
    l += line(r, x, yb - h * 0.34, x + ddx, yb - ddy - h * 0.34, 0.4);
    l += `M${P(x + ddx, yb - ddy)}v${n(-h)}M${P(x, yb)}L${P(x + ddx, yb - ddy)}`;
    q += el('i1', l);
    return q;
  };
  s += sideWall(w, 0, H, depth);
  s += front(r, 0, 0, w, H, type, bays, { rich });
  let base = -H;
  let ix = 0;
  let cw = w;
  let cd = depth;
  let mid = '';
  for (let f = 1; f < floors; f++) {
    const inset = 9;
    const nx = ix + inset;
    const nw = cw - inset * 2;
    const nd = cd * 0.86;
    const lift = 15;
    const bx = nx + 3;
    const yb = base - lift;
    let q = sideWall(bx + nw, yb, upH, nd);
    q += front(r, bx, yb, nw, upH, 'lattice', bays, { rich: true });
    // skirt roof, side then front
    const ddx = cd * 0.62;
    const ddy = cd * 0.36;
    const eR = ix + cw + 9;
    const sk = [[eR, base + 6], [eR + ddx, base + 6 - ddy], [bx + nw + nd * 0.62, yb - nd * 0.36], [bx + nw, yb]];
    q += el('rf', poly(r, sk, 0.3));
    let sl = '';
    for (let i = 1; i < 8; i++) {
      const t = i / 8;
      sl += `M${P(lerp(sk[3][0], sk[2][0], t), lerp(sk[3][1], sk[2][1], t))}L${P(lerp(sk[0][0], sk[1][0], t), lerp(sk[0][1], sk[1][1], t))}`;
    }
    q += el('rt', sl) + el('i2', poly(r, sk, 0.2));
    q += slope(r, { x1: ix - 9, x2: eR, ye: base + 6, rx1: bx - 1, rx2: bx + nw + 1, ry: yb, up: 3.5, sag: 2, step: 5 });
    q += rail(r, bx - 3, bx + nw + 3, yb + 1, 10, true);
    mid += q;
    base = yb - upH;
    ix = bx;
    cw = nw;
    cd = nd;
  }
  s += mid;
  // main roof
  const ddx = cd * 0.62;
  const ddy = cd * 0.36;
  const ov = floors > 1 ? 11 : 7;
  const rh = (thatch ? 24 : 21) + cd * 0.14 + (rich ? 5 : 0);
  const ye = base + 7;
  const x1 = ix - ov;
  const x2 = ix + cw + ov;
  const ry = base - ddy / 2 - rh;
  if (roof === 'hip') {
    const ins = Math.min(30, cw * 0.14);
    const rx1 = x1 + ddx / 2 + ins;
    const rx2 = x2 + ddx / 2 - ins;
    const tj = 0.5;
    const jR = [lerp(rx2, x2, tj) + 3, lerp(ry, ye, tj) + 3];
    const jB = [jR[0] + ddx * 0.62, jR[1] - ddy * 0.62];
    const eB = [x2 + ddx, ye - ddy - 3];
    const sk = [[x2, ye - 5], eB, jB, jR];
    // gable triangle and hip skirt on the visible side
    s += el('wl', poly(r, [jR, jB, [rx2, ry]], 0.3)) + el('i2', poly(r, [jR, jB, [rx2 + 2, ry]], 0.2));
    s += el('k', poly(r, [[rx2, ry - 1], [jB[0] + 2, jB[1]], [jB[0] - 1, jB[1] + 1], [rx2 - 2, ry + 3]], 0.2));
    s += el('rf', poly(r, sk, 0.3));
    let sl = '';
    for (let i = 1; i < 9; i++) {
      const t = i / 9;
      sl += `M${P(lerp(jR[0], jB[0], t), lerp(jR[1], jB[1], t))}L${P(lerp(x2, eB[0], t), lerp(ye - 5, eB[1], t) + 3 * Math.sin(t * Math.PI))}`;
    }
    s += el('rt', sl) + el('i2', poly(r, sk, 0.2));
    s += slope(r, { x1, x2, ye, rx1, rx2, ry, up: 7, sag: 6 });
    s += el('k', brush(r, [[rx2, ry], [jR[0], jR[1]], [x2 + 2, ye - 8]], 3.4, { from: 0.9, to: 0.7 }) + brush(r, [[rx1, ry], [lerp(rx1, x1, tj) - 3, jR[1]], [x1 - 2, ye - 8]], 3.4, { from: 0.9, to: 0.7 }));
    s += ridge(r, rx1, rx2, ry, true);
  } else {
    const rx1 = x1 + ddx / 2;
    const rx2 = x2 + ddx / 2;
    // side gable
    const gx = ix + cw;
    s += el('wg', poly(r, [[gx, base], [gx + ddx, base - ddy], [gx + ddx / 2, ry + 4]], 0.3));
    s += el('i1', line(r, gx, base, gx + ddx, base - ddy, 0.4) + `M${P(gx + ddx / 2, base - ddy / 2)}V${n(ry + 6)}`);
    // back barge board, then the front slope over it
    const e3 = [x2 + ddx * 0.96, ye - ddy + 1];
    s += el('sf', poly(r, [[rx2, ry], e3, [gx + ddx, base - ddy], [gx + ddx / 2, ry + 9], [gx, base], [x2, ye]], 0.2));
    const bb = arc(rx2, ry, e3[0], e3[1], thatch ? -2 : 1.4, 5);
    const bd = brush(r, bb, thatch ? 6 : 3, { from: 0.9, to: 0.9, rough: 0.1 });
    s += el(thatch ? 'th' : 'wk', bd) + el('i1', bd);
    s += slope(r, { x1, x2, ye, rx1, rx2, ry, up: thatch ? 0 : 3.5, sag: thatch ? -3 : 5, thatch, step: thatch ? 3.6 : 5.2 });
    if (thatch) s += el('k', brush(r, [[rx1, ry], [(rx1 + rx2) / 2, ry - 1.5], [rx2, ry]], 4, { from: 0.8, to: 0.7 }));
    else s += ridge(r, rx1, rx2, ry);
  }
  return { svg: s, w, dx, dy, top: ry - 12, base, ix, cw, H };
}

/** Matting or cloth awning on poles, reaching over the street. */
export function awning(r, x, w, yTop, out, drop, cls = 'mt') {
  const a = [[x, yTop], [x + w, yTop], [x + w - 7, yTop + drop], [x - 9, yTop + drop]];
  const poles = [[x - 6, yTop + drop], [x + w - 11, yTop + drop], [x + (w - 16) / 2, yTop + drop]];
  let s = '';
  let pd = '';
  poles.forEach((p) => { pd += line(r, p[0], p[1] - 3, p[0] + r.n(1), out, 0.7); });
  s += el('i3', pd);
  const low = [];
  for (let i = 0; i <= 8; i++) low.push([lerp(a[3][0], a[2][0], i / 8), a[3][1] + (i % 2 ? 2.4 : 0) + r.n(0.6)]);
  const d = `M${P(a[0][0], a[0][1])}L${P(a[1][0], a[1][1])}${curve(low.slice().reverse()).replace('M', 'L')}Z`;
  s += el(cls, d) + el('i2', d);
  let h = '';
  const k = Math.round(w / 6);
  for (let i = 1; i < k; i++) h += line(r, lerp(a[0][0], a[1][0], i / k), a[0][1], lerp(a[3][0], a[2][0], i / k), a[3][1] + 0.5, 0.4);
  h += line(r, lerp(a[0][0], a[3][0], 0.45), lerp(a[0][1], a[3][1], 0.45), lerp(a[1][0], a[2][0], 0.45), lerp(a[1][1], a[2][1], 0.45), 0.5);
  s += el('i1', h);
  return s;
}

/** The gable end turned to the street. */
export function gableFront(r, o) {
  const { w, H = 68, floors = 1, depth = 80, bays = 3, type = 'open', rich = false, upH = 46 } = o;
  const dx = depth * 0.62;
  const dy = depth * 0.36;
  let s = el('st', `M-6 0L-6 5L${n(w + 5)} 5L${n(w + 5 + dx)} ${n(-dy + 4)}V${n(-dy)}L${n(w)} 0Z`) + el('i1', `M-6 5H${n(w + 5)}L${n(w + 5 + dx)} ${n(-dy + 4)}M-6 0H${n(w)}`);
  const h = H + (floors - 1) * (upH + 12);
  s += el('ws', poly(r, [[w, 0], [w + dx, -dy], [w + dx, -dy - h], [w, -h]], 0.3)) + el('i1', `M${P(w + dx, -dy)}v${n(-h)}M${P(w + dx * 0.5, -dy * 0.5)}v${n(-h)}M${P(w, -h * 0.4)}l${n(dx)} ${n(-dy)}`);
  s += front(r, 0, 0, w, H, type, bays, { rich });
  let base = -H;
  for (let f = 1; f < floors; f++) {
    const yb = base - 12;
    s += front(r, 4, yb, w - 8, upH, 'lattice', bays, { rich: true });
    s += slope(r, { x1: -10, x2: w + 10, ye: base + 6, rx1: 3, rx2: w - 3, ry: yb, up: 4, sag: 2, step: 5 }) + rail(r, 0, w, yb + 1, 9, true);
    base = yb - upH;
  }
  const gh = Math.min(74, w * 0.36) + (rich ? 6 : 0);
  const ov = 13;
  const ax = w / 2;
  const ay = base - gh;
  const C = (sx) => [ax + sx * (w / 2 + ov) * 0.5, lerp(ay, base + 8, 0.5) + 9];
  const eR = [w + ov, base + 7];
  const eL = [-ov, base + 7];
  const c = C(1);
  const back = 0.96;
  const roof = `M${P(ax, ay)}Q${P(c[0], c[1])} ${P(eR[0], eR[1])}L${P(eR[0] + dx * back, eR[1] - dy * back)}Q${P(c[0] + dx * back, c[1] - dy * back)} ${P(ax + dx * back, ay - dy * back)}Z`;
  s += el('rf', roof);
  let tl = '';
  let cp = '';
  const k = Math.round(depth / 5);
  for (let i = 1; i < k; i++) {
    const t = (i / k) * back;
    tl += `M${P(ax + dx * t, ay - dy * t)}Q${P(c[0] + dx * t, c[1] - dy * t)} ${P(eR[0] + dx * t, eR[1] - dy * t)}`;
    cp += `M${P(eR[0] + dx * t, eR[1] - dy * t + 0.6)}h.1`;
  }
  s += el('rt', tl) + el('i2', roof) + el('cp', cp);
  const cl = C(-1);
  const tri = `M${P(ax, ay + 3)}Q${P(c[0] - 4, c[1] + 4)} ${P(w + 2, base + 1)}H-2Q${P(cl[0] + 4, cl[1] + 4)} ${P(ax, ay + 3)}Z`;
  s += el('wl', tri) + el('i1', `M${P(ax, ay + 6)}V${n(base)}M${P(w * 0.24, base - gh * 0.3)}H${n(w * 0.76)}M${P(w * 0.3, base - gh * 0.3)}V${n(base)}M${P(w * 0.7, base - gh * 0.3)}V${n(base)}M0 ${n(base)}H${n(w)}`);
  const side = (sx, e, cc) => {
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      pts.push([(1 - t) ** 2 * ax + 2 * t * (1 - t) * cc[0] + t * t * e[0], (1 - t) ** 2 * ay + 2 * t * (1 - t) * cc[1] + t * t * (e[1] + 1)]);
    }
    return brush(r, pts, 6.4, { from: 0.8, to: 0.9, rough: 0.08 });
  };
  const bb = side(-1, eL, cl) + side(1, eR, c);
  s += el('wk', bb) + el('i2', bb);
  s += el('wk', `M${P(ax - 4, ay + 6)}h8q3 8-1 11q3 5-3 10q-6-5-3-10q-4-3-1-11Z`) + el('i1', `M${P(ax - 4, ay + 6)}h8q3 8-1 11q3 5-3 10q-6-5-3-10q-4-3-1-11Z`);
  s += el('rd', brush(r, [[ax - 1, ay - 1], [ax + dx * 0.5, ay - dy * 0.5 + 1], [ax + dx, ay - dy - 1]], 6, { from: 0.9, to: 0.9, rough: 0.08 })) + el('k', `M${P(ax - 3, ay + 1)}q-3-9 3-14q5 5 3 14Z`);
  return { svg: s, w, dx, dy, top: ay - dy, base, H };
}

/** Pointed pavilion roof meeting in one finial. */
function pointed(r, x1, x2, ye, dx, dy, rh) {
  const ax = (x1 + x2) / 2 + dx / 2;
  const ay = ye - dy / 2 - rh;
  const eB = [x2 + dx, ye - dy - 3];
  const cv = (e) => [lerp(ax, e[0], 0.4), lerp(ay, e[1], 0.6) + 4];
  const E = (t) => [lerp(x1, x2, t), ye - 8 * Math.abs(2 * t - 1) ** 4];
  const S = (t) => [lerp(x2, eB[0], t), lerp(ye - 8, eB[1], t) + 4 * Math.sin(t * Math.PI)];
  const face = (F, m, cls) => {
    let edge = '';
    let tl = '';
    let cp = '';
    for (let i = 0; i <= m; i++) {
      const p = F(i / m);
      const c = cv(p);
      edge += `L${P(p[0], p[1])}`;
      if (i && i < m) tl += `M${P(lerp(ax, p[0], 0.08), lerp(ay, p[1], 0.12))}Q${P(c[0], c[1])} ${P(p[0], p[1])}`;
      if (i && i < m) cp += `M${P(p[0], p[1] + 0.5)}h.1`;
    }
    const a = F(0);
    const b = F(1);
    const d = `M${P(ax, ay)}Q${P(cv(a)[0], cv(a)[1])} ${edge.slice(1)}Q${P(cv(b)[0], cv(b)[1])} ${P(ax, ay)}Z`;
    return el(cls, d) + el('rt', tl) + el('i2', d) + el('cp', cp);
  };
  let s = face(S, 8, 'rf') + face(E, Math.round((x2 - x1) / 6), 'rf');
  const hipL = [];
  const hipR = [];
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    [[hipL, E(0)], [hipR, E(1)]].forEach(([q, e]) => { const c = cv(e); q.push([(1 - t) ** 2 * ax + 2 * t * (1 - t) * c[0] + t * t * e[0], (1 - t) ** 2 * ay + 2 * t * (1 - t) * c[1] + t * t * e[1]]); });
  }
  s += el('k', brush(r, hipL, 3.6, { from: 0.8, to: 0.8 }) + brush(r, hipR, 3.6, { from: 0.8, to: 0.8 }));
  s += el('rd', `M${P(ax - 6, ay + 3)}q6-4 12 0l-3-9h-6Z`) + el('k', `M${P(ax, ay - 19)}a6 6 0 1 0 .1 0ZM${P(ax - 1.2, ay - 18)}l1.2-10l1.2 10Z`);
  return { svg: s, top: ay - 28 };
}

/** Shop below, open belvedere above. */
export function pavilion(r, o) {
  const { w, H = 68, floors = 1, depth = 76, bays = 3, type = 'open', rich = false } = o;
  const dx = depth * 0.62;
  const dy = depth * 0.36;
  if (floors < 2) {
    let s = el('st', `M-6 0L-6 5L${n(w + 5)} 5L${n(w + 5 + dx)} ${n(-dy + 4)}V${n(-dy)}L${n(w)} 0Z`);
    s += el('ws', poly(r, [[w, 0], [w + dx, -dy], [w + dx, -dy - H], [w, -H]], 0.3)) + el('i1', `M${P(w + dx, -dy)}v${n(-H)}M${P(w, -H * 0.4)}l${n(dx)} ${n(-dy)}`) + front(r, 0, 0, w, H, type, bays, {});
    const t = pointed(r, -13, w + 13, -H + 7, dx, dy, 56);
    return { svg: s + t.svg, w, dx, dy, top: t.top, H };
  }
  const low = house(r, { ...o, floors: floors - 1, roof: 'hip', rich });
  // cut the ridge of the lower roof with a platform
  const pw = w * 0.46;
  const x = w * 0.27 + dx * 0.22;
  const yb = low.top + 34;
  const pd = depth * 0.5;
  const px = pd * 0.62;
  const py = pd * 0.36;
  let s = low.svg;
  s += el('ws', poly(r, [[x + pw, yb + 12], [x + pw + px, yb + 12 - py], [x + pw + px, yb - py], [x + pw, yb]], 0.2)) + el('wd', poly(r, [[x, yb + 12], [x + pw, yb + 12], [x + pw, yb], [x, yb]], 0.2)) + el('i2', `M${P(x, yb + 12)}V${n(yb)}H${n(x + pw)}V${n(yb + 12)}Z`);
  s += rail(r, x + px, x + pw + px, yb - py, 9, true);
  const ph = 42;
  let po = '';
  [[x + px + 2, yb - py], [x + pw + px - 2, yb - py]].forEach(([a, b]) => { po += `M${P(a - 1.4, b)}v${n(-ph)}h2.8v${n(ph)}Z`; });
  s += el('gw', `M${P(x + px, yb - py)}h${n(pw)}v${n(-ph)}h${n(-pw)}Z`) + el('wk', po) + el('i1', po);
  s += '<!--top-->';
  po = '';
  [x + 2, x + pw - 2, x + pw * 0.5].forEach((a) => { po += `M${P(a - 1.6, yb)}v${n(-ph)}h3.2v${n(ph)}Z`; });
  s += el('wk', po) + el('i1', po) + rail(r, x - 2, x + pw + 2, yb, 10, true);
  const t = pointed(r, x - 16, x + pw + 16, yb - ph + 6, px, py, 46);
  s += el('wd', `M${P(x - 2, yb - ph)}h${n(pw + 4)}v7h${n(-pw - 4)}Z`) + el('i1', `M${P(x - 2, yb - ph)}h${n(pw + 4)}v7h${n(-pw - 4)}Z`) + t.svg;
  return { svg: s, w, dx, dy, top: t.top, H, deck: { x, y: yb, w: pw } };
}

/** Workshop: broad roof with a raised vent and a kiln chimney. */
export function forge(r, o) {
  const big = o.floors || 1;
  const z = { ...o, floors: 1, H: o.H + (big - 1) * 12, roof: 'gable', depth: o.depth + (big - 1) * 14, w: o.w };
  const hs = house(r, z);
  const { w } = z;
  let s = hs.svg;
  const ry = hs.top + 12;
  const cx = hs.dx * 0.5;
  let top = hs.top;
  if (big > 1 || o.bays > 2) {
    // clerestory along the ridge
    const mw = w * (big > 2 ? 0.62 : 0.46);
    const mx = w * 0.14 + cx;
    const mh = 13 + big * 3;
    s += el('in', `M${P(mx, ry + 7)}h${n(mw)}v${n(-mh)}h${n(-mw)}Z`) + el('gl', `M${P(mx, ry + 7)}h${n(mw)}v${n(-mh)}h${n(-mw)}Z`);
    let v = `M${P(mx, ry + 7)}h${n(mw)}v${n(-mh)}h${n(-mw)}Z`;
    for (let q = 6; q < mw; q += 6) v += `M${P(mx + q, ry + 7)}v${n(-mh)}`;
    s += el('i1', v) + el('ws', `M${P(mx + mw, ry + 7)}l12-7v${n(-mh)}l-12 7Z`) + el('i1', `M${P(mx + mw, ry + 7)}l12-7v${n(-mh)}`);
    s += slope(r, { x1: mx - 8, x2: mx + mw + 8, ye: ry - mh + 10, rx1: mx - 2, rx2: mx + mw + 14, ry: ry - mh - 14, up: 3, sag: 3, step: 5 }) + ridge(r, mx - 2, mx + mw + 14, ry - mh - 14);
    top = ry - mh - 24;
  }
  // chimney
  const hx = w * 0.82 + cx * 0.6;
  const hb = ry + 30;
  const ht = ry - 34 - big * 16;
  const cw = 11 + big * 2;
  const ch = `M${P(hx - cw, hb)}L${P(hx - cw + 4, ht)}h${n(cw * 2 - 8)}L${P(hx + cw, hb)}Z`;
  let bk = '';
  for (let y = hb - 8; y > ht; y -= 7) bk += `M${P(hx - cw + (4 * (hb - y)) / (hb - ht), y)}H${n(hx + cw - (4 * (hb - y)) / (hb - ht))}M${P(hx + (((hb - y) / 7) % 2 > 1 ? 4 : -3), y)}v7`;
  s += el('br', ch) + el('i1', bk) + el('i2', ch) + el('wk', `M${P(hx - cw + 1, ht)}h${n(cw * 2 - 2)}v-5h${n(-cw * 2 + 2)}Z`) + el('i2', `M${P(hx - cw + 1, ht)}h${n(cw * 2 - 2)}v-5h${n(-cw * 2 + 2)}Z`);
  return { ...hs, svg: s, top: Math.min(top, ht - 8), chimney: [hx, ht - 6] };
}

/** Two halls side by side, one set back: warehouses and big stores. */
export function twin(r, o) {
  const w1 = o.w * 0.6;
  const a = house(r, { ...o, w: w1, bays: 2, roof: 'gable', floors: Math.max(1, (o.floors || 1) - 1) });
  const b = house(r, { ...o, w: o.w * 0.52, bays: 2, roof: (o.floors || 1) > 1 ? 'hip' : 'gable', type: 'lattice', H: o.H + 16, floors: Math.max(1, (o.floors || 1) - 1) });
  const ox = o.w * 0.48;
  return { ...a, svg: `<g transform="translate(${P(ox, -14)})">${b.svg}</g>${a.svg}`, dx: ox + o.w * 0.52 + b.dx - o.w, top: Math.min(a.top, b.top - 14), w: o.w, openW: w1 };
}

/** The theatre tent: canvas on tall poles, pennants flying. */
export function tent(r, o) {
  const { w, H = 68, floors = 1, depth = 80 } = o;
  const dx = depth * 0.5;
  const dy = depth * 0.3;
  const h = H + 8;
  const up = 58 + floors * 26;
  let s = el('st', `M-8 0V5H${n(w + 6)}L${n(w + 6 + dx)} ${n(-dy + 4)}V${n(-dy)}L${n(w)} 0Z`);
  s += el('mt', poly(r, [[w, 0], [w + dx, -dy], [w + dx, -dy - h], [w, -h]], 0.4)) + el('i1', `M${P(w + dx, -dy)}v${n(-h)}M${P(w + dx * 0.33, -dy * 0.33)}v${n(-h)}M${P(w + dx * 0.66, -dy * 0.66)}v${n(-h)}`);
  s += front(r, 0, 0, w, h, 'open', 3, {});
  const pk = [[w * 0.27 + dx * 0.4, -h - up], [w * 0.73 + dx * 0.4, -h - up]];
  const e1 = [-16, -h + 8];
  const e2 = [w + 14, -h + 8];
  const e3 = [w + 14 + dx, -h - dy + 6];
  const cloth = (cls, d) => el(cls, d) + el('i2', d);
  const q = (a, b, sag) => `Q${P((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag)} ${P(b[0], b[1])}`;
  s += cloth('cw', `M${P(...pk[1])}${q(pk[1], e3, 16)}L${P(...e2)}${q(e2, pk[1], 16)}Z`);
  const main = `M${P(...e1)}${q(e1, pk[0], 16)}${q(pk[0], pk[1], 20)}${q(pk[1], e2, 16)}Z`;
  s += cloth('cw', main);
  let st = '';
  const m = 7;
  for (let i = 0; i < m; i += 2) {
    const a = lerp(e1[0], e2[0], i / m);
    const b = lerp(e1[0], e2[0], (i + 1) / m);
    const t = i / (m - 1);
    const p = t < 0.5 ? [lerp(pk[0][0] - 3, (pk[0][0] + pk[1][0]) / 2, t * 2), pk[0][1] + (t > 0.2 ? 10 : 2)] : [lerp((pk[0][0] + pk[1][0]) / 2, pk[1][0] + 3, t * 2 - 1), pk[1][1] + (t < 0.8 ? 10 : 2)];
    st += `M${P(a, e1[1])}Q${P(lerp(a, p[0], 0.5), lerp(e1[1], p[1], 0.5) + 12)} ${P(p[0] - 1, p[1])}L${P(p[0] + 2, p[1])}Q${P(lerp(b, p[0], 0.5), lerp(e1[1], p[1], 0.5) + 12)} ${P(b, e1[1])}Z`;
  }
  s += el('cr', st) + el('i1', st);
  let sc = '';
  for (let x = e1[0]; x < e2[0] - 4; x += 13) sc += `M${P(x, e1[1])}q6.5 13 13 0Z`;
  s += el('cy', sc) + el('i1', sc);
  pk.forEach((p, i) => { s += el('ip', `M${P(p[0], p[1] + 3)}v-34`) + `<g class="flag">${el(i ? 'cb' : 'cr', `M${P(p[0], p[1] - 31)}q14 2 26-2l-8 7l9 7q-14 2-27-1Z`)}${el('i1', `M${P(p[0], p[1] - 31)}q14 2 26-2l-8 7l9 7q-14 2-27-1Z`)}</g>`; });
  return { svg: s, w, dx, dy, top: -h - up - 34, H: h };
}

export const forms = { lou: house, gable: gableFront, pavilion, forge, twin, tent };
