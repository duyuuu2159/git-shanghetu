// Trees, hills, water.
import { n, brush, curve, arc, el, lerp } from './pen.js';

const P = (x, y) => `${n(x)} ${n(y)}`;

/** The gnarled willow of the capital: cropped trunk, long hanging shoots. */
export function willow(r, h = 130) {
  const lean = r.sign() * r.f(8, 26);
  const trunk = [];
  const k = 6;
  for (let i = 0; i <= k; i++) {
    const t = i / k;
    trunk.push([lean * t ** 1.5 + r.n(3.4) * (i ? 1 : 0), -h * 0.56 * t]);
  }
  const top = trunk[k];
  const bark = brush(r, trunk, h * 0.105, { from: 1.2, to: 0.6, rough: 0.4 });
  let s = '';
  let limbs = '';
  let shoots = '';
  const wind = r.f(-0.16, -0.04);
  const m = r.i(7, 9);
  for (let i = 0; i < m; i++) {
    const a = lerp(-2.95, -0.2, i / (m - 1)) + r.n(0.12);
    const L = h * r.f(0.24, 0.42) * (0.75 + 0.35 * Math.abs(Math.sin(a)));
    const st = trunk[r.i(4, k)];
    const e = [st[0] + Math.cos(a) * L * 1.25, st[1] + Math.sin(a) * L];
    const pts = arc(st[0], st[1], e[0], e[1], r.n(7), 4);
    limbs += brush(r, pts, h * 0.027, { from: 0.9, to: 0.2 });
    const c = r.i(7, 10);
    for (let j = 0; j < c; j++) {
      const b = pts[Math.min(4, 1 + Math.floor((j / c) * 4))];
      const bx = b[0] + r.n(5);
      const by = b[1] + r.n(3);
      const out = Math.cos(a) * r.f(6, 24) + r.n(5);
      const drop = h * r.f(0.26, 0.62);
      const ey = Math.min(by + drop, -6);
      shoots += `M${P(bx, by)}C${P(bx + out * 0.7, by - r.f(4, 12))} ${P(bx + out, by + (ey - by) * 0.35)} ${P(bx + out + wind * (ey - by) + r.n(3), ey)}`;
    }
  }
  s += el('bk', bark) + el('i2', bark);
  // knots and bark
  let kn = '';
  for (let i = 0; i < 7; i++) {
    const t = r.f(0.05, 0.85);
    const p = trunk[Math.floor(t * k)];
    kn += `M${P(p[0] + r.n(4), p[1] - r.f(0, 8))}q${n(r.n(3))} ${n(-r.f(3, 7))} ${n(r.n(2))} ${n(-r.f(8, 14))}`;
  }
  s += el('i1', kn) + el('k', limbs);
  s += `<path class="k" d="M${P(top[0] - 4, top[1])}q4-7 9-1q-3 5-9 1Z"/>`;
  return s + `<g class="sway">${el('lf', shoots)}</g>`;
}

/** Leafless tree with crab-claw twigs. */
export function bare(r, h = 120) {
  let big = '';
  let fine = '';
  const grow = (x, y, a, L, w, d) => {
    const e = [x + Math.cos(a) * L, y + Math.sin(a) * L];
    const pts = arc(x, y, e[0], e[1], r.n(L * 0.14), 4);
    if (w > 1.3) big += brush(r, pts, w, { from: 1, to: 0.62, rough: 0.2 });
    else fine += curve(pts);
    if (d === 0) return;
    const c = d > 3 ? 2 : r.i(2, 3);
    for (let i = 0; i < c; i++) {
      const na = a + r.sign() * r.f(0.28, 0.85) + (d < 3 ? 0.1 * Math.cos(a) : 0);
      const at = r.f(0.6, 1);
      grow(lerp(x, e[0], at), lerp(y, e[1], at), na, L * r.f(0.62, 0.84), w * 0.62, d - 1);
    }
  };
  grow(0, 0, -Math.PI / 2 + r.n(0.24), h * 0.34, h * 0.062, 6);
  return el('k', big) + el('i1', fine);
}

