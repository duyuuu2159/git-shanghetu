// Ink primitives. Everything here returns plain SVG path data or elements,
// drawn with a seeded hand, so the same name always gives the same brushwork.

export function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 15;
  return h >>> 0;
}

export class Rand {
  constructor(seed) {
    this.s = (typeof seed === 'string' ? hash(seed) : seed) >>> 0;
  }
  next() {
    let t = (this.s = (this.s + 0x6d2b79f5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  f(a, b) { return a + (b - a) * this.next(); }
  i(a, b) { return Math.floor(this.f(a, b + 1)); }
  n(amp) { return (this.next() + this.next() - 1) * amp; }
  chance(p) { return this.next() < p; }
  pick(arr) { return arr[Math.floor(this.next() * arr.length)]; }
  sign() { return this.next() < 0.5 ? -1 : 1; }
  fork(tag) { return new Rand(hash(tag + ':' + this.s)); }
}

/** Smooth 1-D value noise, used for terrain. */
export function noise1(seed) {
  const r = new Rand(seed);
  const v = Array.from({ length: 256 }, () => r.next());
  return (x) => {
    const i = Math.floor(x);
    const t = x - i;
    const u = t * t * (3 - 2 * t);
    return v[i & 255] * (1 - u) + v[(i + 1) & 255] * u;
  };
}

/** One decimal, no trailing zeros: keeps the files small. */
export function n(v) {
  const r = Math.round(v * 10) / 10;
  return Object.is(r, -0) ? '0' : String(r);
}

const P = (x, y) => `${n(x)} ${n(y)}`;

/** A line pulled by hand: slightly bowed, never dead straight. */
export function line(r, x1, y1, x2, y2, amp = 0.9) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const seg = Math.max(1, Math.round(len / 70));
  const nx = -(y2 - y1) / (len || 1);
  const ny = (x2 - x1) / (len || 1);
  let d = `M${P(x1 + r.n(0.5), y1 + r.n(0.5))}`;
  for (let k = 0; k < seg; k++) {
    const m = (k + 0.5) / seg;
    const e = (k + 1) / seg;
    const o = r.n(amp * 1.6);
    const q = k === seg - 1 ? 0 : r.n(amp * 0.6);
    d += `Q${P(x1 + (x2 - x1) * m + nx * o, y1 + (y2 - y1) * m + ny * o)} ${P(
      x1 + (x2 - x1) * e + nx * q, y1 + (y2 - y1) * e + ny * q)}`;
  }
  return d;
}

/** Closed polygon with a faint wobble. */
export function poly(r, pts, amp = 0.6) {
  let d = '';
  pts.forEach((p, i) => {
    d += (i ? 'L' : 'M') + P(p[0] + r.n(amp), p[1] + r.n(amp));
  });
  return d + 'Z';
}

/** Polyline through points, smoothed with quadratic midpoints. */
export function curve(pts, close = false) {
  if (pts.length < 3) return 'M' + pts.map((p) => P(p[0], p[1])).join('L');
  let d = `M${P(pts[0][0], pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = i === pts.length - 2 ? pts[i + 1][0] : (pts[i][0] + pts[i + 1][0]) / 2;
    const my = i === pts.length - 2 ? pts[i + 1][1] : (pts[i][1] + pts[i + 1][1]) / 2;
    d += `Q${P(pts[i][0], pts[i][1])} ${P(mx, my)}`;
  }
  return d + (close ? 'Z' : '');
}

/** A loaded brush: a filled stroke that swells, thins and dries out. */
export function brush(r, pts, w, { from = 0.35, to = 0.1, rough = 0.25 } = {}) {
  const L = [];
  const R = [];
  const m = pts.length - 1;
  for (let i = 0; i <= m; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(m, i + 1)];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / len;
    const ny = (b[0] - a[0]) / len;
    const t = i / m;
    const swell = from + (1 - from) * Math.sin(Math.min(1, t * 2.4) * Math.PI / 2);
    const fall = t < 0.55 ? 1 : 1 - (1 - to) * ((t - 0.55) / 0.45) ** 1.4;
    const ww = (w / 2) * swell * fall;
    L.push([pts[i][0] + nx * ww * (1 + r.n(rough)), pts[i][1] + ny * ww * (1 + r.n(rough))]);
    R.push([pts[i][0] - nx * ww * (1 + r.n(rough)), pts[i][1] - ny * ww * (1 + r.n(rough))]);
  }
  const back = R.reverse();
  return curve(L) + curve(back).replace('M', 'L') + 'Z';
}

/** Points along a quadratic arc between two points, bowed by `sag`. */
export function arc(x1, y1, x2, y2, sag, k = 6) {
  const out = [];
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const nx = -(y2 - y1) / len;
  const ny = (x2 - x1) / len;
  for (let i = 0; i <= k; i++) {
    const t = i / k;
    const s = 4 * t * (1 - t) * sag;
    out.push([x1 + (x2 - x1) * t + nx * s, y1 + (y2 - y1) * t + ny * s]);
  }
  return out;
}

export const lerp = (a, b, t) => a + (b - a) * t;
export const mix = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
export const el = (cls, d, extra = '') => (d ? `<path class="${cls}" d="${d}"${extra}/>` : '');
export const g = (inner, attr = '') => `<g${attr ? ' ' + attr : ''}>${inner}</g>`;