/** Leaf clusters laid on in dots. */
export function leafy(r, h = 120, cls = 'dt') {
  const lean = r.n(12);
  const trunk = arc(0, 0, lean, -h * 0.6, r.n(8), 5);
  let s = el('bk', brush(r, trunk, h * 0.075, { from: 1.15, to: 0.6 })) + el('i2', brush(r, trunk, h * 0.075, { from: 1.15, to: 0.6 }));
  let dots = '';
  let wash = '';
  let limbs = '';
  const c = r.i(6, 9);
  for (let i = 0; i < c; i++) {
    const a = lerp(-3, -0.14, i / (c - 1));
    const L = h * r.f(0.24, 0.4);
    const cx = lean + Math.cos(a) * L * 1.05;
    const cy = -h * 0.62 + Math.sin(a) * L * 0.95;
    limbs += brush(r, arc(lean, -h * 0.56, cx, cy, r.n(6), 3), 2.6, { from: 0.9, to: 0.3 });
    const R = h * r.f(0.13, 0.19);
    wash += `M${P(cx - R * 1.2, cy)}q${n(R * 0.2)} ${n(-R)} ${n(R * 1.2)} ${n(-R)}t${n(R * 1.2)} ${n(R)}q${n(-R)} ${n(R * 0.8)} ${n(-R * 2.4)} 0Z`;
    for (let j = 0; j < 26; j++) {
      const q = r.f(0, 6.28);
      const u = Math.sqrt(r.next());
      dots += `M${P(cx + Math.cos(q) * R * 1.3 * u, cy + Math.sin(q) * R * 0.85 * u)}h${n(r.f(0.2, 1.4))}`;
    }
  }
  return s + el('k', limbs) + el('lw', wash) + el(cls, dots);
}

export function pine(r, h = 140) {
  const lean = r.n(26);
  const trunk = arc(0, 0, lean, -h, r.sign() * r.f(8, 16), 7);
  const t = brush(r, trunk, h * 0.075, { from: 1.1, to: 0.4 });
  let s = '';
  let limbs = '';
  let need = '';
  let wash = '';
  for (let i = 0; i < 8; i++) {
    const p = trunk[2 + (i % 6)];
    const sd = i % 2 ? 1 : -1;
    const L = (h - Math.abs(p[1])) * 0.42 + h * 0.13;
    const e = [p[0] + sd * L, p[1] - r.f(-4, 10)];
    limbs += brush(r, arc(p[0], p[1], e[0], e[1], sd * 5, 3), 2.8, { from: 0.9, to: 0.4 });
    for (let c = 0; c < 3; c++) {
      const cx = lerp(p[0], e[0], 0.45 + c * 0.28);
      const cy = lerp(p[1], e[1], 0.45 + c * 0.28) - 3;
      const R = h * r.f(0.065, 0.09);
      wash += `M${P(cx - R * 1.25, cy)}q${n(R * 1.25)} ${n(-R * 1.7)} ${n(R * 2.5)} 0q${n(-R * 1.25)} ${n(R * 0.5)} ${n(-R * 2.5)} 0Z`;
      for (let j = 0; j <= 10; j++) {
        const a = lerp(-3.05, -0.09, j / 10);
        need += `M${P(cx, cy + 1)}l${n(Math.cos(a) * R * 1.35)} ${n(Math.sin(a) * R)}`;
      }
    }
  }
  s += el('bk', t) + el('i2', t) + el('k', limbs) + el('lw', wash) + el('i1', need);
  return s;
}

/** Plum in flower: a bare tree with colour on it. */
export function blossom(r, h = 100) {
  const s = bare(r, h);
  let d = '';
  for (let i = 0; i < 90; i++) {
    const a = r.f(-2.9, -0.25);
    const q = h * r.f(0.45, 0.98);
    d += `M${P(Math.cos(a) * q * 0.62, Math.sin(a) * q)}h.1`;
  }
  return s + el('bl', d);
}

export function reeds(r, w = 60) {
  let d = '';
  for (let i = 0; i < w / 2.4; i++) {
    const x = r.f(0, w);
    const h = r.f(8, 22);
    d += `M${P(x, 0)}q${n(r.n(2))} ${n(-h * 0.6)} ${n(r.n(9))} ${n(-h)}`;
  }
  return el('i1', d);
}

/** Far hills in pale ink. Hemp-fibre strokes hang from the ridge and run down the slope. */
export function hill(r, w, h) {
  const pts = [];
  const k = Math.max(6, Math.round(w / 45));
  for (let i = 0; i <= k; i++) {
    const t = i / k;
    pts.push([t * w, -h * Math.sin(t * Math.PI) ** 0.8 * (0.72 + r.f(-0.2, 0.36))]);
  }
  pts[0][1] = 0;
  pts[k][1] = 0;
  // sample the smoothed ridge, so strokes start on the line that is really drawn
  const mid = (i) => [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2];
  let near = '';
  let low = '';
  for (let i = 1; i < k; i++) {
    const a = i === 1 ? pts[0] : mid(i - 1);
    const b = i === k - 1 ? pts[k] : mid(i);
    const c = pts[i];
    for (let j = 0; j < 5; j++) {
      const t = (j + r.f(0.1, 0.9)) / 5;
      const x = (1 - t) ** 2 * a[0] + 2 * t * (1 - t) * c[0] + t * t * b[0];
      const y = (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * c[1] + t * t * b[1];
      const m = ((1 - t) * (c[1] - a[1]) + t * (b[1] - c[1])) / ((1 - t) * (c[0] - a[0]) + t * (b[0] - c[0]) || 1);
      const side = m > 0.06 ? 1 : m < -0.06 ? -1 : r.sign();
      const steep = Math.min(1.5, Math.abs(m) + 0.5);
      if (-y < h * 0.22) continue;
      let q = [x, y + r.f(1, 4)];
      let L = Math.min(-y * 0.34, h * r.f(0.1, 0.24));
      for (let z = 0; z < 3 && q[1] < -h * 0.12; z++) {
        const e = [q[0] + (side * L) / (steep + 0.5), q[1] + L];
        const d = `M${P(q[0], q[1])}q${n((e[0] - q[0]) * 0.25)} ${n(L * 0.55)} ${n(e[0] - q[0])} ${n(L)}`;
        if (z === 0) near += d; else if (z === 1 || r.chance(0.5)) low += d;
        q = [e[0] - side * r.f(0, 3), e[1] + r.f(1, 5)];
        L *= 0.72;
      }
    }
  }
  const top = curve(pts);
  // the outline itself stops before it runs down into the mist
  let i0 = 1;
  let i1 = k - 1;
  while (i0 < i1 - 2 && -pts[i0][1] < h * 0.42) i0++;
  while (i1 > i0 + 2 && -pts[i1][1] < h * 0.42) i1--;
  const line = curve([mid(i0 - 1), ...pts.slice(i0, i1 + 1), mid(i1)]);
  return el('mo', `${top}Z`) + el('g1', line) + el('g2', near) + el('g3', low);
}

/** Water: long lines, short nets, left open where the light falls. */
export function waves(r, x0, x1, y0, y1, density = 1) {
  let a = '';
  let b = '';
  for (let y = y0; y < y1; y += 11 / density) {
    const t = (y - y0) / (y1 - y0 || 1);
    let x = x0 + r.f(0, 80);
    while (x < x1) {
      const L = r.f(24, 90) * (0.6 + t * 0.8);
      const e = Math.min(x + L, x1);
      let d = `M${P(x, y + r.n(2))}`;
      const c = Math.max(1, Math.round((e - x) / 16));
      const up = 1.4 + t * 1.8;
      for (let i = 0; i < c; i++) d += `q${n((e - x) / c / 2)} ${n(i % 2 ? up : -up)} ${n((e - x) / c)} 0`;
      if (r.chance(0.5)) a += d;
      else b += d;
      x += L + r.f(30, 170) / density;
    }
  }
  return [a, b];
}
